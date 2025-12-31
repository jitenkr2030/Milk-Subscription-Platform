import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const orderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().min(1)
  })),
  deliveryAddress: z.object({
    addressLine: z.string(),
    city: z.string(),
    state: z.string(),
    postalCode: z.string(),
    country: z.string().default('US')
  }),
  deliveryDate: z.string().transform((str) => new Date(str)),
  deliveryTimeSlot: z.string(),
  specialInstructions: z.string().optional(),
  paymentMethod: z.enum(['CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'NET_BANKING', 'WALLET', 'CASH_ON_DELIVERY'])
})

const reorderSchema = z.object({
  originalOrderId: z.string(),
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().min(1)
  })).optional()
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
    const type = searchParams.get('type')

    // Build where clause
    const where: any = {
      userId: user.userId
    }

    if (status) {
      where.status = status
    }

    if (type) {
      where.type = type
    }

    const orders = await db.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true
              }
            }
          }
        },
        delivery: {
          include: {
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
          }
        },
        subscription: {
          include: {
            product: {
              select: {
                name: true
              }
            }
          }
        },
        payments: {
          select: {
            amount: true,
            method: true,
            status: true,
            createdAt: true
          }
        },
        reviews: {
          select: {
            rating: true,
            comment: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    })

    const total = await db.order.count({ where })

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Orders GET error:', error)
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
    
    // Check if it's a reorder request
    if (body.originalOrderId) {
      return handleReorder(body, user)
    }

    // Regular order creation
    const {
      items,
      deliveryAddress,
      deliveryDate,
      deliveryTimeSlot,
      specialInstructions,
      paymentMethod
    } = orderSchema.parse(body)

    // Calculate order totals
    let subtotal = 0
    const orderItems = []

    for (const item of items) {
      const product = await db.product.findUnique({
        where: { id: item.productId }
      })

      if (!product) {
        return NextResponse.json(
          { error: `Product not found: ${item.productId}` },
          { status: 400 }
        )
      }

      if (product.inventory < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}. Available: ${product.inventory}` },
          { status: 400 }
        )
      }

      const itemTotal = product.price * item.quantity
      subtotal += itemTotal

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.price,
        totalPrice: itemTotal
      })
    }

    // Calculate totals
    const tax = subtotal * 0.08 // 8% tax
    const deliveryFee = paymentMethod === 'CASH_ON_DELIVERY' ? 5 : 0 // $5 for COD
    const totalAmount = subtotal + tax + deliveryFee

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`

    // Create order
    const order = await db.order.create({
      data: {
        orderNumber,
        userId: user.userId,
        type: 'ONETIME',
        status: 'PENDING',
        subtotal,
        tax,
        deliveryFee,
        totalAmount,
        deliveryAddress: JSON.stringify(deliveryAddress),
        deliveryDate,
        deliveryTimeSlot,
        specialInstructions,
        estimatedDelivery: deliveryDate
      },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    })

    // Create order items
    await db.orderItem.createMany({
      data: orderItems.map(item => ({
        orderId: order.id,
        ...item
      }))
    })

    // Update product inventory
    for (const item of items) {
      await db.product.update({
        where: { id: item.productId },
        data: {
          inventory: {
            decrement: item.quantity
          }
        }
      })
    }

    // Create inventory log
    for (const item of items) {
      await db.inventoryLog.create({
        data: {
          productId: item.productId,
          type: 'STOCK_OUT',
          quantity: item.quantity,
          reason: `Order: ${orderNumber}`,
          createdBy: user.userId
        }
      })
    }

    return NextResponse.json({
      message: 'Order created successfully',
      order: {
        ...order,
        items: orderItems
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Order creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function handleReorder(body: any, user: any) {
  try {
    const { originalOrderId, items } = reorderSchema.parse(body)

    // Get original order
    const originalOrder = await db.order.findFirst({
      where: {
        id: originalOrderId,
        userId: user.userId
      },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    })

    if (!originalOrder) {
      return NextResponse.json(
        { error: 'Original order not found' },
        { status: 404 }
      )
    }

    // Use original items if not provided
    const reorderItems = items || originalOrder.items.map((item: any) => ({
      productId: item.productId,
      quantity: item.quantity
    }))

    // Check stock availability
    for (const item of reorderItems) {
      const product = await db.product.findUnique({
        where: { id: item.productId }
      })

      if (!product || product.inventory < item.quantity) {
        return NextResponse.json(
          { error: `Product unavailable or insufficient stock` },
          { status: 400 }
        )
      }
    }

    // Calculate totals
    let subtotal = 0
    const orderItems = []

    for (const item of reorderItems) {
      const product = await db.product.findUnique({
        where: { id: item.productId }
      })

      if (product) {
        const itemTotal = product.price * item.quantity
        subtotal += itemTotal

        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.price,
          totalPrice: itemTotal
        })
      }
    }

    const tax = subtotal * 0.08
    const deliveryFee = 5
    const totalAmount = subtotal + tax + deliveryFee

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`

    // Create reorder order
    const order = await db.order.create({
      data: {
        orderNumber,
        userId: user.userId,
        type: 'ONETIME',
        status: 'PENDING',
        subtotal,
        tax,
        deliveryFee,
        totalAmount,
        deliveryAddress: originalOrder.deliveryAddress,
        deliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        deliveryTimeSlot: originalOrder.deliveryTimeSlot,
        specialInstructions: originalOrder.specialInstructions,
        estimatedDelivery: new Date(Date.now() + 24 * 60 * 60 * 1000)
      },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    })

    // Create order items
    await db.orderItem.createMany({
      data: orderItems.map(item => ({
        orderId: order.id,
        ...item
      }))
    })

    // Update inventory
    for (const item of reorderItems) {
      await db.product.update({
        where: { id: item.productId },
        data: {
          inventory: {
            decrement: item.quantity
          }
        }
      })

      await db.inventoryLog.create({
        data: {
          productId: item.productId,
          type: 'STOCK_OUT',
          quantity: item.quantity,
          reason: `Reorder: ${orderNumber}`,
          createdBy: user.userId
        }
      })
    }

    return NextResponse.json({
      message: 'Reorder created successfully',
      order: {
        ...order,
        items: orderItems
      }
    })
  } catch (error) {
    console.error('Reorder error:', error)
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
    const orderId = searchParams.get('id')

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { action } = body

    // Check if order belongs to user
    const existingOrder = await db.order.findFirst({
      where: {
        id: orderId,
        userId: user.userId
      }
    })

    if (!existingOrder) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    let updatedOrder

    switch (action) {
      case 'CANCEL':
        if (existingOrder.status === 'DELIVERED') {
          return NextResponse.json(
            { error: 'Cannot cancel delivered order' },
            { status: 400 }
          )
        }

        updatedOrder = await db.order.update({
          where: { id: orderId },
          data: { status: 'CANCELLED' }
        })

        // Restore inventory
        const orderItems = await db.orderItem.findMany({
          where: { orderId }
        })

        for (const item of orderItems) {
          await db.product.update({
            where: { id: item.productId },
            data: {
              inventory: {
                increment: item.quantity
              }
            }
          })

          await db.inventoryLog.create({
            data: {
              productId: item.productId,
              type: 'STOCK_IN',
              quantity: item.quantity,
              reason: `Order cancelled: ${existingOrder.orderNumber}`,
              createdBy: user.userId
            }
          })
        }
        break

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      message: `Order ${action.toLowerCase()}d successfully`,
      order: updatedOrder
    })
  } catch (error) {
    console.error('Order update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}