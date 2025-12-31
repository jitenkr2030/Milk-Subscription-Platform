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

    // Get vendor profile
    const vendor = await db.vendor.findFirst({
      where: {
        userId: session.user.id
      }
    })

    if (!vendor) {
      return NextResponse.json(
        { success: false, error: 'Vendor profile not found' },
        { status: 404 }
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    let whereClause: any = {
      items: {
        some: {
          product: {
            vendorId: vendor.id
          }
        }
      }
    }
    
    if (status) {
      whereClause.status = status
    }
    
    if (search) {
      whereClause.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } }
      ]
    }

    const orders = await db.order.findMany({
      where: whereClause,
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
            name: true,
            email: true,
            phone: true
          }
        },
        payment: true,
        delivery: true
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    const total = await db.order.count({ where: whereClause })

    return NextResponse.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching vendor orders:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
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

    // Get vendor profile
    const vendor = await db.vendor.findFirst({
      where: {
        userId: session.user.id
      }
    })

    if (!vendor) {
      return NextResponse.json(
        { success: false, error: 'Vendor profile not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { orderId, action, notes } = body

    // Get the order
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    })

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      )
    }

    // Verify that the order contains products from this vendor
    const hasVendorProducts = order.items.some(item => 
      item.product.vendorId === vendor.id
    )

    if (!hasVendorProducts) {
      return NextResponse.json(
        { success: false, error: 'Order does not contain your products' },
        { status: 403 }
      )
    }

    let updatedOrder
    let notificationData: any = {}

    switch (action) {
      case 'CONFIRM':
        updatedOrder = await db.order.update({
          where: { id: orderId },
          data: {
            status: 'CONFIRMED',
            updatedAt: new Date()
          }
        })
        notificationData = {
          type: 'ORDER_CONFIRMED',
          title: 'Order Confirmed',
          message: `Your order ${order.orderNumber} has been confirmed by the vendor`
        }
        break

      case 'PREPARING':
        updatedOrder = await db.order.update({
          where: { id: orderId },
          data: {
            status: 'PREPARING',
            updatedAt: new Date()
          }
        })
        notificationData = {
          type: 'ORDER_PREPARING',
          title: 'Order Preparing',
          message: `Your order ${order.orderNumber} is being prepared`
        }
        break

      case 'READY_FOR_PICKUP':
        updatedOrder = await db.order.update({
          where: { id: orderId },
          data: {
            status: 'READY_FOR_PICKUP',
            updatedAt: new Date()
          }
        })
        notificationData = {
          type: 'ORDER_READY',
          title: 'Order Ready for Pickup',
          message: `Your order ${order.orderNumber} is ready for pickup`
        }
        break

      case 'CANCEL':
        updatedOrder = await db.order.update({
          where: { id: orderId },
          data: {
            status: 'CANCELLED',
            notes: notes,
            updatedAt: new Date()
          }
        })
        notificationData = {
          type: 'ORDER_CANCELLED',
          title: 'Order Cancelled',
          message: `Your order ${order.orderNumber} has been cancelled by the vendor`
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
          userId: order.userId,
          ...notificationData,
          data: {
            orderId: order.id,
            orderNumber: order.orderNumber
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: updatedOrder,
      message: `Order ${action.toLowerCase()} successfully`
    })
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update order' },
      { status: 500 }
    )
  }
}