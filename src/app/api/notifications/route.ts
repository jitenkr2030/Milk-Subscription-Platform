import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const notificationSchema = z.object({
  userId: z.string(),
  title: z.string().min(1),
  message: z.string().min(1),
  type: z.enum([
    'ORDER_CONFIRMED',
    'ORDER_SHIPPED',
    'ORDER_DELIVERED',
    'PAYMENT_SUCCESS',
    'PAYMENT_FAILED',
    'SUBSCRIPTION_RENEWAL',
    'DELIVERY_REMINDER',
    'PROMOTION',
    'SYSTEM'
  ]),
  data: z.string().optional()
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
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit
    const unreadOnly = searchParams.get('unread') === 'true'
    const type = searchParams.get('type')

    // Build where clause
    const where: any = {
      userId: user.userId
    }

    if (unreadOnly) {
      where.isRead = false
    }

    if (type) {
      where.type = type
    }

    const notifications = await db.notification.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    })

    const total = await db.notification.count({ where })
    const unreadCount = await db.notification.count({
      where: {
        userId: user.userId,
        isRead: false
      }
    })

    return NextResponse.json({
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      unreadCount
    })
  } catch (error) {
    console.error('Notifications GET error:', error)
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
    const { userId, title, message, type, data } = notificationSchema.parse(body)

    // Only admin can create notifications for other users
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN' && userId !== user.userId) {
      return NextResponse.json(
        { error: 'Unauthorized to create notifications for other users' },
        { status: 403 }
      )
    }

    const notification = await db.notification.create({
      data: {
        userId: userId || user.userId,
        title,
        message,
        type,
        data: data ? JSON.stringify(data) : null
      }
    })

    return NextResponse.json({
      message: 'Notification created successfully',
      notification
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Notification creation error:', error)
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
    const action = searchParams.get('action')

    if (action === 'mark-all-read') {
      // Mark all notifications as read
      await db.notification.updateMany({
        where: {
          userId: user.userId,
          isRead: false
        },
        data: {
          isRead: true
        }
      })

      return NextResponse.json({
        message: 'All notifications marked as read'
      })
    }

    const notificationId = searchParams.get('id')
    if (!notificationId) {
      return NextResponse.json(
        { error: 'Notification ID is required' },
        { status: 400 }
      )
    }

    // Check if notification belongs to user
    const existingNotification = await db.notification.findFirst({
      where: {
        id: notificationId,
        userId: user.userId
      }
    })

    if (!existingNotification) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      )
    }

    const updatedNotification = await db.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    })

    return NextResponse.json({
      message: 'Notification marked as read',
      notification: updatedNotification
    })
  } catch (error) {
    console.error('Notification update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = getUserFromToken(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const notificationId = searchParams.get('id')

    if (!notificationId) {
      return NextResponse.json(
        { error: 'Notification ID is required' },
        { status: 400 }
      )
    }

    // Check if notification belongs to user
    const existingNotification = await db.notification.findFirst({
      where: {
        id: notificationId,
        userId: user.userId
      }
    })

    if (!existingNotification) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      )
    }

    await db.notification.delete({
      where: { id: notificationId }
    })

    return NextResponse.json({
      message: 'Notification deleted successfully'
    })
  } catch (error) {
    console.error('Notification deletion error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Function to create automated notifications
export async function createNotification(
  userId: string,
  type: string,
  title: string,
  message: string,
  data?: any
) {
  try {
    await db.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        data: data ? JSON.stringify(data) : null
      }
    })
  } catch (error) {
    console.error('Error creating notification:', error)
  }
}

// Function to create delivery reminders
export async function createDeliveryReminder(orderId: string, deliveryDate: Date) {
  try {
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        user: true
      }
    })

    if (!order) return

    // Create reminder for 1 day before delivery
    const reminderDate = new Date(deliveryDate.getTime() - 24 * 60 * 60 * 1000)
    const now = new Date()

    if (reminderDate > now) {
      await createNotification(
        order.userId,
        'DELIVERY_REMINDER',
        'Delivery Reminder',
        `Your order ${order.orderNumber} is scheduled for delivery tomorrow`,
        JSON.stringify({ orderId, orderNumber: order.orderNumber })
      )
    }
  } catch (error) {
    console.error('Error creating delivery reminder:', error)
  }
}

// Function to create order status notifications
export async function createOrderStatusNotification(
  orderId: string,
  status: string,
  userId: string
) {
  try {
    const order = await db.order.findUnique({
      where: { id: orderId }
    })

    if (!order) return

    let title = ''
    let message = ''

    switch (status) {
      case 'CONFIRMED':
        title = 'Order Confirmed'
        message = `Your order ${order.orderNumber} has been confirmed and is being prepared`
        break
      case 'OUT_FOR_DELIVERY':
        title = 'Order Shipped'
        message = `Your order ${order.orderNumber} is out for delivery`
        break
      case 'DELIVERED':
        title = 'Order Delivered'
        message = `Your order ${order.orderNumber} has been delivered successfully`
        break
      case 'CANCELLED':
        title = 'Order Cancelled'
        message = `Your order ${order.orderNumber} has been cancelled`
        break
    }

    if (title && message) {
      await createNotification(
        userId,
        status === 'DELIVERED' ? 'ORDER_DELIVERED' : 
        status === 'OUT_FOR_DELIVERY' ? 'ORDER_SHIPPED' : 
        'SYSTEM',
        title,
        message,
        JSON.stringify({ orderId, orderNumber: order.orderNumber })
      )
    }
  } catch (error) {
    console.error('Error creating order status notification:', error)
  }
}

// Function to create subscription renewal notifications
export async function createSubscriptionRenewalNotification(subscriptionId: string) {
  try {
    const subscription = await db.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        user: true,
        product: true
      }
    })

    if (!subscription) return

    // Calculate renewal date (3 days before end date)
    if (subscription.endDate) {
      const renewalDate = new Date(subscription.endDate.getTime() - 3 * 24 * 60 * 60 * 1000)
      const now = new Date()

      if (renewalDate <= now) {
        await createNotification(
          subscription.userId,
          'SUBSCRIPTION_RENEWAL',
          'Subscription Renewal',
          `Your subscription for ${subscription.product.name} will expire in 3 days. Please renew to continue service.`,
          JSON.stringify({ subscriptionId, productName: subscription.product.name })
        )
      }
    }
  } catch (error) {
    console.error('Error creating subscription renewal notification:', error)
  }
}