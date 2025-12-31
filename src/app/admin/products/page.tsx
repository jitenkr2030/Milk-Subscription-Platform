'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Download,
  Upload
} from 'lucide-react'

interface Product {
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
  vendor?: {
    id: string
    name: string
  }
}

interface InventoryAlert {
  id: string
  productId: string
  productName: string
  currentStock: number
  threshold: number
  type: 'LOW_STOCK' | 'OUT_OF_STOCK'
  createdAt: string
}

export default function AdminProductsPage() {
  const [activeTab, setActiveTab] = useState('products')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [products, setProducts] = useState<Product[]>([])
  const [inventoryAlerts, setInventoryAlerts] = useState<InventoryAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddProduct, setShowAddProduct] = useState(false)

  // Mock data
  const mockProducts: Product[] = [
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
      updatedAt: '2024-01-15T10:30:00Z',
      vendor: {
        id: '1',
        name: 'Green Valley Farms'
      }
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
      updatedAt: '2024-01-14T15:45:00Z',
      vendor: {
        id: '1',
        name: 'Green Valley Farms'
      }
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
      updatedAt: '2024-01-13T09:20:00Z',
      vendor: {
        id: '2',
        name: 'Dairy Delights'
      }
    }
  ]

  const mockInventoryAlerts: InventoryAlert[] = [
    {
      id: '1',
      productId: '2',
      productName: 'Fresh Curd',
      currentStock: 25,
      threshold: 30,
      type: 'LOW_STOCK',
      createdAt: '2024-01-15T08:00:00Z'
    },
    {
      id: '2',
      productId: '3',
      productName: 'Fresh Paneer',
      currentStock: 0,
      threshold: 20,
      type: 'OUT_OF_STOCK',
      createdAt: '2024-01-13T09:20:00Z'
    }
  ]

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setProducts(mockProducts)
      setInventoryAlerts(mockInventoryAlerts)
      setLoading(false)
    }, 1000)
  }, [])

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || product.category === selectedCategory
    const matchesStatus = !selectedStatus || product.status === selectedStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'price-low':
        return a.price - b.price
      case 'price-high':
        return b.price - a.price
      case 'stock':
        return b.inventory - a.inventory
      case 'sales':
        return b.salesCount - a.salesCount
      case 'rating':
        return b.rating - a.rating
      default:
        return 0
    }
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>
      case 'INACTIVE':
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
      case 'OUT_OF_STOCK':
        return <Badge className="bg-red-100 text-red-800">Out of Stock</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getStockStatus = (inventory: number, threshold: number) => {
    if (inventory === 0) {
      return { color: 'text-red-600', icon: AlertTriangle, text: 'Out of Stock' }
    } else if (inventory <= threshold) {
      return { color: 'text-yellow-600', icon: AlertTriangle, text: 'Low Stock' }
    } else {
      return { color: 'text-green-600', icon: Package, text: 'In Stock' }
    }
  }

  const totalProducts = products.length
  const activeProducts = products.filter(p => p.status === 'ACTIVE').length
  const outOfStockProducts = products.filter(p => p.inventory === 0).length
  const lowStockProducts = products.filter(p => p.inventory > 0 && p.inventory <= p.lowStockThreshold).length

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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Product Management</h1>
            <p className="text-gray-600">Manage your product catalog and inventory</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button onClick={() => setShowAddProduct(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Products</p>
                  <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
                </div>
                <Package className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Products</p>
                  <p className="text-2xl font-bold text-gray-900">{activeProducts}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Out of Stock</p>
                  <p className="text-2xl font-bold text-gray-900">{outOfStockProducts}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Low Stock Alert</p>
                  <p className="text-2xl font-bold text-gray-900">{lowStockProducts}</p>
                </div>
                <TrendingDown className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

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
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="name">Sort by Name</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="stock">Stock Level</option>
                        <option value="sales">Sales Count</option>
                        <option value="rating">Rating</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Products Table */}
              <Card>
                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4">Product</th>
                          <th className="text-left py-3 px-4">Category</th>
                          <th className="text-left py-3 px-4">Price</th>
                          <th className="text-left py-3 px-4">Stock</th>
                          <th className="text-left py-3 px-4">Sales</th>
                          <th className="text-left py-3 px-4">Rating</th>
                          <th className="text-left py-3 px-4">Status</th>
                          <th className="text-left py-3 px-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedProducts.map((product) => {
                          const stockStatus = getStockStatus(product.inventory, product.lowStockThreshold)
                          const StockIcon = stockStatus.icon
                          
                          return (
                            <tr key={product.id} className="border-b hover:bg-gray-50">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex-shrink-0">
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="w-full h-full object-cover rounded-lg"
                                    />
                                  </div>
                                  <div>
                                    <h4 className="font-medium text-gray-900">{product.name}</h4>
                                    <p className="text-sm text-gray-600">{product.description}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <Badge variant="outline">{product.category}</Badge>
                              </td>
                              <td className="py-3 px-4">₹{product.price}</td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <StockIcon className={`h-4 w-4 ${stockStatus.color}`} />
                                  <span className={`font-medium ${stockStatus.color}`}>
                                    {product.inventory}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4">{product.salesCount}</td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-1">
                                  <span className="text-yellow-400">★</span>
                                  <span>{product.rating}</span>
                                  <span className="text-gray-500">({product.reviewCount})</span>
                                </div>
                              </td>
                              <td className="py-3 px-4">{getStatusBadge(product.status)}</td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <Button size="sm" variant="outline">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button size="sm" variant="outline">
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button size="sm" variant="outline">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inventory">
            <div className="space-y-6">
              {/* Inventory Alerts */}
              <Card>
                <CardHeader>
                  <CardTitle>Inventory Alerts</CardTitle>
                </CardHeader>
                <CardContent>
                  {inventoryAlerts.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Inventory Alerts</h3>
                      <p className="text-gray-600">All products have sufficient stock</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {inventoryAlerts.map((alert) => (
                        <div key={alert.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <AlertTriangle className={`h-5 w-5 ${
                              alert.type === 'OUT_OF_STOCK' ? 'text-red-600' : 'text-yellow-600'
                            }`} />
                            <div>
                              <h4 className="font-medium text-gray-900">{alert.productName}</h4>
                              <p className="text-sm text-gray-600">
                                Current stock: {alert.currentStock} (Threshold: {alert.threshold})
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={alert.type === 'OUT_OF_STOCK' ? 'destructive' : 'secondary'}>
                              {alert.type === 'OUT_OF_STOCK' ? 'Out of Stock' : 'Low Stock'}
                            </Badge>
                            <Button size="sm">Restock</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardContent className="text-center py-12">
                <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Product Analytics</h3>
                <p className="text-gray-600">Detailed analytics and insights coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}