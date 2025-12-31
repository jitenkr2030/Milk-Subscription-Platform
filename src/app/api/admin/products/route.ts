import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'name'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    let whereClause: any = {}
    
    if (category) {
      whereClause.category = category
    }
    
    if (status) {
      whereClause.status = status
    }
    
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    let orderBy: any = {}
    
    switch (sortBy) {
      case 'name':
        orderBy = { name: 'asc' }
        break
      case 'price-low':
        orderBy = { price: 'asc' }
        break
      case 'price-high':
        orderBy = { price: 'desc' }
        break
      case 'stock':
        orderBy = { inventory: 'desc' }
        break
      case 'sales':
        orderBy = { salesCount: 'desc' }
        break
      case 'rating':
        orderBy = { rating: 'desc' }
        break
      default:
        orderBy = { name: 'asc' }
    }

    const products = await db.product.findMany({
      where: whereClause,
      include: {
        vendor: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            reviews: true,
            orderItems: true
          }
        }
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit
    })

    const total = await db.product.count({ where: whereClause })

    // Get inventory alerts
    const inventoryAlerts = await db.product.findMany({
      where: {
        OR: [
          { inventory: { lte: 0 } },
          { inventory: { lte: db.product.fields.lowStockThreshold } }
        ]
      },
      select: {
        id: true,
        name: true,
        inventory: true,
        lowStockThreshold: true
      }
    })

    const alerts = inventoryAlerts.map(product => ({
      id: product.id,
      productId: product.id,
      productName: product.name,
      currentStock: product.inventory,
      threshold: product.lowStockThreshold,
      type: product.inventory === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
      createdAt: new Date().toISOString()
    }))

    return NextResponse.json({
      success: true,
      data: products,
      inventoryAlerts: alerts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching admin products:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      description,
      price,
      category,
      subcategory,
      image,
      images,
      tags,
      inStock,
      inventory,
      lowStockThreshold,
      vendorId
    } = body

    // Validate required fields
    if (!name || !description || !price || !category) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create the product
    const product = await db.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        category,
        subcategory: subcategory || null,
        image,
        images: images || [],
        tags: tags || [],
        inStock: inStock !== undefined ? inStock : inventory > 0,
        inventory: parseInt(inventory) || 0,
        lowStockThreshold: parseInt(lowStockThreshold) || 10,
        status: inventory > 0 ? 'ACTIVE' : 'OUT_OF_STOCK',
        vendorId: vendorId || null
      },
      include: {
        vendor: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: product
    })
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    )
  }
}