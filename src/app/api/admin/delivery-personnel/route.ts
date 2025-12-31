import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const area = searchParams.get('area')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    let whereClause: any = {}
    
    if (status) {
      whereClause.status = status
    }
    
    if (area) {
      whereClause.areas = {
        contains: area
      }
    }

    const deliveryPersons = await db.deliveryPerson.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            avatar: true
          }
        },
        _count: {
          select: {
            deliveries: {
              where: {
                status: {
                  in: ['ASSIGNED', 'PICKED_UP', 'OUT_FOR_DELIVERY']
                }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    const total = await db.deliveryPerson.count({ where: whereClause })

    // Get stats
    const stats = await db.deliveryPerson.groupBy({
      by: ['status'],
      _count: {
        id: true
      }
    })

    const personnelStats = {
      available: stats.find(s => s.status === 'AVAILABLE')?._count.id || 0,
      busy: stats.find(s => s.status === 'BUSY')?._count.id || 0,
      offline: stats.find(s => s.status === 'OFFLINE')?._count.id || 0,
      total: total
    }

    return NextResponse.json({
      success: true,
      data: deliveryPersons.map(person => ({
        ...person,
        activeDeliveries: person._count.deliveries
      })),
      stats: personnelStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching delivery personnel:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch delivery personnel' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      userId,
      vehicleType,
      vehicleNumber,
      maxDeliveries,
      areas,
      status = 'AVAILABLE'
    } = body

    // Validate required fields
    if (!userId || !vehicleType || !vehicleNumber) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if user exists
    const user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if user is already a delivery person
    const existingDeliveryPerson = await db.deliveryPerson.findFirst({
      where: { userId }
    })

    if (existingDeliveryPerson) {
      return NextResponse.json(
        { success: false, error: 'User is already registered as delivery personnel' },
        { status: 409 }
      )
    }

    // Create delivery person
    const deliveryPerson = await db.deliveryPerson.create({
      data: {
        userId,
        vehicleType,
        vehicleNumber,
        maxDeliveries: parseInt(maxDeliveries) || 8,
        areas: areas || [],
        status,
        rating: 5.0,
        completedDeliveries: 0
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            avatar: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: deliveryPerson,
      message: 'Delivery personnel added successfully'
    })
  } catch (error) {
    console.error('Error creating delivery personnel:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create delivery personnel' },
      { status: 500 }
    )
  }
}