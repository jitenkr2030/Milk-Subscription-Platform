'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Package, 
  Calendar, 
  Clock, 
  Truck, 
  RefreshCw, 
  X, 
  CheckCircle, 
  AlertCircle,
  ShoppingCart,
  Filter,
  Search,
  MapPin,
  DollarSign
} from 'lucide-react'

interface Order {
  id: string
  orderNumber: string
  type: string
  status: string
  subtotal: number
  tax: number
  deliveryFee: number
  totalAmount: number
  deliveryAddress: string
  deliveryDate: string
  deliveryTimeSlot: string
  specialInstructions?: string
  estimatedDelivery?: string
  actualDelivery?: string
  trackingNumber?: string
  createdAt: string
  items: Array<{
    id: string
    productId: string
    quantity: number
    unitPrice: number
    totalPrice: number
    product: {
      id: string
      name: string
      image: string
      category: {
        name: string
      }
    }
  }>
  payments?: Array<{
    amount: number
    method: string
    status: string
    createdAt: string
  }>
  reviews?: Array<{
    rating: number
    comment: string
    createdAt: string
  }>
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('history')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchOrders()
  }, [searchQuery, statusFilter, typeFilter, page])

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token')
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(searchQuery && { search: searchQuery }),
        ...(statusFilter && { status: statusFilter }),
        ...(typeFilter && { type: typeFilter })
      })

      const response = await fetch(`/api/orders?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setOrders(data.orders)
        setTotalPages(data.pagination.pages)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReorder = async (orderId: string) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          originalOrderId: orderId
        })
      })

      if (response.ok) {
        const data = await response.json()
        alert('Reorder created successfully!')
        fetchOrders()
      } else {
        const error = await response.json()
        alert(error.error || 'Reorder failed')
      }
    } catch (error) {
      console.error('Reorder error:', error)
      alert('Reorder failed')
    }
  }

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order?')) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/orders?id=${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          action: 'CANCEL'
        })
      })

      if (response.ok) {
        alert('Order cancelled successfully')
        fetchOrders()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to cancel order')
      }
    } catch (error) {
      console.error('Cancel order error:', error)
      alert('Failed to cancel order')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800'
      case 'PREPARING':
        return 'bg-purple-100 text-purple-800'
      case 'READY_FOR_PICKUP':
        return 'bg-indigo-100 text-indigo-800'
      case 'OUT_FOR_DELIVERY':
        return 'bg-orange-100 text-orange-800'
      case 'DELIVERED':
        return 'bg-green-100 text-green-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      case 'REFUNDED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="h-4 w-4" />
      case 'CONFIRMED':
        return <CheckCircle className="h-4 w-4" />
      case 'PREPARING':
        return <Package className="h-4 w-4" />
      case 'READY_FOR_PICKUP':
        return <Package className="h-4 w-4" />
      case 'OUT_FOR_DELIVERY':
        return <Truck className="h-4 w-4" />
      case 'DELIVERED':
        return <CheckCircle className="h-4 w-4" />
      case 'CANCELLED':
        return <X className="h-4 w-4" />
      case 'REFUNDED':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order History</h1>
          <p className="text-gray-600">View your past orders and reorder favorites</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="history">Order History</TabsTrigger>
            <TabsTrigger value="reorder">Quick Reorder</TabsTrigger>
          </TabsList>

          <TabsContent value="history">
            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search orders..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Status</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                      <SelectItem value="PREPARING">Preparing</SelectItem>
                      <SelectItem value="OUT_FOR_DELIVERY">Out for Delivery</SelectItem>
                      <SelectItem value="DELIVERED">Delivered</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Types</SelectItem>
                      <SelectItem value="ONETIME">One-time Orders</SelectItem>
                      <SelectItem value="SUBSCRIPTION">Subscription Orders</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {orders.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <ShoppingCart className="h-16 w-16 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders found</h3>
                  <p className="text-gray-600">
                    {searchQuery || statusFilter || typeFilter 
                      ? 'Try adjusting your filters' 
                      : 'Your order history will appear here'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <Card key={order.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Order Info */}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {order.orderNumber}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {new Date(order.createdAt).toLocaleDateString()} • {order.type}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(order.status)}>
                                <div className="flex items-center gap-1">
                                  {getStatusIcon(order.status)}
                                  <span>{order.status.replace('_', ' ')}</span>
                                </div>
                              </Badge>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReorder(order.id)}
                                disabled={order.status === 'CANCELLED'}
                              >
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Reorder
                              </Button>
                            </div>
                          </div>

                          {/* Delivery Info */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Delivery Date</p>
                                <p className="text-sm text-gray-600">
                                  {new Date(order.deliveryDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-gray-400" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Time Slot</p>
                                <p className="text-sm text-gray-600">{order.deliveryTimeSlot}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">Delivery Address</p>
                              <p className="text-sm text-gray-600">
                                {parseAddress(order.deliveryAddress).addressLine}
                              </p>
                            </div>
                          </div>

                          {order.trackingNumber && (
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4 text-gray-400" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Tracking</p>
                                <p className="text-sm text-gray-600">{order.trackingNumber}</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Order Items */}
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-900 mb-2">Order Items</p>
                          <div className="space-y-2">
                            {order.items.map((item, index) => (
                              <div key={index} className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                  <Package className="h-6 w-6 text-gray-400" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium">{item.product.name}</p>
                                  <p className="text-sm text-gray-600">
                                    {item.quantity} × ${item.unitPrice} = ${item.totalPrice}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:w-80">
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-lg">Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Subtotal</span>
                                  <span className="text-sm">${order.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Tax</span>
                                  <span className="text-sm">${order.tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Delivery Fee</span>
                                  <span className="text-sm">${order.deliveryFee.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between pt-2 border-t">
                                  <span className="font-medium text-gray-900">Total</span>
                                  <span className="text-lg font-bold text-primary">
                                    ${order.totalAmount.toFixed(2)}
                                  </span>
                                </div>
                              </div>

                              {order.status === 'PENDING' && (
                                <div className="mt-4 pt-4 border-t">
                                  <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => handleCancelOrder(order.id)}
                                  >
                                    <X className="h-4 w-4 mr-2" />
                                    Cancel Order
                                  </Button>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="px-4 py-2 text-sm text-gray-600">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="reorder">
            <Card>
              <CardHeader>
                <CardTitle>Quick Reorder</CardTitle>
                <CardDescription>Reorder your frequently purchased items</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <RefreshCw className="h-16 w-16 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Quick Reorder</h3>
                  <p className="text-gray-600 mb-6">
                    Your most frequently ordered items will appear here for quick reordering
                  </p>
                  <Button>
                    Browse Products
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