import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get delivery person profile
    const deliveryPerson = await db.deliveryPerson.findFirst({
      where: {
        userId: session.user.id
      }
    })

    if (!deliveryPerson) {
      return NextResponse.json(
        { success: false, error: 'Delivery personnel profile not found' },
        { status: 404 }
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const date = searchParams.get('date')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    let whereClause: any = {
      deliveryPersonId: deliveryPerson.id
    }
    
    if (status) {
      whereClause.status = status
    }
    
    if (date) {
      const startDate = new Date(date)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(date)
      endDate.setHours(23, 59, 59, 999)
      
      whereClause.createdAt = {
        gte: startDate,
        lte: endDate
      }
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
                    name: true,
                    image: true
                  }
                }
              }
            },
            user: {
              select: {
                name: true,
                phone: true,
                address: true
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

    return NextResponse.json({
      success: true,
      data: deliveries,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching deliveries:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch deliveries' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { deliveryId, action, notes, currentLocation } = body

    // Get delivery person profile
    const deliveryPerson = await db.deliveryPerson.findFirst({
      where: {
        userId: session.user.id
      }
    })

    if (!deliveryPerson) {
      return NextResponse.json(
        { success: false, error: 'Delivery personnel profile not found' },
        { status: 404 }
      )
    }

    // Get delivery
    const delivery = await db.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        order: true
      }
    })

    if (!delivery) {
      return NextResponse.json(
        { success: false, error: 'Delivery not found' },
        { status: 404 }
      )
    }

    if (delivery.deliveryPersonId !== deliveryPerson.id) {
      return NextResponse.json(
        { success: false, error: 'Delivery not assigned to you' },
        { status: 403 }
      )
    }

    let updatedDelivery
    let notificationData: any = {}

    switch (action) {
      case 'PICK_UP':
        updatedDelivery = await db.delivery.update({
          where: { id: deliveryId },
          data: {
            status: 'PICKED_UP',
            updatedAt: new Date()
          }
        })
        notificationData = {
          type: 'DELIVERY_PICKED_UP',
          title: 'Order Picked Up',
          message: `Your order ${delivery.order.orderNumber} has been picked up for delivery`
        }
        break

      case 'OUT_FOR_DELIVERY':
        updatedDelivery = await db.delivery.update({
          where: { id: deliveryId },
          data: {
            status: 'OUT_FOR_DELIVERY',
            currentLocation: currentLocation,
            updatedAt: new Date()
          }
        })
        notificationData = {
          type: 'DELIVERY_OUT_FOR_DELIVERY',
          title: 'Out for Delivery',
          message: `Your order ${delivery.order.orderNumber} is out for delivery`
        }
        break

      case 'DELIVERED':
        updatedDelivery = await db.delivery.update({
          where: { id: deliveryId },
          data: {
            status: 'DELIVERED',
            actualDeliveryTime: new Date(),
            notes: notes,
            updatedAt: new Date()
          }
        })
        notificationData = {
          type: 'DELIVERY_DELIVERED',
          title: 'Order Delivered',
          message: `Your order ${delivery.order.orderNumber} has been delivered successfully`
        }

        // Update order status
        await db.order.update({
          where: { id: delivery.orderId },
          data: {
            status: 'DELIVERED',
            deliveredAt: new Date()
          }
        })

        // Update delivery person stats
        await db.deliveryPerson.update({
          where: { id: deliveryPerson.id },
          data: {
            completedDeliveries: {
              increment: 1
            }
          }
        })
        break

      case 'FAILED':
        updatedDelivery = await db.delivery.update({
          where: { id: deliveryId },
          data: {
            status: 'FAILED',
            notes: notes,
            updatedAt: new Date()
          }
        })
        notificationData = {
          type: 'DELIVERY_FAILED',
          title: 'Delivery Failed',
          message: `Your order ${delivery.order.orderNumber} delivery failed. We will retry soon.`
        }
        break

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        )
    }

    // Create notification for customer
    if (notificationData.type) {
      await db.notification.create({
        data: {
          userId: delivery.order.userId,
          ...notificationData,
          data: {
            deliveryId: delivery.id,
            orderId: delivery.orderId
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: updatedDelivery,
      message: `Delivery ${action.toLowerCase()} successfully`
    })
  } catch (error) {
    console.error('Error updating delivery:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update delivery' },
      { status: 500 }
    )
  }
}