'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Search, 
  Filter, 
  MapPin, 
  Truck,
  User,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Navigation,
  Phone,
  Mail,
  Star,
  RefreshCw
} from 'lucide-react'

interface Delivery {
  id: string
  status: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'FAILED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  estimatedDeliveryTime: string
  actualDeliveryTime?: string
  deliveryAddress: string
  deliveryInstructions?: string
  recipientName: string
  recipientPhone: string
  order: {
    id: string
    orderNumber: string
    items: Array<{
      id: string
      product: {
        name: string
        image: string
      }
      quantity: number
    }>
    totalAmount: number
    paymentMethod: string
    deliveryDate: string
    deliveryTimeSlot: string
  }
  deliveryPerson?: {
    id: string
    user: {
      name: string
      phone: string
      email: string
      avatar?: string
    }
    vehicleType: string
    vehicleNumber: string
    currentLocation?: string
    rating: number
    completedDeliveries: number
  }
  createdAt: string
  updatedAt: string
}

interface DeliveryPerson {
  id: string
  user: {
    name: string
    phone: string
    email: string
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
  createdAt: string
}

export default function AdminDeliveriesPage() {
  const [activeTab, setActiveTab] = useState('deliveries')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [deliveryPersons, setDeliveryPersons] = useState<DeliveryPerson[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDelivery, setSelectedDelivery] = useState<string | null>(null)
  const [showAssignModal, setShowAssignModal] = useState(false)

  // Mock data
  const mockDeliveries: Delivery[] = [
    {
      id: '1',
      status: 'PENDING',
      priority: 'HIGH',
      estimatedDeliveryTime: '2024-01-15T18:00:00Z',
      deliveryAddress: '123 Main St, Apt 4B, Mumbai, Maharashtra 400001',
      deliveryInstructions: 'Leave at the security desk',
      recipientName: 'Priya Sharma',
      recipientPhone: '+91 9876543210',
      order: {
        id: '1',
        orderNumber: 'ORD-2024-001',
        items: [
          {
            id: '1',
            product: {
              name: 'Fresh Cow Milk',
              image: '/products/cow-milk.jpg'
            },
            quantity: 2
          },
          {
            id: '2',
            product: {
              name: 'Fresh Curd',
              image: '/products/curd.jpg'
            },
            quantity: 1
          }
        ],
        totalAmount: 160,
        paymentMethod: 'CREDIT_CARD',
        deliveryDate: '2024-01-15',
        deliveryTimeSlot: '6:00 PM - 8:00 PM'
      },
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      status: 'ASSIGNED',
      priority: 'MEDIUM',
      estimatedDeliveryTime: '2024-01-15T17:00:00Z',
      deliveryAddress: '456 Park Ave, Mumbai, Maharashtra 400002',
      recipientName: 'Rahul Kumar',
      recipientPhone: '+91 9876543211',
      order: {
        id: '2',
        orderNumber: 'ORD-2024-002',
        items: [
          {
            id: '3',
            product: {
              name: 'Fresh Paneer',
              image: '/products/paneer.jpg'
            },
            quantity: 1
          }
        ],
        totalAmount: 120,
        paymentMethod: 'UPI',
        deliveryDate: '2024-01-15',
        deliveryTimeSlot: '5:00 PM - 7:00 PM'
      },
      deliveryPerson: {
        id: '1',
        user: {
          name: 'Rajesh Singh',
          phone: '+91 9876543212',
          email: 'rajesh.singh@example.com',
          avatar: '/avatars/rajesh.jpg'
        },
        vehicleType: 'Motorcycle',
        vehicleNumber: 'MH01AB1234',
        currentLocation: 'Andheri, Mumbai',
        rating: 4.5,
        completedDeliveries: 156,
      },
      createdAt: '2024-01-15T09:00:00Z',
      updatedAt: '2024-01-15T11:00:00Z'
    },
    {
      id: '3',
      status: 'DELIVERED',
      priority: 'LOW',
      estimatedDeliveryTime: '2024-01-14T16:00:00Z',
      actualDeliveryTime: '2024-01-14T15:45:00Z',
      deliveryAddress: '789 Cross Road, Mumbai, Maharashtra 400003',
      recipientName: 'Anjali Patel',
      recipientPhone: '+91 9876543213',
      order: {
        id: '3',
        orderNumber: 'ORD-2024-003',
        items: [
          {
            id: '4',
            product: {
              name: 'Butter',
              image: '/products/butter.jpg'
            },
            quantity: 2
          }
        ],
        totalAmount: 80,
        paymentMethod: 'CASH_ON_DELIVERY',
        deliveryDate: '2024-01-14',
        deliveryTimeSlot: '4:00 PM - 6:00 PM'
      },
      deliveryPerson: {
        id: '2',
        user: {
          name: 'Amit Kumar',
          phone: '+91 9876543214',
          email: 'amit.kumar@example.com',
          avatar: '/avatars/amit.jpg'
        },
        vehicleType: 'Van',
        vehicleNumber: 'MH01CD5678',
        rating: 4.8,
        completedDeliveries: 203,
      },
      createdAt: '2024-01-14T08:00:00Z',
      updatedAt: '2024-01-14T15:45:00Z'
    }
  ]

  const mockDeliveryPersons: DeliveryPerson[] = [
    {
      id: '1',
      user: {
        name: 'Rajesh Singh',
        phone: '+91 9876543212',
        email: 'rajesh.singh@example.com',
        avatar: '/avatars/rajesh.jpg'
      },
      vehicleType: 'Motorcycle',
      vehicleNumber: 'MH01AB1234',
      status: 'BUSY',
      currentLocation: 'Andheri, Mumbai',
      rating: 4.5,
      completedDeliveries: 156,
      activeDeliveries: 3,
      maxDeliveries: 8,
      areas: ['Andheri', 'Bandra', 'Juhu'],
      createdAt: '2023-06-15T00:00:00Z'
    },
    {
      id: '2',
      user: {
        name: 'Amit Kumar',
        phone: '+91 9876543214',
        email: 'amit.kumar@example.com',
        avatar: '/avatars/amit.jpg'
      },
      vehicleType: 'Van',
      vehicleNumber: 'MH01CD5678',
      status: 'AVAILABLE',
      currentLocation: 'Vile Parle, Mumbai',
      rating: 4.8,
      completedDeliveries: 203,
      activeDeliveries: 0,
      maxDeliveries: 6,
      areas: ['Vile Parle', 'Santacruz', 'Khar'],
      createdAt: '2023-05-20T00:00:00Z'
    },
    {
      id: '3',
      user: {
        name: 'Suresh Patel',
        phone: '+91 9876543215',
        email: 'suresh.patel@example.com',
        avatar: '/avatars/suresh.jpg'
      },
      vehicleType: 'Motorcycle',
      vehicleNumber: 'MH01EF9012',
      status: 'OFFLINE',
      rating: 4.2,
      completedDeliveries: 89,
      activeDeliveries: 0,
      maxDeliveries: 8,
      areas: ['Goregaon', 'Malad', 'Borivali'],
      createdAt: '2023-08-10T00:00:00Z'
    }
  ]

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setDeliveries(mockDeliveries)
      setDeliveryPersons(mockDeliveryPersons)
      setLoading(false)
    }, 1000)
  }, [])

  const getStatusBadge = (status: string) => {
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

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return <Badge variant="destructive">High</Badge>
      case 'MEDIUM':
        return <Badge className="bg-orange-100 text-orange-800">Medium</Badge>
      case 'LOW':
        return <Badge className="bg-gray-100 text-gray-800">Low</Badge>
      default:
        return <Badge>{priority}</Badge>
    }
  }

  const getDeliveryPersonStatusBadge = (status: string) => {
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

  const filteredDeliveries = deliveries.filter(delivery => {
    const matchesSearch = delivery.order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         delivery.recipientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         delivery.deliveryAddress.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = !selectedStatus || delivery.status === selectedStatus
    const matchesDate = !selectedDate || delivery.order.deliveryDate === selectedDate
    return matchesSearch && matchesStatus && matchesDate
  })

  const pendingDeliveries = deliveries.filter(d => d.status === 'PENDING').length
  const assignedDeliveries = deliveries.filter(d => d.status === 'ASSIGNED').length
  const outForDelivery = deliveries.filter(d => d.status === 'OUT_FOR_DELIVERY').length
  const deliveredToday = deliveries.filter(d => 
    d.status === 'DELIVERED' && 
    new Date(d.actualDeliveryTime || d.createdAt).toDateString() === new Date().toDateString()
  ).length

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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Delivery Management</h1>
            <p className="text-gray-600">Manage deliveries and assign delivery personnel</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button>
              <MapPin className="h-4 w-4 mr-2" />
              Live Tracking
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{pendingDeliveries}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Assigned</p>
                  <p className="text-2xl font-bold text-gray-900">{assignedDeliveries}</p>
                </div>
                <User className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Out for Delivery</p>
                  <p className="text-2xl font-bold text-gray-900">{outForDelivery}</p>
                </div>
                <Truck className="h-8 w-8 text-indigo-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Delivered Today</p>
                  <p className="text-2xl font-bold text-gray-900">{deliveredToday}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
            <TabsTrigger value="personnel">Delivery Personnel</TabsTrigger>
          </TabsList>

          <TabsContent value="deliveries">
            <div className="space-y-6">
              {/* Search and Filters */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search by order number, recipient, or address..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="ASSIGNED">Assigned</option>
                        <option value="PICKED_UP">Picked Up</option>
                        <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="FAILED">Failed</option>
                      </select>
                      <Input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-auto"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Deliveries List */}
              <div className="space-y-4">
                {filteredDeliveries.map((delivery) => (
                  <Card key={delivery.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {delivery.order.orderNumber}
                            </h3>
                            {getStatusBadge(delivery.status)}
                            {getPriorityBadge(delivery.priority)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>Recipient: {delivery.recipientName}</span>
                            <span>Phone: {delivery.recipientPhone}</span>
                            <span>Total: ₹{delivery.order.totalAmount}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <MapPin className="h-4 w-4 mr-2" />
                            Track
                          </Button>
                          {delivery.status === 'PENDING' && (
                            <Button 
                              size="sm"
                              onClick={() => {
                                setSelectedDelivery(delivery.id)
                                setShowAssignModal(true)
                              }}
                            >
                              <User className="h-4 w-4 mr-2" />
                              Assign
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Delivery Address</p>
                          <p className="text-sm text-gray-600">{delivery.deliveryAddress}</p>
                          {delivery.deliveryInstructions && (
                            <p className="text-sm text-gray-500 mt-1">
                              Instructions: {delivery.deliveryInstructions}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Delivery Time</p>
                          <p className="text-sm text-gray-600">
                            {delivery.order.deliveryDate} • {delivery.order.deliveryTimeSlot}
                          </p>
                          <p className="text-sm text-gray-500">
                            Est: {new Date(delivery.estimatedDeliveryTime).toLocaleTimeString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Order Items</p>
                          <div className="space-y-1">
                            {delivery.order.items.map((item, index) => (
                              <div key={index} className="text-sm text-gray-600">
                                {item.product.name} x {item.quantity}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {delivery.deliveryPerson && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-sm font-medium text-gray-700 mb-2">Delivery Personnel</p>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                              <span className="text-sm font-medium">{delivery.deliveryPerson.user.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Phone className="h-4 w-4" />
                              {delivery.deliveryPerson.user.phone}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Truck className="h-4 w-4" />
                              {delivery.deliveryPerson.vehicleType} ({delivery.deliveryPerson.vehicleNumber})
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Star className="h-4 w-4 text-yellow-400" />
                              {delivery.deliveryPerson.rating}
                            </div>
                            {delivery.deliveryPerson.currentLocation && (
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <MapPin className="h-4 w-4" />
                                {delivery.deliveryPerson.currentLocation}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="personnel">
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {deliveryPersons.map((person) => (
                  <Card key={person.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{person.user.name}</h3>
                            <p className="text-sm text-gray-600">{person.user.email}</p>
                          </div>
                        </div>
                        {getDeliveryPersonStatusBadge(person.status)}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Phone</span>
                          <span className="font-medium">{person.user.phone}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Vehicle</span>
                          <span className="font-medium">{person.vehicleType}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Vehicle Number</span>
                          <span className="font-medium">{person.vehicleNumber}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Rating</span>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-400" />
                            <span className="font-medium">{person.rating}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Active Deliveries</span>
                          <span className="font-medium">{person.activeDeliveries}/{person.maxDeliveries}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Completed</span>
                          <span className="font-medium">{person.completedDeliveries}</span>
                        </div>
                      </div>

                      {person.currentLocation && (
                        <div className="mt-4 pt-4 border-t">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="h-4 w-4" />
                            {person.currentLocation}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t">
                        <p className="text-sm font-medium text-gray-700 mb-2">Service Areas</p>
                        <div className="flex flex-wrap gap-1">
                          {person.areas.map((area, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {area}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Button size="sm" variant="outline" className="flex-1">
                          <Phone className="h-4 w-4 mr-1" />
                          Call
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1">
                          <Mail className="h-4 w-4 mr-1" />
                          Email
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}