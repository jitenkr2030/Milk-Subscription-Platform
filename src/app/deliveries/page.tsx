'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Truck, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Package, 
  User,
  Phone,
  Calendar,
  Navigation
} from 'lucide-react'

interface Delivery {
  id: string
  orderId: string
  status: string
  assignedAt?: string
  pickedUpAt?: string
  deliveredAt?: string
  currentLocation?: string
  estimatedTime?: string
  notes?: string
  order: {
    orderNumber: string
    status: string
    totalAmount: number
    deliveryAddress: string
    deliveryDate: string
    deliveryTimeSlot: string
    specialInstructions?: string
    user: {
      name: string
      email: string
    }
    items: Array<{
      product: {
        name: string
        image: string
      }
      quantity: number
    }>
  }
  deliveryPerson?: {
    user: {
      name: string
      phone: string
    }
    vehicleType: string
    vehicleNumber?: string
  }
}

interface TimeSlot {
  id: string
  time: string
  available: boolean
}

export default function DeliveriesPage() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('tracking')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('')

  useEffect(() => {
    fetchDeliveries()
    fetchTimeSlots()
  }, [selectedDate])

  const fetchDeliveries = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/deliveries', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setDeliveries(data.deliveries)
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTimeSlots = async () => {
    try {
      const response = await fetch(`/api/deliveries?date=${selectedDate}`, {
        method: 'PATCH'
      })
      
      if (response.ok) {
        const data = await response.json()
        setTimeSlots(data.timeSlots)
      }
    } catch (error) {
      console.error('Error fetching time slots:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'ASSIGNED':
        return 'bg-blue-100 text-blue-800'
      case 'PICKED_UP':
        return 'bg-purple-100 text-purple-800'
      case 'OUT_FOR_DELIVERY':
        return 'bg-indigo-100 text-indigo-800'
      case 'DELIVERED':
        return 'bg-green-100 text-green-800'
      case 'FAILED':
        return 'bg-red-100 text-red-800'
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="h-4 w-4" />
      case 'ASSIGNED':
        return <User className="h-4 w-4" />
      case 'PICKED_UP':
        return <Package className="h-4 w-4" />
      case 'OUT_FOR_DELIVERY':
        return <Truck className="h-4 w-4" />
      case 'DELIVERED':
        return <CheckCircle className="h-4 w-4" />
      case 'FAILED':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getProgressPercentage = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 0
      case 'ASSIGNED':
        return 25
      case 'PICKED_UP':
        return 50
      case 'OUT_FOR_DELIVERY':
        return 75
      case 'DELIVERED':
        return 100
      default:
        return 0
    }
  }

  const parseAddress = (addressString: string) => {
    try {
      return JSON.parse(addressString || '{}')
    } catch {
      return { addressLine: 'Address not available' }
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Delivery Tracking</h1>
          <p className="text-gray-600">Track your deliveries and schedule new ones</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="tracking">Track Deliveries</TabsTrigger>
            <TabsTrigger value="schedule">Schedule Delivery</TabsTrigger>
          </TabsList>

          <TabsContent value="tracking">
            {deliveries.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <Truck className="h-16 w-16 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No deliveries yet</h3>
                  <p className="text-gray-600">Your delivery history will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {deliveries.map((delivery) => (
                  <Card key={delivery.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Delivery Status */}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                              Order {delivery.order.orderNumber}
                            </h3>
                            <Badge className={getStatusColor(delivery.status)}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(delivery.status)}
                                <span>{delivery.status.replace('_', ' ')}</span>
                              </div>
                            </Badge>
                          </div>

                          {/* Progress Bar */}
                          <div className="mb-6">
                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                              <span>Delivery Progress</span>
                              <span>{getProgressPercentage(delivery.status)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-primary h-2 rounded-full transition-all duration-300"
                                style={{ width: `${getProgressPercentage(delivery.status)}%` }}
                              />
                            </div>
                          </div>

                          {/* Delivery Details */}
                          <div className="space-y-3">
                            <div className="flex items-center gap-3">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Delivery Date</p>
                                <p className="text-sm text-gray-600">
                                  {new Date(delivery.order.deliveryDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Clock className="h-4 w-4 text-gray-400" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Time Slot</p>
                                <p className="text-sm text-gray-600">{delivery.order.deliveryTimeSlot}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <MapPin className="h-4 w-4 text-gray-400" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Delivery Address</p>
                                <p className="text-sm text-gray-600">
                                  {parseAddress(delivery.order.deliveryAddress).addressLine}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Order Items */}
                          <div className="mt-4">
                            <p className="text-sm font-medium text-gray-900 mb-2">Order Items</p>
                            <div className="space-y-2">
                              {delivery.order.items.map((item, index) => (
                                <div key={index} className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <Package className="h-6 w-6 text-gray-400" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium">{item.product.name}</p>
                                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Delivery Personnel Info */}
                        {delivery.deliveryPerson && (
                          <div className="lg:w-80">
                            <Card>
                              <CardHeader>
                                <CardTitle className="text-lg">Delivery Personnel</CardTitle>
                              </CardHeader>
                              <CardContent>
                                <div className="space-y-4">
                                  <div className="flex items-center gap-3">
                                    <User className="h-4 w-4 text-gray-400" />
                                    <div>
                                      <p className="text-sm font-medium text-gray-900">Name</p>
                                      <p className="text-sm text-gray-600">
                                        {delivery.deliveryPerson.user.name}
                                      </p>
                                    </div>
                                  </div>
                                  {delivery.deliveryPerson.user.phone && (
                                    <div className="flex items-center gap-3">
                                      <Phone className="h-4 w-4 text-gray-400" />
                                      <div>
                                        <p className="text-sm font-medium text-gray-900">Phone</p>
                                        <p className="text-sm text-gray-600">
                                          {delivery.deliveryPerson.user.phone}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-3">
                                    <Truck className="h-4 w-4 text-gray-400" />
                                    <div>
                                      <p className="text-sm font-medium text-gray-900">Vehicle</p>
                                      <p className="text-sm text-gray-600">
                                        {delivery.deliveryPerson.vehicleType}
                                      </p>
                                    </div>
                                  </div>
                                  {delivery.currentLocation && (
                                    <div className="flex items-center gap-3">
                                      <Navigation className="h-4 w-4 text-gray-400" />
                                      <div>
                                        <p className="text-sm font-medium text-gray-900">Current Location</p>
                                        <p className="text-sm text-gray-600">
                                          {delivery.currentLocation}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        )}
                        </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="schedule">
            <Card>
              <CardHeader>
                <CardTitle>Schedule New Delivery</CardTitle>
                <CardDescription>Choose your preferred delivery date and time</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Available Time Slots
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {timeSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          slot.available
                            ? 'border-gray-200 hover:border-primary hover:bg-primary/5'
                            : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50'
                        } ${
                          selectedTimeSlot === slot.id
                            ? 'border-primary bg-primary/10'
                            : ''
                        }`}
                        onClick={() => slot.available && setSelectedTimeSlot(slot.id)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{slot.time}</span>
                          {slot.available ? (
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          ) : (
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button 
                    className="flex-1"
                    disabled={!selectedTimeSlot}
                  >
                    Schedule Delivery
                  </Button>
                  <Button variant="outline">
                    View Calendar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}