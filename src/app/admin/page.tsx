'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Users, ShoppingCart, Milk, TrendingUp, DollarSign, Package, AlertCircle, CheckCircle } from 'lucide-react'

interface DashboardStats {
  totalUsers: number
  totalOrders: number
  totalSubscriptions: number
  totalRevenue: number
  activeSubscriptions: number
  totalProducts: number
  pendingOrders: number
  lowStockProducts: number
}

interface RecentOrder {
  id: string
  orderNumber: string
  status: string
  totalAmount: number
  user: {
    name: string
    email: string
  }
  createdAt: string
}

interface RecentSubscription {
  id: string
  status: string
  frequency: string
  user: {
    name: string
    email: string
  }
  product: {
    name: string
  }
  createdAt: string
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalOrders: 0,
    totalSubscriptions: 0,
    totalRevenue: 0,
    activeSubscriptions: 0,
    totalProducts: 0,
    pendingOrders: 0,
    lowStockProducts: 0
  })
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [recentSubscriptions, setRecentSubscriptions] = useState<RecentSubscription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // In a real app, these would be separate API calls
      // For now, we'll simulate the data
      const mockStats: DashboardStats = {
        totalUsers: 1247,
        totalOrders: 3456,
        totalSubscriptions: 523,
        totalRevenue: 45678.90,
        activeSubscriptions: 487,
        totalProducts: 15,
        pendingOrders: 12,
        lowStockProducts: 3
      }

      const mockRecentOrders: RecentOrder[] = [
        {
          id: '1',
          orderNumber: 'ORD-001',
          status: 'PENDING',
          totalAmount: 25.97,
          user: { name: 'John Doe', email: 'john@example.com' },
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          orderNumber: 'ORD-002',
          status: 'DELIVERED',
          totalAmount: 15.98,
          user: { name: 'Jane Smith', email: 'jane@example.com' },
          createdAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: '3',
          orderNumber: 'ORD-003',
          status: 'OUT_FOR_DELIVERY',
          totalAmount: 32.96,
          user: { name: 'Bob Johnson', email: 'bob@example.com' },
          createdAt: new Date(Date.now() - 7200000).toISOString()
        }
      ]

      const mockRecentSubscriptions: RecentSubscription[] = [
        {
          id: '1',
          status: 'ACTIVE',
          frequency: 'WEEKLY',
          user: { name: 'Alice Brown', email: 'alice@example.com' },
          product: { name: 'Fresh Whole Milk' },
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          status: 'ACTIVE',
          frequency: 'DAILY',
          user: { name: 'Charlie Wilson', email: 'charlie@example.com' },
          product: { name: 'Organic 2% Milk' },
          createdAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: '3',
          status: 'PAUSED',
          frequency: 'MONTHLY',
          user: { name: 'Diana Miller', email: 'diana@example.com' },
          product: { name: 'Lactose-Free Milk' },
          createdAt: new Date(Date.now() - 172800000).toISOString()
        }
      ]

      setStats(mockStats)
      setRecentOrders(mockRecentOrders)
      setRecentSubscriptions(mockRecentSubscriptions)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
      case 'DELIVERED':
        return 'bg-green-100 text-green-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'OUT_FOR_DELIVERY':
        return 'bg-blue-100 text-blue-800'
      case 'PAUSED':
        return 'bg-orange-100 text-orange-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-lg h-32"></div>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage your milk subscription business</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">+12% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">+8% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <Milk className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
              <p className="text-xs text-muted-foreground">+15% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">+23% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProducts}</div>
              <p className="text-xs text-muted-foreground">2 new this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingOrders}</div>
              <p className="text-xs text-muted-foreground">Requires attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.lowStockProducts}</div>
              <p className="text-xs text-muted-foreground">Restock needed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">18.2%</div>
              <p className="text-xs text-muted-foreground">Monthly growth</p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Views */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList>
            <TabsTrigger value="orders">Recent Orders</TabsTrigger>
            <TabsTrigger value="subscriptions">Recent Subscriptions</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>Latest customer orders and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium">{order.orderNumber}</p>
                          <p className="text-sm text-gray-600">{order.user.name} • {order.user.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusColor(order.status)}>
                          {order.status.replace('_', ' ')}
                        </Badge>
                        <p className="text-sm font-medium mt-1">${order.totalAmount}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscriptions">
            <Card>
              <CardHeader>
                <CardTitle>Recent Subscriptions</CardTitle>
                <CardDescription>Latest customer subscriptions and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentSubscriptions.map((subscription) => (
                    <div key={subscription.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium">{subscription.product.name}</p>
                          <p className="text-sm text-gray-600">{subscription.user.name} • {subscription.user.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusColor(subscription.status)}>
                          {subscription.status}
                        </Badge>
                        <p className="text-sm font-medium mt-1">{subscription.frequency}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(subscription.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Overview</CardTitle>
                  <CardDescription>Monthly revenue breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Subscriptions</span>
                      <span className="font-medium">$32,456</span>
                    </div>
                    <div className="flex justify-between">
                      <span>One-time Orders</span>
                      <span className="font-medium">$13,222</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total</span>
                      <span className="font-bold text-lg">$45,678</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Products</CardTitle>
                  <CardDescription>Best selling products this month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Fresh Whole Milk</span>
                      <span className="font-medium">234 units</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Organic 2% Milk</span>
                      <span className="font-medium">189 units</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Lactose-Free Milk</span>
                      <span className="font-medium">156 units</span>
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