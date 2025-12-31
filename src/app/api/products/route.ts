import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const featured = searchParams.get('featured')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // Build where clause
    const where: any = {
      isActive: true
    }

    if (category) {
      where.category = {
        name: {
          contains: category,
          mode: 'insensitive'
        }
      }
    }

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: 'insensitive'
          }
        },
        {
          description: {
            contains: search,
            mode: 'insensitive'
          }
        }
      ]
    }

    if (featured === 'true') {
      where.isFeatured = true
    }

    // Get products
    const products = await db.product.findMany({
      where,
      include: {
        category: true,
        vendor: {
          include: {
            user: {
              select: {
                name: true
              }
            }
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    })

    // Calculate average rating for each product
    const productsWithRating = products.map(product => {
      const avgRating = product.reviews.length > 0 
        ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length 
        : 0

      return {
        ...product,
        avgRating: Math.round(avgRating * 10) / 10,
        reviewCount: product.reviews.length
      }
    })

    // Get total count for pagination
    const total = await db.product.count({ where })

    return NextResponse.json({
      products: productsWithRating,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Products API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const product = await db.product.create({
      data: {
        name: body.name,
        description: body.description,
        price: body.price,
        originalPrice: body.originalPrice,
        sku: body.sku,
        categoryId: body.categoryId,
        subcategory: body.subcategory,
        brand: body.brand,
        unit: body.unit,
        size: body.size,
        image: body.image,
        images: body.images ? JSON.stringify(body.images) : null,
        nutritionalInfo: body.nutritionalInfo ? JSON.stringify(body.nutritionalInfo) : null,
        allergenInfo: body.allergenInfo ? JSON.stringify(body.allergenInfo) : null,
        tags: body.tags ? JSON.stringify(body.tags) : null,
        isActive: body.isActive ?? true,
        isFeatured: body.isFeatured ?? false,
        vendorId: body.vendorId,
        inventory: body.inventory || 0,
        lowStockThreshold: body.lowStockThreshold || 10
      },
      include: {
        category: true,
        vendor: true
      }
    })

    return NextResponse.json({
      message: 'Product created successfully',
      product
    })
  } catch (error) {
    console.error('Product creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}