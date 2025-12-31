import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { type } = body

    const reviewId = params.id

    if (type === 'helpful') {
      // Increment helpful count
      const review = await db.review.update({
        where: { id: reviewId },
        data: {
          helpful: {
            increment: 1
          }
        }
      })

      return NextResponse.json({
        success: true,
        data: review
      })
    }

    if (type === 'report') {
      // Mark review as reported
      const review = await db.review.update({
        where: { id: reviewId },
        data: {
          reported: true,
          reportedAt: new Date()
        }
      })

      return NextResponse.json({
        success: true,
        data: review
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action type' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error updating review:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update review' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reviewId = params.id
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    // Get the review to check ownership
    const review = await db.review.findUnique({
      where: { id: reviewId },
      select: { userId: true, productId: true }
    })

    if (!review) {
      return NextResponse.json(
        { success: false, error: 'Review not found' },
        { status: 404 }
      )
    }

    // Check if user owns the review or is admin
    if (review.userId !== userId) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to delete this review' },
        { status: 403 }
      )
    }

    // Delete the review
    await db.review.delete({
      where: { id: reviewId }
    })

    // Update product rating
    const remainingReviews = await db.review.findMany({
      where: { productId: review.productId }
    })
    
    const avgRating = remainingReviews.length > 0 
      ? remainingReviews.reduce((sum, review) => sum + review.rating, 0) / remainingReviews.length
      : 0
    
    await db.product.update({
      where: { id: review.productId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: remainingReviews.length
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Review deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting review:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete review' },
      { status: 500 }
    )
  }
}