'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Star, 
  MessageSquare, 
  ThumbsUp, 
  Filter, 
  Search,
  Plus,
  Calendar,
  User
} from 'lucide-react'

interface Review {
  id: string
  rating: number
  title: string
  comment: string
  images?: string[]
  verified: boolean
  helpful: number
  createdAt: string
  updatedAt?: string
  user: {
    name: string
    avatar?: string
  }
  product: {
    id: string
    name: string
    image: string
    category: string
  }
  response?: {
    comment: string
    createdAt: string
    respondedBy: string
  }
}

export default function ReviewsPage() {
  const [activeTab, setActiveTab] = useState('my-reviews')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRating, setSelectedRating] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState('recent')
  const [showWriteReview, setShowWriteReview] = useState(false)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  // Mock data
  const mockReviews: Review[] = [
    {
      id: '1',
      rating: 5,
      title: 'Excellent Quality Milk',
      comment: 'The milk is fresh and tastes amazing. My kids love it! The delivery is always on time and the packaging is eco-friendly.',
      verified: true,
      helpful: 12,
      createdAt: '2024-01-15T10:30:00Z',
      user: {
        name: 'Priya Sharma',
        avatar: '/avatars/priya.jpg'
      },
      product: {
        id: '1',
        name: 'Fresh Cow Milk',
        image: '/products/cow-milk.jpg',
        category: 'Dairy'
      },
      response: {
        comment: 'Thank you for your wonderful feedback! We\'re glad your family enjoys our milk.',
        createdAt: '2024-01-15T14:30:00Z',
        respondedBy: 'Doodho Team'
      }
    },
    {
      id: '2',
      rating: 4,
      title: 'Good Product, Late Delivery',
      comment: 'The curd quality is great but delivery was delayed by 2 hours. Please improve delivery timing.',
      verified: true,
      helpful: 8,
      createdAt: '2024-01-14T09:15:00Z',
      user: {
        name: 'Rahul Kumar',
        avatar: '/avatars/rahul.jpg'
      },
      product: {
        id: '2',
        name: 'Fresh Curd',
        image: '/products/curd.jpg',
        category: 'Dairy'
      }
    },
    {
      id: '3',
      rating: 5,
      title: 'Best Paneer in Town!',
      comment: 'Soft, fresh, and delicious. Perfect for making any dish. Will definitely order again.',
      verified: true,
      helpful: 15,
      createdAt: '2024-01-13T16:45:00Z',
      user: {
        name: 'Anjali Patel',
        avatar: '/avatars/anjali.jpg'
      },
      product: {
        id: '3',
        name: 'Fresh Paneer',
        image: '/products/paneer.jpg',
        category: 'Dairy'
      }
    }
  ]

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setReviews(mockReviews)
      setLoading(false)
    }, 1000)
  }, [])

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClasses = {
      sm: 'h-3 w-3',
      md: 'h-4 w-4',
      lg: 'h-5 w-5'
    }

    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClasses[size]} ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  const filterReviews = reviews.filter(review => {
    const matchesSearch = review.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         review.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         review.product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRating = !selectedRating || review.rating === selectedRating
    return matchesSearch && matchesRating
  })

  const sortedReviews = [...filterReviews].sort((a, b) => {
    switch (sortBy) {
      case 'recent':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'rating-high':
        return b.rating - a.rating
      case 'rating-low':
        return a.rating - b.rating
      case 'helpful':
        return b.helpful - a.helpful
      default:
        return 0
    }
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reviews & Feedback</h1>
          <p className="text-gray-600">Share your experience and help others make informed choices</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="my-reviews">My Reviews</TabsTrigger>
            <TabsTrigger value="all-reviews">All Reviews</TabsTrigger>
            <TabsTrigger value="write-review">Write Review</TabsTrigger>
          </TabsList>

          <TabsContent value="my-reviews">
            <div className="space-y-6">
              {/* Search and Filters */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search reviews..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={selectedRating || ''}
                        onChange={(e) => setSelectedRating(e.target.value ? parseInt(e.target.value) : null)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="">All Ratings</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                      </select>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="recent">Most Recent</option>
                        <option value="rating-high">Highest Rating</option>
                        <option value="rating-low">Lowest Rating</option>
                        <option value="helpful">Most Helpful</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Reviews List */}
              <div className="space-y-6">
                {sortedReviews.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <div className="text-gray-400 mb-4">
                        <MessageSquare className="h-16 w-16 mx-auto" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No reviews found</h3>
                      <p className="text-gray-600">Start by writing your first review!</p>
                    </CardContent>
                  </Card>
                ) : (
                  sortedReviews.map((review) => (
                    <Card key={review.id} className="overflow-hidden">
                      <CardContent className="p-6">
                        <div className="flex gap-6">
                          {/* Product Info */}
                          <div className="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0">
                            <img
                              src={review.product.image}
                              alt={review.product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>

                          {/* Review Content */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h3 className="font-semibold text-gray-900 mb-1">{review.product.name}</h3>
                                <div className="flex items-center gap-2">
                                  {renderStars(review.rating)}
                                  <span className="text-sm text-gray-600">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                  </span>
                                  {review.verified && (
                                    <Badge variant="secondary" className="text-xs">
                                      Verified Purchase
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>

                            <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>
                            <p className="text-gray-700 mb-4">{review.comment}</p>

                            {/* Review Images */}
                            {review.images && review.images.length > 0 && (
                              <div className="flex gap-2 mb-4">
                                {review.images.map((image, index) => (
                                  <img
                                    key={index}
                                    src={image}
                                    alt={`Review image ${index + 1}`}
                                    className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80"
                                  />
                                ))}
                              </div>
                            )}

                            {/* Review Response */}
                            {review.response && (
                              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                                    <span className="text-white text-xs font-bold">D</span>
                                  </div>
                                  <span className="text-sm font-medium text-gray-900">
                                    {review.response.respondedBy}
                                  </span>
                                  <span className="text-sm text-gray-600">
                                    • {new Date(review.response.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700">{review.response.comment}</p>
                              </div>
                            )}

                            {/* Review Actions */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary">
                                  <ThumbsUp className="h-4 w-4" />
                                  Helpful ({review.helpful})
                                </button>
                                <button className="text-sm text-gray-600 hover:text-primary">
                                  Report
                                </button>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                                <span className="text-sm font-medium text-gray-900">{review.user.name}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="all-reviews">
            <Card>
              <CardContent className="text-center py-12">
                <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Community Reviews</h3>
                <p className="text-gray-600">Read reviews from other customers to make informed decisions</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="write-review">
            <Card>
              <CardHeader>
                <CardTitle>Write a Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Product
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="">Choose a product you've purchased</option>
                    <option value="1">Fresh Cow Milk</option>
                    <option value="2">Fresh Curd</option>
                    <option value="3">Fresh Paneer</option>
                    <option value="4">Butter</option>
                    <option value="5">Ghee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Star className="h-6 w-6 text-gray-300 hover:text-yellow-400" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Review Title
                  </label>
                  <Input placeholder="Summarize your experience" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Review
                  </label>
                  <Textarea 
                    placeholder="Share your detailed experience with this product..."
                    rows={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Photos (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <div className="text-gray-400 mb-2">
                      <Plus className="h-8 w-8 mx-auto" />
                    </div>
                    <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
                    <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button className="flex-1">Submit Review</Button>
                  <Button variant="outline">Save as Draft</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}