'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar, Clock, Pause, Play, X, Milk, Truck, Plus } from 'lucide-react'
import Link from 'next/link'

interface Subscription {
  id: string
  quantity: number
  frequency: string
  deliveryDays?: string[]
  deliveryTime: string
  startDate: string
  endDate?: string
  status: string
  nextDelivery?: string
  totalDeliveries: number
  product: {
    id: string
    name: string
    price: number
    image: string
    category: {
      name: string
    }
  }
}

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  const fetchSubscriptions = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/subscriptions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setSubscriptions(data.subscriptions)
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubscriptionAction = async (subscriptionId: string, action: string) => {
    setActionLoading(subscriptionId)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/subscriptions?id=${subscriptionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action })
      })

      if (response.ok) {
        await fetchSubscriptions() // Refresh the list
      }
    } catch (error) {
      console.error('Error updating subscription:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'PAUSED':
        return 'bg-yellow-100 text-yellow-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      case 'EXPIRED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getFrequencyText = (frequency: string) => {
    switch (frequency) {
      case 'DAILY':
        return 'Daily'
      case 'WEEKLY':
        return 'Weekly'
      case 'BI_WEEKLY':
        return 'Bi-Weekly'
      case 'MONTHLY':
        return 'Monthly'
      default:
        return frequency
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-lg h-48"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Subscriptions</h1>
            <p className="text-gray-600">Manage your milk delivery subscriptions</p>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            <Link href="/products">Add Subscription</Link>
          </Button>
        </div>

        {subscriptions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Milk className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No subscriptions yet</h3>
            <p className="text-gray-600 mb-6">Start subscribing to our fresh milk products</p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              <Link href="/products">Browse Products</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {subscriptions.map((subscription) => (
              <Card key={subscription.id} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    {/* Product Info */}
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Milk className="h-10 w-10 text-gray-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {subscription.product.name}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {subscription.product.category.name} • {subscription.quantity} {subscription.quantity === 1 ? 'unit' : 'units'}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="font-medium text-primary">
                            ${(subscription.product.price * subscription.quantity).toFixed(2)}/delivery
                          </span>
                          <span>{getFrequencyText(subscription.frequency)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Subscription Details */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Next Delivery</p>
                          <p className="text-sm text-gray-600">
                            {subscription.nextDelivery 
                              ? new Date(subscription.nextDelivery).toLocaleDateString()
                              : 'Not scheduled'
                            }
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Delivery Time</p>
                          <p className="text-sm text-gray-600">{subscription.deliveryTime}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Total Deliveries</p>
                          <p className="text-sm text-gray-600">{subscription.totalDeliveries}</p>
                        </div>
                      </div>
                    </div>

                    {/* Status and Actions */}
                    <div className="flex flex-col items-end gap-3">
                      <Badge className={getStatusColor(subscription.status)}>
                        {subscription.status}
                      </Badge>
                      <div className="flex gap-2">
                        {subscription.status === 'ACTIVE' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSubscriptionAction(subscription.id, 'PAUSE')}
                            disabled={actionLoading === subscription.id}
                          >
                            {actionLoading === subscription.id ? (
                              <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                            ) : (
                              <Pause className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                        {subscription.status === 'PAUSED' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSubscriptionAction(subscription.id, 'RESUME')}
                            disabled={actionLoading === subscription.id}
                          >
                            {actionLoading === subscription.id ? (
                              <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                        {(subscription.status === 'ACTIVE' || subscription.status === 'PAUSED') && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSubscriptionAction(subscription.id, 'CANCEL')}
                            disabled={actionLoading === subscription.id}
                          >
                            {actionLoading === subscription.id ? (
                              <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                            ) : (
                              <X className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Subscription Plans */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Plans</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="text-center">
              <CardHeader>
                <CardTitle className="text-xl">Daily Delivery</CardTitle>
                <div className="text-2xl font-bold text-primary">Starting at $3.99/day</div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 mb-6">
                  <li>• Fresh milk every morning</li>
                  <li>• Free delivery</li>
                  <li>• Pause anytime</li>
                  <li>• Priority support</li>
                </ul>
                <Button className="w-full">Choose Plan</Button>
              </CardContent>
            </Card>

            <Card className="text-center border-primary border-2">
              <CardHeader>
                <Badge className="mb-2 mx-auto w-fit">Most Popular</Badge>
                <CardTitle className="text-xl">Weekly Delivery</CardTitle>
                <div className="text-2xl font-bold text-primary">Starting at $24.99/week</div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 mb-6">
                  <li>• Weekly milk supply</li>
                  <li>• Free delivery</li>
                  <li>• Flexible scheduling</li>
                  <li>• Family packs available</li>
                </ul>
                <Button className="w-full">Choose Plan</Button>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <CardTitle className="text-xl">Monthly Delivery</CardTitle>
                <div className="text-2xl font-bold text-primary">Starting at $89.99/month</div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 mb-6">
                  <li>• Bulk savings</li>
                  <li>• Free delivery</li>
                  <li>• Custom schedules</li>
                  <li>• Exclusive discounts</li>
                </ul>
                <Button className="w-full" variant="outline">Choose Plan</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}