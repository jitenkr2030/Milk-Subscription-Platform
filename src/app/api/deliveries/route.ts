import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const deliverySchema = z.object({
  orderId: z.string(),
  deliveryPersonId: z.string().optional(),
  estimatedTime: z.string().transform((str) => new Date(str)),
  notes: z.string().optional()
})

const updateDeliverySchema = z.object({
  status: z.enum(['PENDING', 'ASSIGNED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'CANCELLED']),
  currentLocation: z.string().optional(),
  notes: z.string().optional()
})

// Helper function to get user from token
function getUserFromToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return decoded
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromToken(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit
    const status = searchParams.get('status')
    const deliveryPersonId = searchParams.get('deliveryPersonId')

    // Build where clause based on user role
    let where: any = {}
    
    if (user.role === 'DELIVERY_PERSONNEL') {
      // Delivery personnel can only see their own deliveries
      where.deliveryPersonId = user.userId
    } else if (user.role === 'CUSTOMER') {
      // Customers can only see their own deliveries
      where.order = {
        userId: user.userId
      }
    }

    if (status) {
      where.status = status
    }

    if (deliveryPersonId) {
      where.deliveryPersonId = deliveryPersonId
    }

    const deliveries = await db.delivery.findMany({
      where,
      include: {
        order: {
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            },
            items: {
              include: {
                product: {
                  select: {
                    name: true,
                    image: true
                  }
                }
              }
            }
          }
        },
        deliveryPerson: {
          include: {
            user: {
              select: {
                name: true,
                phone: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    })

    const total = await db.delivery.count({ where })

    return NextResponse.json({
      deliveries,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Deliveries GET error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromToken(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { orderId, deliveryPersonId, estimatedTime, notes } = deliverySchema.parse(body)

    // Check if order exists and belongs to user (if customer)
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        user: true
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    if (user.role === 'CUSTOMER' && order.userId !== user.userId) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    // Create delivery
    const delivery = await db.delivery.create({
      data: {
        orderId,
        deliveryPersonId,
        status: 'PENDING',
        estimatedTime,
        notes,
        assignedAt: deliveryPersonId ? new Date() : null
      },
      include: {
        order: {
          include: {
            user: true,
            items: {
              include: {
                product: true
              }
            }
          }
        },
        deliveryPerson: {
          include: {
            user: true
          }
        }
      }
    })

    // Update order status
    await db.order.update({
      where: { id: orderId },
      data: { 
        status: 'CONFIRMED',
        estimatedDelivery: estimatedTime
      }
    })

    return NextResponse.json({
      message: 'Delivery created successfully',
      delivery
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Delivery creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = getUserFromToken(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const deliveryId = searchParams.get('id')

    if (!deliveryId) {
      return NextResponse.json(
        { error: 'Delivery ID is required' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { status, currentLocation, notes } = updateDeliverySchema.parse(body)

    // Check if delivery exists and user has access
    const existingDelivery = await db.delivery.findFirst({
      where: {
        id: deliveryId,
        ...(user.role === 'DELIVERY_PERSONNEL' && { deliveryPersonId: user.userId }),
        ...(user.role === 'CUSTOMER' && {
          order: {
            userId: user.userId
          }
        })
      },
      include: {
        order: true
      }
    })

    if (!existingDelivery) {
      return NextResponse.json(
        { error: 'Delivery not found' },
        { status: 404 }
      )
    }

    // Prepare update data
    const updateData: any = {
      status,
      notes
    }

    if (currentLocation) {
      updateData.currentLocation = currentLocation
    }

    // Add timestamps based on status
    const now = new Date()
    switch (status) {
      case 'ASSIGNED':
        updateData.assignedAt = now
        break
      case 'PICKED_UP':
        updateData.pickedUpAt = now
        break
      case 'DELIVERED':
        updateData.deliveredAt = now
        // Update order status
        await db.order.update({
          where: { id: existingDelivery.orderId },
          data: { 
            status: 'DELIVERED',
            actualDelivery: now
          }
        })
        break
    }

    const updatedDelivery = await db.delivery.update({
      where: { id: deliveryId },
      data: updateData,
      include: {
        order: {
          include: {
            user: true,
            items: {
              include: {
                product: true
              }
            }
          }
        },
        deliveryPerson: {
          include: {
            user: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Delivery updated successfully',
      delivery: updatedDelivery
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Delivery update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Get available time slots for delivery
export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    
    if (!date) {
      return NextResponse.json(
        { error: 'Date is required' },
        { status: 400 }
      )
    }

    // Generate available time slots (mock implementation)
    const timeSlots = [
      { id: '1', time: '6:00 AM - 8:00 AM', available: true },
      { id: '2', time: '8:00 AM - 10:00 AM', available: true },
      { id: '3', time: '10:00 AM - 12:00 PM', available: false },
      { id: '4', time: '12:00 PM - 2:00 PM', available: true },
      { id: '5', time: '2:00 PM - 4:00 PM', available: true },
      { id: '6', time: '4:00 PM - 6:00 PM', available: false },
      { id: '7', time: '6:00 PM - 8:00 PM', available: true }
    ]

    return NextResponse.json({
      date,
      timeSlots
    })
  } catch (error) {
    console.error('Time slots error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}