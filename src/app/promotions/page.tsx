'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Tag, 
  Percent, 
  DollarSign, 
  Truck, 
  Gift, 
  Calendar,
  CheckCircle,
  AlertCircle,
  TrendingUp
} from 'lucide-react'

interface Promotion {
  id: string
  code: string
  name: string
  description?: string
  type: string
  value: number
  minimumAmount?: number
  maximumDiscount?: number
  usageLimit?: number
  usageCount: number
  userLimit?: number
  startDate: string
  endDate: string
  isActive: boolean
  _count?: {
    usageCount: number
  }
}

interface AppliedPromotion {
  valid: boolean
  promotion?: {
    id: string
    name: string
    description?: string
    type: string
    discountType: string
    discountAmount: number
    originalValue: number
  }
}

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('available')
  const [promoCode, setPromoCode] = useState('')
  const [appliedPromotion, setAppliedPromotion] = useState<AppliedPromotion | null>(null)
  const [orderAmount, setOrderAmount] = useState('50')

  useEffect(() => {
    fetchPromotions()
  }, [])

  const fetchPromotions = async () => {
    try {
      const response = await fetch('/api/promotions?active=true')
      
      if (response.ok) {
        const data = await response.json()
        setPromotions(data.promotions)
      }
    } catch (error) {
      console.error('Error fetching promotions:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyPromotion = async () => {
    if (!promoCode.trim()) {
      return
    }

    try {
      const response = await fetch('/api/promotions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          code: promoCode.trim(),
          orderAmount: parseFloat(orderAmount) || 0
        })
      })

      const data = await response.json()
      
      if (response.ok && data.valid) {
        setAppliedPromotion(data)
        setPromoCode('')
      } else {
        alert(data.error || 'Invalid promotion code')
      }
    } catch (error) {
      console.error('Error applying promotion:', error)
      alert('Failed to apply promotion')
    }
  }

  const removePromotion = () => {
    setAppliedPromotion(null)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'PERCENTAGE':
        return <Percent className="h-5 w-5" />
      case 'FIXED_AMOUNT':
        return <DollarSign className="h-5 w-5" />
      case 'FREE_DELIVERY':
        return <Truck className="h-5 w-5" />
      case 'BUY_X_GET_Y':
        return <Gift className="h-5 w-5" />
      default:
        return <Tag className="h-5 w-5" />
    }
  }

  const getTypeText = (type: string) => {
    switch (type) {
      case 'PERCENTAGE':
        return 'Percentage Off'
      case 'FIXED_AMOUNT':
        return 'Fixed Amount Off'
      case 'FREE_DELIVERY':
        return 'Free Delivery'
      case 'BUY_X_GET_Y':
        return 'Buy X Get Y'
      default:
        return type
    }
  }

  const formatDiscount = (promotion: Promotion) => {
    switch (promotion.type) {
      case 'PERCENTAGE':
        return `${promotion.value}% off`
      case 'FIXED_AMOUNT':
        return `$${promotion.value} off`
      case 'FREE_DELIVERY':
        return 'Free Delivery'
      case 'BUY_X_GET_Y':
        return `Buy ${Math.floor(promotion.value / 10)} Get ${promotion.value % 10}`
      default:
        return `$${promotion.value} off`
    }
  }

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate)
    const now = new Date()
    const diffTime = end.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays > 0 ? diffDays : 0
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-lg h-64"></div>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Promotions & Offers</h1>
          <p className="text-gray-600">Save money with our exclusive deals and discounts</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="available">Available Promotions</TabsTrigger>
            <TabsTrigger value="apply">Apply Code</TabsTrigger>
          </TabsList>

          <TabsContent value="available">
            {promotions.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <Tag className="h-16 w-16 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No active promotions</h3>
                  <p className="text-gray-600">Check back later for new offers</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {promotions.map((promotion) => (
                  <Card key={promotion.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            {getTypeIcon(promotion.type)}
                          </div>
                          <div>
                            <CardTitle className="text-lg">{promotion.name}</CardTitle>
                            <CardDescription className="text-sm">
                              {getTypeText(promotion.type)}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          Active
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {promotion.description && (
                        <p className="text-sm text-gray-600 mb-4">
                          {promotion.description}
                        </p>
                      )}
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-900">Discount:</span>
                          <span className="text-lg font-bold text-primary">
                            {formatDiscount(promotion)}
                          </span>
                        </div>

                        {promotion.minimumAmount && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-900">Min. Order:</span>
                            <span className="text-sm text-gray-600">
                              ${promotion.minimumAmount}
                            </span>
                          </div>
                        )}

                        {promotion.maximumDiscount && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-900">Max. Discount:</span>
                            <span className="text-sm text-gray-600">
                              ${promotion.maximumDiscount}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-900">Valid Until:</span>
                          <span className="text-sm text-gray-600">
                            {new Date(promotion.endDate).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-900">Days Left:</span>
                          <span className="text-sm font-medium text-primary">
                            {getDaysRemaining(promotion.endDate)} days
                          </span>
                        </div>

                        {promotion.usageLimit && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-900">Usage:</span>
                            <span className="text-sm text-gray-600">
                              {promotion.usageCount} / {promotion.usageLimit}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-4 border-t">
                        <Button className="w-full" onClick={() => {
                          setPromoCode(promotion.code)
                          setActiveTab('apply')
                        }}>
                          Apply This Offer
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="apply">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Apply Promotion Code</CardTitle>
                  <CardDescription>Enter a promo code to get discount</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Order Amount (for testing)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={orderAmount}
                      onChange={(e) => setOrderAmount(e.target.value)}
                      placeholder="Enter order amount"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Promotion Code
                    </label>
                    <div className="flex gap-2">
                      <Input
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                        placeholder="Enter promo code"
                        className="flex-1"
                      />
                      <Button onClick={applyPromotion} disabled={!promoCode.trim()}>
                        Apply
                      </Button>
                    </div>
                  </div>

                  {appliedPromotion?.valid && appliedPromotion.promotion && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span className="font-medium text-green-800">Promotion Applied!</span>
                        </div>
                        <Button variant="outline" size="sm" onClick={removePromotion}>
                          Remove
                        </Button>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Offer:</span>
                          <span className="text-sm font-medium">{appliedPromotion.promotion.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Discount:</span>
                          <span className="text-sm font-medium text-green-600">
                            {appliedPromotion.promotion.discountType}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">You Save:</span>
                          <span className="text-lg font-bold text-green-600">
                            ${appliedPromotion.promotion.discountAmount.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {!appliedPromotion?.valid && appliedPromotion !== null && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-red-600" />
                        <span className="font-medium text-red-800">Invalid Promotion Code</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Membership Benefits</CardTitle>
                  <CardDescription>Exclusive perks for our loyal customers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Percent className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Member Discounts</h4>
                        <p className="text-sm text-gray-600">Get 10% off on all orders</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Truck className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Free Delivery</h4>
                        <p className="text-sm text-gray-600">No delivery charges for members</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Calendar className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Priority Scheduling</h4>
                        <p className="text-sm text-gray-600">Book preferred delivery slots</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <TrendingUp className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Reward Points</h4>
                        <p className="text-sm text-gray-600">Earn points on every purchase</p>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t">
                      <Button className="w-full">
                        Become a Member
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}