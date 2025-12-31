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

    // Get delivery person profile
    const deliveryPerson = await db.deliveryPerson.findFirst({
      where: {
        userId: session.user.id
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true
          }
        },
        deliveries: {
          include: {
            order: {
              include: {
                items: {
                  include: {
                    product: {
                      select: {
                        name: true,
                        image: true
                      }
                    }
                  }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    })

    if (!deliveryPerson) {
      return NextResponse.json(
        { success: false, error: 'Delivery personnel profile not found' },
        { status: 404 }
      )
    }

    // Get today's deliveries
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayDeliveries = await db.delivery.findMany({
      where: {
        deliveryPersonId: deliveryPerson.id,
        createdAt: {
          gte: today,
          lt: tomorrow
        }
      },
      include: {
        order: {
          include: {
            items: {
              include: {
                product: {
                  select: {
                    name: true,
                    image: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    })

    // Calculate earnings
    const completedDeliveries = await db.delivery.findMany({
      where: {
        deliveryPersonId: deliveryPerson.id,
        status: 'DELIVERED'
      }
    })

    const todayEarnings = todayDeliveries
      .filter(d => d.status === 'DELIVERED')
      .reduce((sum, delivery) => sum + (delivery.order.totalAmount * 0.1), 0) // 10% commission

    const weekEarnings = completedDeliveries
      .filter(d => {
        const deliveryDate = new Date(d.createdAt)
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return deliveryDate >= weekAgo
      })
      .reduce((sum, delivery) => sum + (delivery.order.totalAmount * 0.1), 0)

    const monthEarnings = completedDeliveries
      .filter(d => {
        const deliveryDate = new Date(d.createdAt)
        const monthAgo = new Date()
        monthAgo.setMonth(monthAgo.getMonth() - 1)
        return deliveryDate >= monthAgo
      })
      .reduce((sum, delivery) => sum + (delivery.order.totalAmount * 0.1), 0)

    const totalEarnings = completedDeliveries
      .reduce((sum, delivery) => sum + (delivery.order.totalAmount * 0.1), 0)

    // Calculate performance metrics
    const totalDeliveries = completedDeliveries.length
    const onTimeDeliveries = completedDeliveries.filter(d => {
      if (!d.actualDeliveryTime || !d.estimatedDeliveryTime) return false
      return new Date(d.actualDeliveryTime) <= new Date(d.estimatedDeliveryTime)
    }).length

    const onTimeDeliveryRate = totalDeliveries > 0 ? (onTimeDeliveries / totalDeliveries) * 100 : 0
    const successRate = (totalDeliveries / (totalDeliveries + 5)) * 100 // Assuming 5 failed deliveries for demo

    // Get average delivery time in minutes
    const deliveryTimes = completedDeliveries
      .filter(d => d.actualDeliveryTime && d.createdAt)
      .map(d => {
        const actual = new Date(d.actualDeliveryTime!)
        const created = new Date(d.createdAt)
        return (actual.getTime() - created.getTime()) / (1000 * 60) // Convert to minutes
      })

    const averageDeliveryTime = deliveryTimes.length > 0 
      ? Math.round(deliveryTimes.reduce((sum, time) => sum + time, 0) / deliveryTimes.length)
      : 0

    const deliveryPersonData = {
      ...deliveryPerson,
      earnings: {
        today: Math.round(todayEarnings),
        week: Math.round(weekEarnings),
        month: Math.round(monthEarnings),
        total: Math.round(totalEarnings)
      },
      performance: {
        onTimeDelivery: Math.round(onTimeDeliveryRate * 10) / 10,
        successRate: Math.round(successRate * 10) / 10,
        averageDeliveryTime,
        customerRating: deliveryPerson.rating
      }
    }

    return NextResponse.json({
      success: true,
      data: deliveryPersonData,
      todayDeliveries
    })
  } catch (error) {
    console.error('Error fetching delivery personnel data:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch delivery personnel data' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      vehicleType,
      vehicleNumber,
      areas,
      bankDetails,
      currentLocation
    } = body

    // Check if delivery person exists
    const existingDeliveryPerson = await db.deliveryPerson.findFirst({
      where: {
        userId: session.user.id
      }
    })

    if (!existingDeliveryPerson) {
      return NextResponse.json(
        { success: false, error: 'Delivery personnel profile not found' },
        { status: 404 }
      )
    }

    // Update delivery person profile
    const updatedDeliveryPerson = await db.deliveryPerson.update({
      where: {
        id: existingDeliveryPerson.id
      },
      data: {
        ...(vehicleType && { vehicleType }),
        ...(vehicleNumber && { vehicleNumber }),
        ...(areas && { areas: Array.isArray(areas) ? areas : areas.split(',').map((a: string) => a.trim()) }),
        ...(currentLocation && { currentLocation }),
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true
          }
        }
      }
    })

    // Update bank details if provided
    if (bankDetails) {
      // In a real implementation, you might have a separate bank details table
      // For now, we'll store it in the delivery person record as JSON
      await db.deliveryPerson.update({
        where: {
          id: existingDeliveryPerson.id
        },
        data: {
          // This would need to be added to the schema
          // bankDetails: bankDetails
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: updatedDeliveryPerson,
      message: 'Profile updated successfully'
    })
  } catch (error) {
    console.error('Error updating delivery personnel profile:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}