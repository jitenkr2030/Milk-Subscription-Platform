import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const date = searchParams.get('date')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    let whereClause: any = {}
    
    if (status) {
      whereClause.status = status
    }
    
    if (date) {
      whereClause.order = {
        deliveryDate: date
      }
    }
    
    if (search) {
      whereClause.OR = [
        { order: { orderNumber: { contains: search, mode: 'insensitive' } } },
        { recipientName: { contains: search, mode: 'insensitive' } },
        { deliveryAddress: { contains: search, mode: 'insensitive' } }
      ]
    }

    const deliveries = await db.delivery.findMany({
      where: whereClause,
      include: {
        order: {
          include: {
            items: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    image: true
                  }
                }
              }
            },
            user: {
              select: {
                id: true,
                name: true,
                phone: true
              }
            }
          }
        },
        deliveryPerson: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                avatar: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    const total = await db.delivery.count({ where: whereClause })

    // Get delivery stats
    const stats = await db.delivery.groupBy({
      by: ['status'],
      _count: {
        id: true
      }
    })

    const deliveryStats = {
      pending: stats.find(s => s.status === 'PENDING')?._count.id || 0,
      assigned: stats.find(s => s.status === 'ASSIGNED')?._count.id || 0,
      pickedUp: stats.find(s => s.status === 'PICKED_UP')?._count.id || 0,
      outForDelivery: stats.find(s => s.status === 'OUT_FOR_DELIVERY')?._count.id || 0,
      delivered: stats.find(s => s.status === 'DELIVERED')?._count.id || 0,
      failed: stats.find(s => s.status === 'FAILED')?._count.id || 0,
    }

    // Today's delivered count
    const todayDelivered = await db.delivery.count({
      where: {
        status: 'DELIVERED',
        actualDeliveryTime: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(new Date().setHours(23, 59, 59, 999))
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: deliveries,
      stats: {
        ...deliveryStats,
        deliveredToday: todayDelivered
      },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching admin deliveries:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch deliveries' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, deliveryId, deliveryPersonId, notes } = body

    if (type === 'assign') {
      // Assign delivery person
      const delivery = await db.delivery.update({
        where: { id: deliveryId },
        data: {
          deliveryPersonId,
          status: 'ASSIGNED',
          updatedAt: new Date()
        },
        include: {
          order: {
            include: {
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

      // Create notification for delivery person
      await db.notification.create({
        data: {
          userId: deliveryPersonId,
          type: 'DELIVERY_ASSIGNED',
          title: 'New Delivery Assigned',
          message: `You have been assigned a new delivery: ${delivery.order.orderNumber}`,
          data: {
            deliveryId: delivery.id,
            orderId: delivery.orderId
          }
        }
      })

      return NextResponse.json({
        success: true,
        data: delivery,
        message: 'Delivery assigned successfully'
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid operation type' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error managing delivery:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to manage delivery' },
      { status: 500 }
    )
  }
}