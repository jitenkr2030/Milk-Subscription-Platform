import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const delivery = await db.delivery.findUnique({
      where: { id: params.id },
      include: {
        order: {
          include: {
            items: {
              include: {
                product: true
              }
            },
            user: {
              select: {
                id: true,
                name: true,
                phone: true,
                email: true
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
      }
    })

    if (!delivery) {
      return NextResponse.json(
        { success: false, error: 'Delivery not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: delivery
    })
  } catch (error) {
    console.error('Error fetching delivery:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch delivery' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, notes, actualDeliveryTime } = body

    // Check if delivery exists
    const existingDelivery = await db.delivery.findUnique({
      where: { id: params.id }
    })

    if (!existingDelivery) {
      return NextResponse.json(
        { success: false, error: 'Delivery not found' },
        { status: 404 }
      )
    }

    // Update delivery status
    const delivery = await db.delivery.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
        ...(actualDeliveryTime && { actualDeliveryTime: new Date(actualDeliveryTime) }),
        updatedAt: new Date()
      },
      include: {
        order: {
          include: {
            user: true
          }
        },
        deliveryPerson: {
          include: {
            user: true
          }
        }
      }
    })

    // Create notifications based on status change
    if (status === 'PICKED_UP') {
      await db.notification.create({
        data: {
          userId: delivery.order.userId,
          type: 'DELIVERY_PICKED_UP',
          title: 'Order Picked Up',
          message: `Your order ${delivery.order.orderNumber} has been picked up for delivery`,
          data: {
            deliveryId: delivery.id,
            orderId: delivery.orderId
          }
        }
      })
    } else if (status === 'OUT_FOR_DELIVERY') {
      await db.notification.create({
        data: {
          userId: delivery.order.userId,
          type: 'DELIVERY_OUT_FOR_DELIVERY',
          title: 'Out for Delivery',
          message: `Your order ${delivery.order.orderNumber} is out for delivery`,
          data: {
            deliveryId: delivery.id,
            orderId: delivery.orderId
          }
        }
      })
    } else if (status === 'DELIVERED') {
      await db.notification.create({
        data: {
          userId: delivery.order.userId,
          type: 'DELIVERY_DELIVERED',
          title: 'Order Delivered',
          message: `Your order ${delivery.order.orderNumber} has been delivered successfully`,
          data: {
            deliveryId: delivery.id,
            orderId: delivery.orderId
          }
        }
      })

      // Update order status
      await db.order.update({
        where: { id: delivery.orderId },
        data: {
          status: 'DELIVERED',
          deliveredAt: new Date()
        }
      })
    } else if (status === 'FAILED') {
      await db.notification.create({
        data: {
          userId: delivery.order.userId,
          type: 'DELIVERY_FAILED',
          title: 'Delivery Failed',
          message: `Your order ${delivery.order.orderNumber} delivery failed. We will retry soon.`,
          data: {
            deliveryId: delivery.id,
            orderId: delivery.orderId
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: delivery,
      message: `Delivery status updated to ${status}`
    })
  } catch (error) {
    console.error('Error updating delivery:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update delivery' },
      { status: 500 }
    )
  }
}