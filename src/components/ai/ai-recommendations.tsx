'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Brain, 
  TrendingUp, 
  Clock, 
  Star, 
  Package,
  Lightbulb,
  ChevronRight,
  RefreshCw
} from 'lucide-react'

interface AIRecommendation {
  id: string
  type: 'PRODUCT_RECOMMENDATIONS' | 'PERSONALIZED_CONTENT' | 'DELIVERY_PREDICTION' | 'SUBSCRIPTION_OPTIMIZATION'
  title: string
  message?: string
  recommendationType?: string
  reason?: string
  score?: number
  confidence?: number
  potentialSavings?: string
  suggestion?: string
  priority?: 'HIGH' | 'MEDIUM' | 'LOW'
  action?: string
  prediction?: string
  product?: {
    id: string
    name: string
    price: number
    image: string
    rating: number
    category: string
  }
}

interface AIRecommendationsProps {
  userId?: string
  context?: any
  maxItems?: number
}

export default function AIRecommendations({ userId, context, maxItems = 5 }: AIRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return

    fetchRecommendations()
  }, [userId, context])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/ai/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'PRODUCT_RECOMMENDATIONS',
          context: context || {}
        })
      })

      if (!response.ok) {
        throw new Error('Failed to fetch recommendations')
      }

      const data = await response.json()
      
      if (data.success) {
        setRecommendations(data.data.slice(0, maxItems))
      } else {
        setError(data.error || 'Failed to load recommendations')
      }
    } catch (err) {
      setError('Failed to load AI recommendations')
      console.error('Error fetching recommendations:', err)
    } finally {
      setLoading(false)
    }
  }

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-red-100 text-red-800'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800'
      case 'LOW':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-blue-100 text-blue-800'
    }
  }

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'PRODUCT_RECOMMENDATIONS':
        return <Package className="h-5 w-5" />
      case 'PERSONALIZED_CONTENT':
        return <Lightbulb className="h-5 w-5" />
      case 'DELIVERY_PREDICTION':
        return <Clock className="h-5 w-5" />
      case 'SUBSCRIPTION_OPTIMIZATION':
        return <TrendingUp className="h-5 w-5" />
      default:
        return <Brain className="h-5 w-5" />
    }
  }

  const handleAction = (recommendation: AIRecommendation) => {
    // Handle different action types
    switch (recommendation.action) {
      case 'VIEW_PRODUCT':
        window.location.href = `/products/${recommendation.product?.id}`
        break
      case 'VIEW_SCHEDULE':
        window.location.href = '/deliveries'
        break
      case 'VIEW_SUBSCRIPTIONS':
        window.location.href = '/subscriptions'
        break
      case 'BROWSE_CATEGORY':
        window.location.href = `/products?category=${recommendation.product?.category}`
        break
      default:
        console.log('Action not implemented:', recommendation.action)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
            <span className="ml-2 text-gray-600">Generating personalized recommendations...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchRecommendations} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No recommendations available at the moment.</p>
            <p className="text-sm text-gray-500 mt-2">Start ordering to get personalized suggestions!</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          AI Recommendations
          <Badge variant="outline" className="ml-2">
            Powered by AI
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recommendations.map((recommendation, index) => (
            <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {getRecommendationIcon(recommendation.type)}
                  <div>
                    <h4 className="font-semibold text-gray-900">{recommendation.title}</h4>
                    {recommendation.message && (
                      <p className="text-sm text-gray-600 mt-1">{recommendation.message}</p>
                    )}
                  </div>
                </div>
                {recommendation.priority && (
                  <Badge className={getPriorityColor(recommendation.priority)}>
                    {recommendation.priority}
                  </Badge>
                )}
              </div>

              {recommendation.product && (
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0">
                    <img
                      src={recommendation.product.image}
                      alt={recommendation.product.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900">{recommendation.product.name}</h5>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-lg font-bold text-gray-900">₹{recommendation.product.price}</span>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400" />
                        <span className="text-sm text-gray-600">{recommendation.product.rating}</span>
                      </div>
                    </div>
                    {recommendation.reason && (
                      <p className="text-xs text-gray-500 mt-1">{recommendation.reason}</p>
                    )}
                  </div>
                </div>
              )}

              {recommendation.suggestion && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                  <p className="text-sm text-blue-800">
                    <strong>Suggestion:</strong> {recommendation.suggestion}
                  </p>
                  {recommendation.potentialSavings && (
                    <p className="text-xs text-blue-600 mt-1">
                      Potential savings: {recommendation.potentialSavings}
                    </p>
                  )}
                </div>
              )}

              {recommendation.prediction && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                  <p className="text-sm text-green-800">
                    <strong>Prediction:</strong> {recommendation.prediction}
                  </p>
                  {recommendation.confidence && (
                    <p className="text-xs text-green-600 mt-1">
                      Confidence: {Math.round(recommendation.confidence * 100)}%
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  {recommendation.confidence && (
                    <span>Confidence: {Math.round(recommendation.confidence * 100)}%</span>
                  )}
                </div>
                <Button 
                  size="sm" 
                  onClick={() => handleAction(recommendation)}
                  className="flex items-center gap-1"
                >
                  {recommendation.action === 'VIEW_PRODUCT' && 'View Product'}
                  {recommendation.action === 'VIEW_SCHEDULE' && 'View Schedule'}
                  {recommendation.action === 'VIEW_SUBSCRIPTIONS' && 'View Subscriptions'}
                  {recommendation.action === 'BROWSE_CATEGORY' && 'Browse Category'}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}