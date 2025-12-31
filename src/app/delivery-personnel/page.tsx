'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar,
  Truck,
  Star,
  Clock,
  CheckCircle,
  Navigation,
  Settings,
  Camera,
  Edit,
  Save,
  X,
  TrendingUp,
  Package,
  DollarSign,
  AlertCircle
} from 'lucide-react'

interface DeliveryPerson {
  id: string
  userId: string
  user: {
    id: string
    name: string
    email: string
    phone: string
    avatar?: string
  }
  vehicleType: string
  vehicleNumber: string
  status: 'AVAILABLE' | 'BUSY' | 'OFFLINE'
  currentLocation?: string
  rating: number
  completedDeliveries: number
  activeDeliveries: number
  maxDeliveries: number
  areas: string[]
  earnings: {
    today: number
    week: number
    month: number
    total: number
  }
  performance: {
    onTimeDelivery: number
    successRate: number
    averageDeliveryTime: number
    customerRating: number
  }
  documents: {
    licenseNumber: string
    licenseExpiry: string
    insuranceNumber: string
    insuranceExpiry: string
    vehicleRegistration: string
  }
  bankDetails: {
    accountNumber: string
    bankName: string
    ifscCode: string
    accountHolder: string
  }
  createdAt: string
  updatedAt: string
}

interface Delivery {
  id: string
  orderNumber: string
  status: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'FAILED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  estimatedDeliveryTime: string
  deliveryAddress: string
  recipientName: string
  recipientPhone: string
  order: {
    items: Array<{
      product: {
        name: string
        image: string
      }
      quantity: number
    }>
    totalAmount: number
    paymentMethod: string
  }
  createdAt: string
}

