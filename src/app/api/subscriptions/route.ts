import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const subscriptionSchema = z.object({
  productId: z.string(),
  quantity: z.number().min(1),
  frequency: z.enum(['DAILY', 'WEEKLY', 'BI_WEEKLY', 'MONTHLY', 'CUSTOM']),
  deliveryDays: z.array(z.string()).optional(),
  deliveryTime: z.string(),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)).optional(),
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

    const subscriptions = await db.subscription.findMany({
      where: {
        userId: user.userId
      },
      include: {
        product: {
          include: {
            category: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({
      subscriptions
    })
  } catch (error) {
    console.error('Subscriptions GET error:', error)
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
    const {
      productId,
      quantity,
      frequency,
      deliveryDays,
      deliveryTime,
      startDate,
      endDate
    } = subscriptionSchema.parse(body)

    // Check if product exists
    const product = await db.product.findUnique({
      where: { id: productId }
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Calculate next delivery date based on frequency
    let nextDelivery = new Date(startDate)
    switch (frequency) {
      case 'DAILY':
        nextDelivery.setDate(nextDelivery.getDate() + 1)
        break
      case 'WEEKLY':
        nextDelivery.setDate(nextDelivery.getDate() + 7)
        break
      case 'BI_WEEKLY':
        nextDelivery.setDate(nextDelivery.getDate() + 14)
        break
      case 'MONTHLY':
        nextDelivery.setMonth(nextDelivery.getMonth() + 1)
        break
    }

    // Create subscription
    const subscription = await db.subscription.create({
      data: {
        userId: user.userId,
        productId,
        quantity,
        frequency,
        deliveryDays: deliveryDays ? JSON.stringify(deliveryDays) : null,
        deliveryTime,
        startDate,
        endDate,
        nextDelivery,
        status: 'ACTIVE'
      },
      include: {
        product: {
          include: {
            category: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Subscription created successfully',
      subscription
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Subscription creation error:', error)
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
    const subscriptionId = searchParams.get('id')

    if (!subscriptionId) {
      return NextResponse.json(
        { error: 'Subscription ID is required' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { action } = body

    // Check if subscription belongs to user
    const existingSubscription = await db.subscription.findFirst({
      where: {
        id: subscriptionId,
        userId: user.userId
      }
    })

    if (!existingSubscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      )
    }

    let updatedSubscription
    const now = new Date()

    switch (action) {
      case 'PAUSE':
        updatedSubscription = await db.subscription.update({
          where: { id: subscriptionId },
          data: {
            status: 'PAUSED',
            pausedAt: now
          }
        })
        break

      case 'RESUME':
        updatedSubscription = await db.subscription.update({
          where: { id: subscriptionId },
          data: {
            status: 'ACTIVE',
            pausedAt: null,
            pausedUntil: null
          }
        })
        break

      case 'CANCEL':
        updatedSubscription = await db.subscription.update({
          where: { id: subscriptionId },
          data: {
            status: 'CANCELLED'
          }
        })
        break

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      message: `Subscription ${action.toLowerCase()}d successfully`,
      subscription: updatedSubscription
    })
  } catch (error) {
    console.error('Subscription update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}