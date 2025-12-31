import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const method = searchParams.get('method')
    const dateRange = searchParams.get('dateRange')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    let whereClause: any = {}
    
    if (status) {
      whereClause.status = status
    }
    
    if (method) {
      whereClause.method = method
    }

    // Date range filtering
    if (dateRange) {
      const now = new Date()
      let startDate: Date

      switch (dateRange) {
        case '7d':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          break
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          break
        case '90d':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
          break
        case '1y':
          startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
          break
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      }

      whereClause.createdAt = {
        gte: startDate
      }
    }

    const payments = await db.payment.findMany({
      where: whereClause,
      include: {
        order: {
          include: {
            items: {
              include: {
                product: {
                  select: {
                    name: true
                  }
                }
              }
            },
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    const total = await db.payment.count({ where: whereClause })

    // Calculate revenue stats
    const allPayments = await db.payment.findMany({
      where: {
        status: 'COMPLETED'
      }
    })

    const todayPayments = await db.payment.findMany({
      where: {
        status: 'COMPLETED',
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(new Date().setHours(23, 59, 59, 999))
        }
      }
    })

    const pendingPayments = await db.payment.findMany({
      where: {
        status: 'PENDING'
      }
    })

    const refundedPayments = await db.payment.findMany({
      where: {
        status: {
          in: ['REFUNDED', 'PARTIALLY_REFUNDED']
        }
      }
    })

    const totalRevenue = allPayments.reduce((sum, payment) => sum + payment.amount, 0)
    const todayRevenue = todayPayments.reduce((sum, payment) => sum + payment.amount, 0)
    const pendingAmount = pendingPayments.reduce((sum, payment) => sum + payment.amount, 0)
    const refundedAmount = refundedPayments.reduce((sum, payment) => sum + (payment.refundAmount || 0), 0)

    // Monthly revenue (current month)
    const currentMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    const monthlyPayments = await db.payment.findMany({
      where: {
        status: 'COMPLETED',
        createdAt: {
          gte: currentMonthStart
        }
      }
    })
    const monthlyRevenue = monthlyPayments.reduce((sum, payment) => sum + payment.amount, 0)

    // Payment method stats
    const paymentMethodStats = await db.payment.groupBy({
      by: ['method'],
      where: {
        status: 'COMPLETED'
      },
      _count: {
        id: true
      },
      _sum: {
        amount: true
      }
    })

    const totalCompletedPayments = await db.payment.count({
      where: {
        status: 'COMPLETED'
      }
    })

    const methodStats = paymentMethodStats.map(stat => ({
      method: stat.method,
      count: stat._count.id,
      amount: stat._sum.amount || 0,
      percentage: totalCompletedPayments > 0 ? Math.round((stat._count.id / totalCompletedPayments) * 100) : 0
    }))

    // Calculate growth rate (comparing with previous period)
    const previousMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
    const previousMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0)
    
    const previousMonthPayments = await db.payment.findMany({
      where: {
        status: 'COMPLETED',
        createdAt: {
          gte: previousMonthStart,
          lte: previousMonthEnd
        }
      }
    })
    const previousMonthRevenue = previousMonthPayments.reduce((sum, payment) => sum + payment.amount, 0)

    const growthRate = previousMonthRevenue > 0 
      ? Math.round(((monthlyRevenue - previousMonthRevenue) / previousMonthRevenue) * 100)
      : 0

    const revenueStats = {
      totalRevenue,
      todayRevenue,
      monthlyRevenue,
      yearlyRevenue: totalRevenue, // Assuming current year data
      pendingAmount,
      refundedAmount,
      growthRate,
      orderCount: allPayments.length,
      averageOrderValue: allPayments.length > 0 ? Math.round(totalRevenue / allPayments.length) : 0
    }

    return NextResponse.json({
      success: true,
      data: payments,
      revenueStats,
      paymentMethodStats: methodStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching admin payments:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch payments' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, paymentId, refundAmount, refundReason } = body

    if (type === 'refund') {
      // Process refund
      const payment = await db.payment.findUnique({
        where: { id: paymentId },
        include: {
          order: true
        }
      })

      if (!payment) {
        return NextResponse.json(
          { success: false, error: 'Payment not found' },
          { status: 404 }
        )
      }

      if (payment.status !== 'COMPLETED') {
        return NextResponse.json(
          { success: false, error: 'Payment cannot be refunded' },
          { status: 400 }
        )
      }

      const refundAmountToProcess = refundAmount || payment.amount

      if (refundAmountToProcess > payment.amount) {
        return NextResponse.json(
          { success: false, error: 'Refund amount cannot exceed payment amount' },
          { status: 400 }
        )
      }

      // Update payment status
      const updatedPayment = await db.payment.update({
        where: { id: paymentId },
        data: {
          status: refundAmountToProcess === payment.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
          refundAmount: refundAmountToProcess,
          refundReason: refundReason || 'Customer requested refund',
          updatedAt: new Date()
        },
        include: {
          order: {
            include: {
              user: true
            }
          }
        }
      })

      // Create notification for user
      await db.notification.create({
        data: {
          userId: payment.order.userId,
          type: 'PAYMENT_REFUNDED',
          title: 'Payment Refunded',
          message: `Your payment of ₹${refundAmountToProcess} for order ${payment.order.orderNumber} has been refunded`,
          data: {
            paymentId: payment.id,
            orderId: payment.orderId,
            refundAmount: refundAmountToProcess
          }
        }
      })

      return NextResponse.json({
        success: true,
        data: updatedPayment,
        message: 'Refund processed successfully'
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid operation type' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error processing payment operation:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process payment operation' },
      { status: 500 }
    )
  }
}