export default function DeliveryPersonnelDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [deliveryPerson, setDeliveryPerson] = useState<DeliveryPerson | null>(null)
  const [todayDeliveries, setTodayDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState<any>({})

  // Mock data
  const mockDeliveryPerson: DeliveryPerson = {
    id: '1',
    userId: '1',
    user: {
      id: '1',
      name: 'Rajesh Singh',
      email: 'rajesh.singh@example.com',
      phone: '+91 9876543212',
      avatar: '/avatars/rajesh.jpg'
    },
    vehicleType: 'Motorcycle',
    vehicleNumber: 'MH01AB1234',
    status: 'AVAILABLE',
    currentLocation: 'Andheri, Mumbai',
    rating: 4.5,
    completedDeliveries: 156,
    activeDeliveries: 2,
    maxDeliveries: 8,
    areas: ['Andheri', 'Bandra', 'Juhu', 'Vile Parle'],
    earnings: {
      today: 1250,
      week: 8500,
      month: 34000,
      total: 245000
    },
    performance: {
      onTimeDelivery: 94.5,
      successRate: 98.2,
      averageDeliveryTime: 28,
      customerRating: 4.5
    },
    documents: {
      licenseNumber: 'DL-2021-123456',
      licenseExpiry: '2025-12-31',
      insuranceNumber: 'INS-2023-789012',
      insuranceExpiry: '2024-06-30',
      vehicleRegistration: 'MH01AB1234'
    },
    bankDetails: {
      accountNumber: '1234567890',
      bankName: 'State Bank of India',
      ifscCode: 'SBIN0001234',
      accountHolder: 'Rajesh Singh'
    },
    createdAt: '2023-06-15T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z'
  }

  const mockTodayDeliveries: Delivery[] = [
    {
      id: '1',
      orderNumber: 'ORD-2024-001',
      status: 'ASSIGNED',
      priority: 'HIGH',
      estimatedDeliveryTime: '2024-01-15T18:00:00Z',
      deliveryAddress: '123 Main St, Apt 4B, Mumbai, Maharashtra 400001',
      recipientName: 'Priya Sharma',
      recipientPhone: '+91 9876543210',
      order: {
        items: [
          {
            product: {
              name: 'Fresh Cow Milk',
              image: '/products/cow-milk.jpg'
            },
            quantity: 2
          },
          {
            product: {
              name: 'Fresh Curd',
              image: '/products/curd.jpg'
            },
            quantity: 1
          }
        ],
        totalAmount: 160,
        paymentMethod: 'CREDIT_CARD'
      },
      createdAt: '2024-01-15T10:00:00Z'
    }
  ]

  useEffect(() => {
    setTimeout(() => {
      setDeliveryPerson(mockDeliveryPerson)
      setTodayDeliveries(mockTodayDeliveries)
      setLoading(false)
    }, 1000)
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return <Badge className="bg-green-100 text-green-800">Available</Badge>
      case 'BUSY':
        return <Badge className="bg-blue-100 text-blue-800">Busy</Badge>
      case 'OFFLINE':
        return <Badge className="bg-gray-100 text-gray-800">Offline</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getDeliveryStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case 'ASSIGNED':
        return <Badge className="bg-blue-100 text-blue-800">Assigned</Badge>
      case 'PICKED_UP':
        return <Badge className="bg-purple-100 text-purple-800">Picked Up</Badge>
      case 'OUT_FOR_DELIVERY':
        return <Badge className="bg-indigo-100 text-indigo-800">Out for Delivery</Badge>
      case 'DELIVERED':
        return <Badge className="bg-green-100 text-green-800">Delivered</Badge>
      case 'FAILED':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!deliveryPerson) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Profile Not Found</h3>
            <p className="text-gray-600">Unable to load your delivery personnel profile</p>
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Delivery Personnel Dashboard</h1>
            <p className="text-gray-600">Manage your deliveries and profile</p>
          </div>
          <div className="flex items-center gap-4">
            {getStatusBadge(deliveryPerson.status)}
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Today's Earnings</p>
                  <p className="text-2xl font-bold text-gray-900">₹{deliveryPerson.earnings.today}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Deliveries</p>
                  <p className="text-2xl font-bold text-gray-900">{deliveryPerson.activeDeliveries}</p>
                </div>
                <Package className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{deliveryPerson.completedDeliveries}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Rating</p>
                  <p className="text-2xl font-bold text-gray-900">{deliveryPerson.rating}</p>
                </div>
                <Star className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Today's Deliveries */}
              <Card>
                <CardHeader>
                  <CardTitle>Today's Deliveries</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {todayDeliveries.map((delivery) => (
                      <div key={delivery.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{delivery.orderNumber}</h4>
                            <p className="text-sm text-gray-600">{delivery.recipientName}</p>
                          </div>
                          {getDeliveryStatusBadge(delivery.status)}
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-600">{delivery.deliveryAddress}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-600">{delivery.recipientPhone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-600">
                              Est: {new Date(delivery.estimatedDeliveryTime).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          {delivery.status === 'ASSIGNED' && (
                            <Button size="sm">Pick Up</Button>
                          )}
                          {delivery.status === 'PICKED_UP' && (
                            <Button size="sm">Start Delivery</Button>
                          )}
                          <Button size="sm" variant="outline">Navigate</Button>
                          <Button size="sm" variant="outline">Call</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">On-Time Delivery</span>
                        <span className="text-sm font-bold text-gray-900">{deliveryPerson.performance.onTimeDelivery}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{ width: `${deliveryPerson.performance.onTimeDelivery}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">Success Rate</span>
                        <span className="text-sm font-bold text-gray-900">{deliveryPerson.performance.successRate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ width: `${deliveryPerson.performance.successRate}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">{deliveryPerson.performance.averageDeliveryTime}</p>
                        <p className="text-sm text-gray-600">Avg Delivery Time (min)</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">{deliveryPerson.completedDeliveries}</p>
                        <p className="text-sm text-gray-600">Total Deliveries</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="deliveries">
            <Card>
              <CardContent className="text-center py-12">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Delivery History</h3>
                <p className="text-gray-600">Detailed delivery history and analytics coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile">
            <Card>
              <CardContent className="text-center py-12">
                <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Profile Management</h3>
                <p className="text-gray-600">Profile editing and document management coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="earnings">
            <Card>
              <CardContent className="text-center py-12">
                <DollarSign className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Earnings Dashboard</h3>
                <p className="text-gray-600">Detailed earnings analytics and payout management coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}