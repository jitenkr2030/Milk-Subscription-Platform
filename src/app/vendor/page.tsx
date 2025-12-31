'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Star,
  Calendar,
  BarChart3,
  AlertCircle,
  CheckCircle,
  Clock,
  Truck
} from 'lucide-react'

interface VendorProduct {
  id: string
  name: string
  description: string
  price: number
  category: string
  subcategory: string
  image: string
  images: string[]
  tags: string[]
  inStock: boolean
  inventory: number
  lowStockThreshold: number
  rating: number
  reviewCount: number
  salesCount: number
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK'
  createdAt: string
  updatedAt: string
}

interface VendorOrder {
  id: string
  orderNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
  deliveryAddress: string
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY_FOR_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  totalAmount: number
  paymentMethod: string
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'
  items: Array<{
    id: string
    product: {
      id: string
      name: string
      image: string
    }
    quantity: number
    price: number
    total: number
  }>
  deliveryDate: string
  deliveryTimeSlot: string
  notes?: string
  createdAt: string
  updatedAt: string
}

interface VendorStats {
  totalProducts: number
  activeProducts: number
  totalOrders: number
  pendingOrders: number
  totalRevenue: number
  todayRevenue: number
  averageRating: number
  topProduct: {
    name: string
    sales: number
  }
}

