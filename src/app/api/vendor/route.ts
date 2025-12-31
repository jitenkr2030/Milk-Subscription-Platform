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

    // Get vendor's products
    const products = await db.product.findMany({
      where: {
        vendorId: vendor.id
      },
      include: {
        _count: {
          select: {
            reviews: true,
            orderItems: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Get vendor's orders
    const orders = await db.order.findMany({
      where: {
        items: {
          some: {
            product: {
              vendorId: vendor.id
            }
          }
        }
      },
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
        payment: true
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    })

    // Calculate vendor stats
    const totalProducts = products.length
    const activeProducts = products.filter(p => p.status === 'ACTIVE').length
    const totalOrders = orders.length
    const pendingOrders = orders.filter(o => o.status === 'PENDING').length

    // Calculate revenue
    const completedOrders = orders.filter(o => o.status === 'DELIVERED')
    const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0)
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayOrders = completedOrders.filter(o => 
      o.deliveredAt && new Date(o.deliveredAt) >= today && new Date(o.deliveredAt) < tomorrow
    )
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.totalAmount, 0)

    // Calculate average rating
    const allReviews = await db.review.findMany({
      where: {
        product: {
          vendorId: vendor.id
        }
      }
    })
    const averageRating = allReviews.length > 0 
      ? allReviews.reduce((sum, review) => sum + review.rating, 0) / allReviews.length
      : 0

    // Find top product
    const productSales = await db.product.findMany({
      where: {
        vendorId: vendor.id
      },
      include: {
        _count: {
          select: {
            orderItems: true
          }
        }
      }
    })
    const topProduct = productSales.reduce((top, product) => 
      product._count.orderItems > (top?._count.orderItems || 0) ? product : top, 
      null
    )

    const vendorStats = {
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalRevenue,
      todayRevenue,
      averageRating: Math.round(averageRating * 10) / 10,
      topProduct: topProduct ? {
        name: topProduct.name,
        sales: topProduct._count.orderItems
      } : {
        name: 'N/A',
        sales: 0
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        vendor,
        products,
        orders,
        stats: vendorStats
      }
    })
  } catch (error) {
    console.error('Error fetching vendor data:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch vendor data' },
      { status: 500 }
    )
  }
}