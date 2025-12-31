import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { type, context } = body

    let recommendations = []

    switch (type) {
      case 'PRODUCT_RECOMMENDATIONS':
        recommendations = await getProductRecommendations(session.user.id, context)
        break
      case 'PERSONALIZED_CONTENT':
        recommendations = await getPersonalizedContent(session.user.id, context)
        break
      case 'DELIVERY_PREDICTION':
        recommendations = await getDeliveryPrediction(session.user.id, context)
        break
      case 'SUBSCRIPTION_OPTIMIZATION':
        recommendations = await getSubscriptionOptimization(session.user.id, context)
        break
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid recommendation type' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success: true,
      data: recommendations,
      type
    })
  } catch (error) {
    console.error('Error generating AI recommendations:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate recommendations' },
      { status: 500 }
    )
  }
}

async function getProductRecommendations(userId: string, context: any) {
  // Get user's order history
  const userOrders = await db.order.findMany({
    where: {
      userId,
      status: 'DELIVERED'
    },
    include: {
      items: {
        include: {
          product: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 20
  })

  // Get user's reviews
  const userReviews = await db.review.findMany({
    where: {
      userId
    },
    include: {
      product: true
    }
  })

  // Extract preferences from order history
  const purchasedCategories = new Set()
  const preferredProducts = new Map()
  
  userOrders.forEach(order => {
    order.items.forEach(item => {
      purchasedCategories.add(item.product.category)
      const currentCount = preferredProducts.get(item.product.id) || 0
      preferredProducts.set(item.product.id, currentCount + item.quantity)
    })
  })

  // Get highly rated products from user reviews
  const highlyRatedProducts = userReviews
    .filter(review => review.rating >= 4)
    .map(review => review.product.id)

  // Get popular products in user's preferred categories
  const popularProducts = await db.product.findMany({
    where: {
      category: {
        in: Array.from(purchasedCategories)
      },
      status: 'ACTIVE',
      inStock: true
    },
    include: {
      _count: {
        select: {
          orderItems: true
        }
      }
    },
    orderBy: {
      orderItems: {
        _count: 'desc'
      }
    },
    take: 10
  })

  // Get products similar to user's preferences
  const similarProducts = await db.product.findMany({
    where: {
      id: {
        in: Array.from(preferredProducts.keys()).slice(0, 5)
      },
      status: 'ACTIVE',
      inStock: true
    },
    include: {
      _count: {
        select: {
          reviews: true
        }
      }
    },
    orderBy: {
      rating: 'desc'
    },
    take: 5
  })

  // Combine and score recommendations
  const recommendations = [
    ...popularProducts.map(product => ({
      ...product,
      recommendationType: 'POPULAR_IN_CATEGORY',
      score: product._count.orderItems * 0.3 + (product.rating || 0) * 0.2,
      reason: `Popular in ${product.category} category`
    })),
    ...similarProducts.map(product => ({
      ...product,
      recommendationType: 'SIMILAR_TO_PURCHASED',
      score: (preferredProducts.get(product.id) || 0) * 0.5 + (product.rating || 0) * 0.3,
      reason: 'Similar to your previous purchases'
    }))
  ]

  // Sort by score and remove duplicates
  const uniqueRecommendations = recommendations
    .filter((product, index, self) => 
      index === self.findIndex((p: any) => p.id === product.id)
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)

  return uniqueRecommendations
}

async function getPersonalizedContent(userId: string, context: any) {
  // Get user's subscription and order patterns
  const userSubscriptions = await db.subscription.findMany({
    where: {
      userId,
      status: 'ACTIVE'
    },
    include: {
      product: true
    }
  })

  const userOrders = await db.order.findMany({
    where: {
      userId,
      status: 'DELIVERED'
    },
    orderBy: { createdAt: 'desc' },
    take: 10
  })

  // Analyze patterns
  const mostOrderedDay = analyzeMostOrderedDay(userOrders)
  const preferredCategories = analyzePreferredCategories(userOrders)
  const subscriptionFrequency = userSubscriptions.length

  const personalizedContent = [
    {
      type: 'DELIVERY_REMINDER',
      title: 'Upcoming Delivery',
      message: `Your next delivery is scheduled for ${mostOrderedDay}`,
      priority: 'HIGH',
      action: 'VIEW_SCHEDULE'
    },
    {
      type: 'SUBSCRIPTION_SUGGESTION',
      title: 'Save with Subscription',
      message: `Based on your orders, you could save 15% with a subscription`,
      priority: subscriptionFrequency > 0 ? 'LOW' : 'MEDIUM',
      action: 'VIEW_SUBSCRIPTIONS'
    },
    {
      type: 'CATEGORY_DISCOVERY',
      title: 'Try Something New',
      message: `Discover products in ${preferredCategories[0] || 'Dairy'} category`,
      priority: 'MEDIUM',
      action: 'BROWSE_CATEGORY'
    }
  ]

  return personalizedContent
}

async function getDeliveryPrediction(userId: string, context: any) {
  // Get user's delivery history
  const userDeliveries = await db.delivery.findMany({
    where: {
      order: {
        userId
      }
    },
    include: {
      order: {
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 30
  })

  // Analyze delivery patterns
  const preferredTimeSlots = analyzePreferredTimeSlots(userDeliveries)
  const averagePreparationTime = analyzePreparationTime(userDeliveries)

  const predictions = [
    {
      type: 'OPTIMAL_DELIVERY_TIME',
      prediction: preferredTimeSlots[0] || '6:00 PM - 8:00 PM',
      confidence: 0.85,
      reason: 'Based on your delivery history'
    },
    {
      type: 'PREPARATION_TIME_ESTIMATE',
      prediction: `${averagePreparationTime} minutes`,
      confidence: 0.75,
      reason: 'Average preparation time for your orders'
    }
  ]

  return predictions
}

async function getSubscriptionOptimization(userId: string, context: any) {
  // Get user's current subscriptions and order patterns
  const userSubscriptions = await db.subscription.findMany({
    where: {
      userId
    },
    include: {
      product: true
    }
  })

  const userOrders = await db.order.findMany({
    where: {
      userId,
      status: 'DELIVERED'
    },
    include: {
      items: {
        include: {
          product: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 60
  })

  // Analyze ordering patterns
  const frequentProducts = analyzeFrequentProducts(userOrders)
  const orderingFrequency = analyzeOrderingFrequency(userOrders)

  const optimizations = [
    {
      type: 'FREQUENCY_OPTIMIZATION',
      title: 'Optimize Delivery Frequency',
      suggestion: `Based on your usage, consider ${orderingFrequency} deliveries per week`,
      potentialSavings: '10-15%',
      confidence: 0.8
    },
    {
      type: 'PRODUCT_BUNDLE',
      title: 'Product Bundle Suggestion',
      suggestion: `Bundle ${frequentProducts.slice(0, 3).join(', ')} for better pricing`,
      potentialSavings: '5-10%',
      confidence: 0.75
    },
    {
      type: 'SUBSCRIPTION_UPGRADE',
      title: 'Subscription Upgrade',
      suggestion: 'Upgrade to premium subscription for additional benefits',
      potentialSavings: '20%',
      confidence: 0.7
    }
  ]

  return optimizations
}

// Helper functions for pattern analysis
function analyzeMostOrderedDay(orders: any[]): string {
  const dayCount = new Map()
  orders.forEach(order => {
    const day = new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long' })
    dayCount.set(day, (dayCount.get(day) || 0) + 1)
  })
  
  let maxDay = 'Monday'
  let maxCount = 0
  
  dayCount.forEach((count, day) => {
    if (count > maxCount) {
      maxCount = count
      maxDay = day
    }
  })
  
  return maxDay
}

function analyzePreferredCategories(orders: any[]): string[] {
  const categoryCount = new Map()
  orders.forEach(order => {
    order.items.forEach(item => {
      const category = item.product.category
      categoryCount.set(category, (categoryCount.get(category) || 0) + 1)
    })
  })
  
  return Array.from(categoryCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0])
}

function analyzePreferredTimeSlots(deliveries: any[]): string[] {
  const timeSlotCount = new Map()
  deliveries.forEach(delivery => {
    const timeSlot = delivery.order.deliveryTimeSlot
    timeSlotCount.set(timeSlot, (timeSlotCount.get(timeSlot) || 0) + 1)
  })
  
  return Array.from(timeSlotCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0])
}

function analyzePreparationTime(deliveries: any[]): number {
  const preparationTimes = deliveries
    .filter(d => d.actualDeliveryTime && d.createdAt)
    .map(d => {
      const actual = new Date(d.actualDeliveryTime!)
      const created = new Date(d.createdAt)
      return (actual.getTime() - created.getTime()) / (1000 * 60) // Convert to minutes
    })
  
  if (preparationTimes.length === 0) return 30
  
  return Math.round(preparationTimes.reduce((sum, time) => sum + time, 0) / preparationTimes.length)
}

function analyzeFrequentProducts(orders: any[]): string[] {
  const productCount = new Map()
  orders.forEach(order => {
    order.items.forEach(item => {
      const productName = item.product.name
      productCount.set(productName, (productCount.get(productName) || 0) + item.quantity)
    })
  })
  
  return Array.from(productCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(entry => entry[0])
}

function analyzeOrderingFrequency(orders: any[]): string {
  if (orders.length === 0) return '2-3'
  
  const dates = orders.map(order => new Date(order.createdAt))
  const now = new Date()
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  
  const recentOrders = dates.filter(date => date >= oneWeekAgo)
  const frequency = recentOrders.length
  
  if (frequency >= 5) return '5-7'
  if (frequency >= 3) return '3-4'
  if (frequency >= 1) return '1-2'
  return '2-3'
}