export default function VendorPortal() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [products, setProducts] = useState<VendorProduct[]>([])
  const [orders, setOrders] = useState<VendorOrder[]>([])
  const [vendorStats, setVendorStats] = useState<VendorStats | null>(null)
  const [loading, setLoading] = useState(true)

  // Mock data
  const mockProducts: VendorProduct[] = [
    {
      id: '1',
      name: 'Fresh Cow Milk',
      description: 'Pure and fresh cow milk from local farms',
      price: 60,
      category: 'Dairy',
      subcategory: 'Milk',
      image: '/products/cow-milk.jpg',
      images: ['/products/cow-milk-1.jpg', '/products/cow-milk-2.jpg'],
      tags: ['fresh', 'organic', 'farm-fresh'],
      inStock: true,
      inventory: 150,
      lowStockThreshold: 50,
      rating: 4.5,
      reviewCount: 128,
      salesCount: 2450,
      status: 'ACTIVE',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      name: 'Fresh Curd',
      description: 'Creamy and delicious homemade curd',
      price: 40,
      category: 'Dairy',
      subcategory: 'Curd',
      image: '/products/curd.jpg',
      images: ['/products/curd-1.jpg'],
      tags: ['fresh', 'creamy', 'homemade'],
      inStock: true,
      inventory: 25,
      lowStockThreshold: 30,
      rating: 4.3,
      reviewCount: 89,
      salesCount: 1567,
      status: 'ACTIVE',
      createdAt: '2024-01-02T00:00:00Z',
      updatedAt: '2024-01-14T15:45:00Z'
    },
    {
      id: '3',
      name: 'Fresh Paneer',
      description: 'Soft and fresh paneer perfect for cooking',
      price: 120,
      category: 'Dairy',
      subcategory: 'Paneer',
      image: '/products/paneer.jpg',
      images: ['/products/paneer-1.jpg', '/products/paneer-2.jpg'],
      tags: ['fresh', 'soft', 'cooking'],
      inStock: false,
      inventory: 0,
      lowStockThreshold: 20,
      rating: 4.7,
      reviewCount: 156,
      salesCount: 1890,
      status: 'OUT_OF_STOCK',
      createdAt: '2024-01-03T00:00:00Z',
      updatedAt: '2024-01-13T09:20:00Z'
    }
  ]

  const mockOrders: VendorOrder[] = [
    {
      id: '1',
      orderNumber: 'ORD-2024-001',
      customerName: 'Priya Sharma',
      customerEmail: 'priya.sharma@example.com',
      customerPhone: '+91 9876543210',
      deliveryAddress: '123 Main St, Apt 4B, Mumbai, Maharashtra 400001',
      status: 'PENDING',
      priority: 'HIGH',
      totalAmount: 160,
      paymentMethod: 'CREDIT_CARD',
      paymentStatus: 'PAID',
      items: [
        {
          id: '1',
          product: {
            id: '1',
            name: 'Fresh Cow Milk',
            image: '/products/cow-milk.jpg'
          },
          quantity: 2,
          price: 60,
          total: 120
        },
        {
          id: '2',
          product: {
            id: '2',
            name: 'Fresh Curd',
            image: '/products/curd.jpg'
          },
          quantity: 1,
          price: 40,
          total: 40
        }
      ],
      deliveryDate: '2024-01-15',
      deliveryTimeSlot: '6:00 PM - 8:00 PM',
      notes: 'Please call before delivery',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      orderNumber: 'ORD-2024-002',
      customerName: 'Rahul Kumar',
      customerEmail: 'rahul.kumar@example.com',
      customerPhone: '+91 9876543211',
      deliveryAddress: '456 Park Ave, Mumbai, Maharashtra 400002',
      status: 'CONFIRMED',
      priority: 'MEDIUM',
      totalAmount: 120,
      paymentMethod: 'UPI',
      paymentStatus: 'PAID',
      items: [
        {
          id: '3',
          product: {
            id: '3',
            name: 'Fresh Paneer',
            image: '/products/paneer.jpg'
          },
          quantity: 1,
          price: 120,
          total: 120
        }
      ],
      deliveryDate: '2024-01-15',
      deliveryTimeSlot: '5:00 PM - 7:00 PM',
      createdAt: '2024-01-15T09:00:00Z',
      updatedAt: '2024-01-15T11:30:00Z'
    }
  ]

  const mockVendorStats: VendorStats = {
    totalProducts: 15,
    activeProducts: 12,
    totalOrders: 342,
    pendingOrders: 8,
    totalRevenue: 125000,
    todayRevenue: 2850,
    averageRating: 4.4,
    topProduct: {
      name: 'Fresh Cow Milk',
      sales: 2450
    }
  }

  useEffect(() => {
    setTimeout(() => {
      setProducts(mockProducts)
      setOrders(mockOrders)
      setVendorStats(mockVendorStats)
      setLoading(false)
    }, 1000)
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>
      case 'INACTIVE':
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
      case 'OUT_OF_STOCK':
        return <Badge className="bg-red-100 text-red-800">Out of Stock</Badge>
      case 'PENDING':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case 'CONFIRMED':
        return <Badge className="bg-blue-100 text-blue-800">Confirmed</Badge>
      case 'PREPARING':
        return <Badge className="bg-purple-100 text-purple-800">Preparing</Badge>
      case 'READY_FOR_PICKUP':
        return <Badge className="bg-indigo-100 text-indigo-800">Ready for Pickup</Badge>
      case 'OUT_FOR_DELIVERY':
        return <Badge className="bg-orange-100 text-orange-800">Out for Delivery</Badge>
      case 'DELIVERED':
        return <Badge className="bg-green-100 text-green-800">Delivered</Badge>
      case 'CANCELLED':
        return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID':
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>
      case 'PENDING':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case 'FAILED':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>
      case 'REFUNDED':
        return <Badge className="bg-purple-100 text-purple-800">Refunded</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || product.category === selectedCategory
    const matchesStatus = !selectedStatus || product.status === selectedStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = !selectedStatus || order.status === selectedStatus
    return matchesSearch && matchesStatus
  })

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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Vendor Portal</h1>
            <p className="text-gray-600">Manage your products and orders</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        {vendorStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Products</p>
                    <p className="text-2xl font-bold text-gray-900">{vendorStats.totalProducts}</p>
                    <p className="text-sm text-green-600">{vendorStats.activeProducts} active</p>
                  </div>
                  <Package className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Orders</p>
                    <p className="text-2xl font-bold text-gray-900">{vendorStats.totalOrders}</p>
                    <p className="text-sm text-yellow-600">{vendorStats.pendingOrders} pending</p>
                  </div>
                  <ShoppingBag className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">₹{vendorStats.totalRevenue.toLocaleString()}</p>
                    <p className="text-sm text-green-600">₹{vendorStats.todayRevenue} today</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Rating</p>
                    <p className="text-2xl font-bold text-gray-900">{vendorStats.averageRating}</p>
                    <p className="text-sm text-gray-600">Top: {vendorStats.topProduct.name}</p>
                  </div>
                  <Star className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Orders */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{order.orderNumber}</p>
                          <p className="text-sm text-gray-600">{order.customerName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">₹{order.totalAmount}</p>
                          {getStatusBadge(order.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Top Products */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {products.slice(0, 3).map((product) => (
                      <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-600">{product.salesCount} sold</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">₹{product.price}</p>
                          {getStatusBadge(product.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="products">
            <div className="space-y-6">
              {/* Search and Filters */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="">All Categories</option>
                        <option value="Dairy">Dairy</option>
                        <option value="Bakery">Bakery</option>
                        <option value="Groceries">Groceries</option>
                      </select>
                      <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="OUT_OF_STOCK">Out of Stock</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Products Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <Card key={product.id} className="overflow-hidden">
                    <div className="aspect-square bg-gray-100">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{product.name}</h3>
                        {getStatusBadge(product.status)}
                      </div>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-lg font-bold text-gray-900">₹{product.price}</p>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-400" />
                          <span className="text-sm text-gray-600">{product.rating}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                        <span>Stock: {product.inventory}</span>
                        <span>Sold: {product.salesCount}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="flex-1">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1">
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <div className="space-y-6">
              {/* Search and Filters */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search orders..."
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
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="PREPARING">Preparing</option>
                        <option value="READY_FOR_PICKUP">Ready for Pickup</option>
                        <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Orders List */}
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <Card key={order.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-gray-900">{order.orderNumber}</h3>
                          <p className="text-sm text-gray-600">{order.customerName}</p>
                          <p className="text-sm text-gray-600">{order.customerEmail}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">₹{order.totalAmount}</p>
                          {getStatusBadge(order.status)}
                          {getPaymentStatusBadge(order.paymentStatus)}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Delivery Address</p>
                          <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Delivery Time</p>
                          <p className="text-sm text-gray-600">
                            {order.deliveryDate} • {order.deliveryTimeSlot}
                          </p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Order Items</p>
                        <div className="space-y-2">
                          {order.items.map((item, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gray-200 rounded">
                                  <img
                                    src={item.product.image}
                                    alt={item.product.name}
                                    className="w-full h-full object-cover rounded"
                                  />
                                </div>
                                <span className="text-sm font-medium">{item.product.name}</span>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                                <p className="text-sm font-medium">₹{item.total}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {order.notes && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-1">Order Notes</p>
                          <p className="text-sm text-gray-600">{order.notes}</p>
                        </div>
                      )}

                      <div className="flex gap-2">
                        {order.status === 'PENDING' && (
                          <Button size="sm">Confirm Order</Button>
                        )}
                        {order.status === 'CONFIRMED' && (
                          <Button size="sm">Start Preparing</Button>
                        )}
                        {order.status === 'PREPARING' && (
                          <Button size="sm">Mark Ready</Button>
                        )}
                        <Button size="sm" variant="outline">View Details</Button>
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