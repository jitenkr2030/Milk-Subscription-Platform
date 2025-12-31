import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')
    const userId = searchParams.get('userId')
    const rating = searchParams.get('rating')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const sortBy = searchParams.get('sortBy') || 'recent'

    let whereClause: any = {}
    
    if (productId) {
      whereClause.productId = productId
    }
    
    if (userId) {
      whereClause.userId = userId
    }
    
    if (rating) {
      whereClause.rating = parseInt(rating)
    }

    let orderBy: any = { createdAt: 'desc' }
    
    switch (sortBy) {
      case 'rating-high':
        orderBy = { rating: 'desc' }
        break
      case 'rating-low':
        orderBy = { rating: 'asc' }
        break
      case 'helpful':
        orderBy = { helpful: 'desc' }
        break
      default:
        orderBy = { createdAt: 'desc' }
    }

    const reviews = await db.review.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        product: {
          select: {
            id: true,
            name: true,
            image: true,
            category: true
          }
        },
        response: true
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit
    })

    const total = await db.review.count({ where: whereClause })

    return NextResponse.json({
      success: true,
      data: reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      productId,
      userId,
      rating,
      title,
      comment,
      images
    } = body

    // Validate required fields
    if (!productId || !userId || !rating || !title || !comment) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be between 1 and 5' },
        { status: 400 }
      )
    }

    // Check if user has purchased the product
    const order = await db.order.findFirst({
      where: {
        userId,
        items: {
          some: {
            productId
          }
        },
        status: 'DELIVERED'
      }
    })

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'You can only review products you have purchased' },
        { status: 403 }
      )
    }

    // Check if user has already reviewed this product
    const existingReview = await db.review.findFirst({
      where: {
        productId,
        userId
      }
    })

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this product' },
        { status: 409 }
      )
    }

    // Create the review
    const review = await db.review.create({
      data: {
        productId,
        userId,
        rating,
        title,
        comment,
        images: images || [],
        verified: true, // Auto-verify since we checked purchase
        helpful: 0
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        product: {
          select: {
            id: true,
            name: true,
            image: true,
            category: true
          }
        }
      }
    })

    // Update product rating
    const allReviews = await db.review.findMany({
      where: { productId }
    })
    
    const avgRating = allReviews.reduce((sum, review) => sum + review.rating, 0) / allReviews.length
    
    await db.product.update({
      where: { id: productId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allReviews.length
      }
    })

    return NextResponse.json({
      success: true,
      data: review
    })
  } catch (error) {
    console.error('Error creating review:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create review' },
      { status: 500 }
    )
  }
}