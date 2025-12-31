import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const promotionSchema = z.object({
  code: z.string().min(3).max(20),
  name: z.string().min(2),
  description: z.string().optional(),
  type: z.enum(['PERCENTAGE', 'FIXED_AMOUNT', 'FREE_DELIVERY', 'BUY_X_GET_Y']),
  value: z.number().min(0),
  minimumAmount: z.number().min(0).optional(),
  maximumDiscount: z.number().min(0).optional(),
  usageLimit: z.number().min(1).optional(),
  userLimit: z.number().min(1).optional(),
  applicableProducts: z.array(z.string()).optional(),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)),
  isActive: z.boolean().default(true)
})

const applyPromotionSchema = z.object({
  code: z.string().min(1),
  orderAmount: z.number().min(0),
  productIds: z.array(z.string()).optional()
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
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit
    const active = searchParams.get('active') === 'true'

    const where: any = {}
    
    if (active !== undefined) {
      where.isActive = active
    }

    const promotions = await db.promotion.findMany({
      where,
      include: {
        _count: {
          select: {
            usageCount: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    })

    const total = await db.promotion.count({ where })

    return NextResponse.json({
      promotions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Promotions GET error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromToken(request)
    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Check if it's an apply promotion request
    if (body.code && body.orderAmount !== undefined) {
      return handleApplyPromotion(body)
    }

    // Otherwise, it's a create promotion request
    const {
      code,
      name,
      description,
      type,
      value,
      minimumAmount,
      maximumDiscount,
      usageLimit,
      userLimit,
      applicableProducts,
      startDate,
      endDate,
      isActive
    } = promotionSchema.parse(body)

    // Check if promotion code already exists
    const existingPromotion = await db.promotion.findUnique({
      where: { code: code.toUpperCase() }
    })

    if (existingPromotion) {
      return NextResponse.json(
        { error: 'Promotion code already exists' },
        { status: 400 }
      )
    }

    // Create promotion
    const promotion = await db.promotion.create({
      data: {
        code: code.toUpperCase(),
        name,
        description,
        type,
        value,
        minimumAmount,
        maximumDiscount,
        usageLimit,
        userLimit,
        applicableProducts: applicableProducts ? JSON.stringify(applicableProducts) : null,
        startDate,
        endDate,
        isActive
      }
    })

    return NextResponse.json({
      message: 'Promotion created successfully',
      promotion
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Promotion creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function handleApplyPromotion(body: any) {
  try {
    const { code, orderAmount, productIds } = applyPromotionSchema.parse(body)
    
    // Find active promotion
    const promotion = await db.promotion.findFirst({
      where: {
        code: code.toUpperCase(),
        isActive: true,
        startDate: {
          lte: new Date()
        },
        endDate: {
          gte: new Date()
        }
      }
    })

    if (!promotion) {
      return NextResponse.json(
        { error: 'Invalid or expired promotion code' },
        { status: 400 }
      )
    }

    // Check usage limits
    if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit) {
      return NextResponse.json(
        { error: 'Promotion usage limit reached' },
        { status: 400 }
      )
    }

    // Check minimum amount
    if (promotion.minimumAmount && orderAmount < promotion.minimumAmount) {
      return NextResponse.json(
        { error: `Minimum order amount of $${promotion.minimumAmount} required` },
        { status: 400 }
      )
    }

    // Calculate discount
    let discountAmount = 0
    let discountType = ''

    switch (promotion.type) {
      case 'PERCENTAGE':
        discountAmount = (orderAmount * promotion.value) / 100
        discountType = `${promotion.value}% off`
        break
      case 'FIXED_AMOUNT':
        discountAmount = promotion.value
        discountType = `$${promotion.value} off`
        break
      case 'FREE_DELIVERY':
        discountAmount = 5.00 // Assume $5 delivery fee
        discountType = 'Free delivery'
        break
      case 'BUY_X_GET_Y':
        // This would need more complex logic based on cart items
        discountAmount = promotion.value
        discountType = 'Buy X Get Y'
        break
    }

    // Apply maximum discount limit
    if (promotion.maximumDiscount && discountAmount > promotion.maximumDiscount) {
      discountAmount = promotion.maximumDiscount
    }

    // Check if promotion applies to specific products
    if (promotion.applicableProducts && productIds) {
      const applicableProductIds = JSON.parse(promotion.applicableProducts || '[]')
      const hasApplicableProduct = productIds.some(id => applicableProductIds.includes(id))
      
      if (!hasApplicableProduct) {
        return NextResponse.json(
          { error: 'Promotion not applicable to these products' },
          { status: 400 }
        )
      }
    }

    return NextResponse.json({
      valid: true,
      promotion: {
        id: promotion.id,
        name: promotion.name,
        description: promotion.description,
        type: promotion.type,
        discountType,
        discountAmount,
        originalValue: promotion.value
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Promotion application error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = getUserFromToken(request)
    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const promotionId = searchParams.get('id')

    if (!promotionId) {
      return NextResponse.json(
        { error: 'Promotion ID is required' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { action } = body

    const existingPromotion = await db.promotion.findUnique({
      where: { id: promotionId }
    })

    if (!existingPromotion) {
      return NextResponse.json(
        { error: 'Promotion not found' },
        { status: 404 }
      )
    }

    let updatedPromotion
    const now = new Date()

    switch (action) {
      case 'ACTIVATE':
        updatedPromotion = await db.promotion.update({
          where: { id: promotionId },
          data: { isActive: true }
        })
        break

      case 'DEACTIVATE':
        updatedPromotion = await db.promotion.update({
          where: { id: promotionId },
          data: { isActive: false }
        })
        break

      case 'INCREMENT_USAGE':
        updatedPromotion = await db.promotion.update({
          where: { id: promotionId },
          data: {
            usageCount: existingPromotion.usageCount + 1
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
      message: `Promotion ${action.toLowerCase()}d successfully`,
      promotion: updatedPromotion
    })
  } catch (error) {
    console.error('Promotion update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = getUserFromToken(request)
    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const promotionId = searchParams.get('id')

    if (!promotionId) {
      return NextResponse.json(
        { error: 'Promotion ID is required' },
        { status: 400 }
      )
    }

    await db.promotion.delete({
      where: { id: promotionId }
    })

    return NextResponse.json({
      message: 'Promotion deleted successfully'
    })
  } catch (error) {
    console.error('Promotion deletion error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}