import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const paymentSchema = z.object({
  amount: z.number().min(0.01),
  method: z.enum(['CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'NET_BANKING', 'WALLET', 'CASH_ON_DELIVERY']),
  orderId: z.string().optional(),
  subscriptionId: z.string().optional(),
  savePaymentMethod: z.boolean().default(false),
  paymentDetails: z.object({
    cardNumber: z.string().optional(),
    cardExpiry: z.string().optional(),
    cardCvv: z.string().optional(),
    upiId: z.string().optional(),
    bankName: z.string().optional(),
    walletType: z.string().optional(),
  }).optional()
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

    const payments = await db.payment.findMany({
      where: {
        userId: user.userId
      },
      include: {
        order: {
          select: {
            orderNumber: true,
            status: true
          }
        },
        subscription: {
          select: {
            product: {
              select: {
                name: true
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

    const total = await db.payment.count({
      where: {
        userId: user.userId
      }
    })

    return NextResponse.json({
      payments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Payments GET error:', error)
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
      amount,
      method,
      orderId,
      subscriptionId,
      savePaymentMethod,
      paymentDetails
    } = paymentSchema.parse(body)

    // Validate that either orderId or subscriptionId is provided
    if (!orderId && !subscriptionId) {
      return NextResponse.json(
        { error: 'Either orderId or subscriptionId is required' },
        { status: 400 }
      )
    }

    // Create a mock transaction ID (in production, this would come from payment gateway)
    const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    // Simulate payment processing
    let paymentStatus = 'PENDING'
    let gatewayResponse = null

    // Mock payment processing based on method
    switch (method) {
      case 'CREDIT_CARD':
      case 'DEBIT_CARD':
        // Simulate card processing
        paymentStatus = 'COMPLETED'
        gatewayResponse = {
          processor: 'stripe',
          authCode: 'AUTH123456',
          last4: paymentDetails?.cardNumber?.slice(-4) || '****'
        }
        break
      case 'UPI':
        paymentStatus = 'COMPLETED'
        gatewayResponse = {
          processor: 'upi',
          transactionId: transactionId,
          upiId: paymentDetails?.upiId
        }
        break
      case 'NET_BANKING':
        paymentStatus = 'PROCESSING'
        gatewayResponse = {
          processor: 'netbanking',
          bankName: paymentDetails?.bankName,
          redirectUrl: `https://bank.example.com/pay/${transactionId}`
        }
        break
      case 'WALLET':
        paymentStatus = 'COMPLETED'
        gatewayResponse = {
          processor: paymentDetails?.walletType,
          walletId: 'WALLET123456',
          balance: 1000.00
        }
        break
      case 'CASH_ON_DELIVERY':
        paymentStatus = 'PENDING'
        gatewayResponse = {
          processor: 'cod',
          instructions: 'Pay on delivery'
        }
        break
    }

    // Create payment record
    const payment = await db.payment.create({
      data: {
        userId: user.userId,
        amount,
        method,
        status: paymentStatus,
        transactionId,
        orderId,
        subscriptionId,
        gatewayResponse: JSON.stringify(gatewayResponse)
      },
      include: {
        order: true,
        subscription: true
      }
    })

    // Update related order or subscription status if payment is successful
    if (paymentStatus === 'COMPLETED') {
      if (orderId) {
        await db.order.update({
          where: { id: orderId },
          data: { status: 'CONFIRMED' }
        })
      }
      if (subscriptionId) {
        await db.subscription.update({
          where: { id: subscriptionId },
          data: { status: 'ACTIVE' }
        })
      }
    }

    return NextResponse.json({
      message: 'Payment processed successfully',
      payment: {
        ...payment,
        gatewayResponse: JSON.parse(payment.gatewayResponse || '{}')
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Payment processing error:', error)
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
    const paymentId = searchParams.get('id')

    if (!paymentId) {
      return NextResponse.json(
        { error: 'Payment ID is required' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { action, reason } = body

    // Check if payment belongs to user
    const existingPayment = await db.payment.findFirst({
      where: {
        id: paymentId,
        userId: user.userId
      }
    })

    if (!existingPayment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    let updatedPayment
    const now = new Date()

    switch (action) {
      case 'REFUND':
        if (existingPayment.status !== 'COMPLETED') {
          return NextResponse.json(
            { error: 'Only completed payments can be refunded' },
            { status: 400 }
          )
        }

        updatedPayment = await db.payment.update({
          where: { id: paymentId },
          data: {
            status: 'REFUNDED',
            refundedAmount: existingPayment.amount,
            refundReason: reason
          }
        })
        break

      case 'PARTIAL_REFUND':
        if (existingPayment.status !== 'COMPLETED') {
          return NextResponse.json(
            { error: 'Only completed payments can be refunded' },
            { status: 400 }
          )
        }

        const refundAmount = body.refundAmount
        if (!refundAmount || refundAmount <= 0 || refundAmount >= existingPayment.amount) {
          return NextResponse.json(
            { error: 'Invalid refund amount' },
            { status: 400 }
          )
        }

        updatedPayment = await db.payment.update({
          where: { id: paymentId },
          data: {
            status: 'PARTIALLY_REFUNDED',
            refundedAmount: refundAmount,
            refundReason: reason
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
      message: `Payment ${action.toLowerCase()} processed successfully`,
      payment: updatedPayment
    })
  } catch (error) {
    console.error('Payment update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}