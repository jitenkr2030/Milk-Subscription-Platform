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
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  Smartphone,
  Wallet,
  Building,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle
} from 'lucide-react'

interface Payment {
  id: string
  orderId: string
  orderNumber: string
  userId: string
  userName: string
  amount: number
  method: 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'WALLET' | 'CASH_ON_DELIVERY'
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'
  transactionId?: string
  gateway: string
  currency: string
  refundAmount?: number
  refundReason?: string
  createdAt: string
  updatedAt: string
  completedAt?: string
  order: {
    items: Array<{
      product: {
        name: string
      }
      quantity: number
      price: number
    }>
  }
}

interface RevenueStats {
  totalRevenue: number
  todayRevenue: number
  monthlyRevenue: number
  yearlyRevenue: number
  pendingAmount: number
  refundedAmount: number
  growthRate: number
  orderCount: number
  averageOrderValue: number
}

interface PaymentMethodStats {
  method: string
  count: number
  amount: number
  percentage: number
}

export default function AdminPaymentsPage() {
  const [activeTab, setActiveTab] = useState('payments')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [selectedMethod, setSelectedMethod] = useState('')
  const [dateRange, setDateRange] = useState('7d')
  const [payments, setPayments] = useState<Payment[]>([])
  const [revenueStats, setRevenueStats] = useState<RevenueStats | null>(null)
  const [paymentMethodStats, setPaymentMethodStats] = useState<PaymentMethodStats[]>([])
  const [loading, setLoading] = useState(true)

  // Mock data
  const mockPayments: Payment[] = [
    {
      id: '1',
      orderId: '1',
      orderNumber: 'ORD-2024-001',
      userId: '1',
      userName: 'Priya Sharma',
      amount: 160,
      method: 'CREDIT_CARD',
      status: 'COMPLETED',
      transactionId: 'TXN_123456789',
      gateway: 'Stripe',
      currency: 'INR',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:35:00Z',
      completedAt: '2024-01-15T10:35:00Z',
      order: {
        items: [
          {
            product: { name: 'Fresh Cow Milk' },
            quantity: 2,
            price: 60
          },
          {
            product: { name: 'Fresh Curd' },
            quantity: 1,
            price: 40
          }
        ]
      }
    },
    {
      id: '2',
      orderId: '2',
      orderNumber: 'ORD-2024-002',
      userId: '2',
      userName: 'Rahul Kumar',
      amount: 120,
      method: 'UPI',
      status: 'COMPLETED',
      transactionId: 'UPI_987654321',
      gateway: 'PhonePe',
      currency: 'INR',
      createdAt: '2024-01-15T09:15:00Z',
      updatedAt: '2024-01-15T09:16:00Z',
      completedAt: '2024-01-15T09:16:00Z',
      order: {
        items: [
          {
            product: { name: 'Fresh Paneer' },
            quantity: 1,
            price: 120
          }
        ]
      }
    },
    {
      id: '3',
      orderId: '3',
      orderNumber: 'ORD-2024-003',
      userId: '3',
      userName: 'Anjali Patel',
      amount: 80,
      method: 'CASH_ON_DELIVERY',
      status: 'PENDING',
      gateway: 'COD',
      currency: 'INR',
      createdAt: '2024-01-14T16:45:00Z',
      updatedAt: '2024-01-14T16:45:00Z',
      order: {
        items: [
          {
            product: { name: 'Butter' },
            quantity: 2,
            price: 40
          }
        ]
      }
    },
    {
      id: '4',
      orderId: '4',
      orderNumber: 'ORD-2024-004',
      userId: '4',
      userName: 'Amit Singh',
      amount: 200,
      method: 'NET_BANKING',
      status: 'FAILED',
      transactionId: 'NB_456789123',
      gateway: 'HDFC',
      currency: 'INR',
      createdAt: '2024-01-14T14:20:00Z',
      updatedAt: '2024-01-14T14:25:00Z',
      order: {
        items: [
          {
            product: { name: 'Ghee' },
            quantity: 1,
            price: 200
          }
        ]
      }
    },
    {
      id: '5',
      orderId: '5',
      orderNumber: 'ORD-2024-005',
      userId: '5',
      userName: 'Sneha Reddy',
      amount: 150,
      method: 'WALLET',
      status: 'REFUNDED',
      transactionId: 'WAL_789123456',
      gateway: 'Paytm',
      currency: 'INR',
      refundAmount: 150,
      refundReason: 'Customer requested cancellation',
      createdAt: '2024-01-13T11:30:00Z',
      updatedAt: '2024-01-13T15:45:00Z',
      completedAt: '2024-01-13T11:32:00Z',
      order: {
        items: [
          {
            product: { name: 'Fresh Milk Pack' },
            quantity: 3,
            price: 50
          }
        ]
      }
    }
  ]

  const mockRevenueStats: RevenueStats = {
    totalRevenue: 245670,
    todayRevenue: 2840,
    monthlyRevenue: 89450,
    yearlyRevenue: 245670,
    pendingAmount: 3420,
    refundedAmount: 8750,
    growthRate: 12.5,
    orderCount: 1247,
    averageOrderValue: 197
  }

  const mockPaymentMethodStats: PaymentMethodStats[] = [
    { method: 'UPI', count: 450, amount: 89500, percentage: 36.4 },
    { method: 'CREDIT_CARD', count: 320, amount: 68200, percentage: 27.7 },
    { method: 'CASH_ON_DELIVERY', count: 280, amount: 52340, percentage: 21.3 },
    { method: 'NET_BANKING', count: 120, amount: 25630, percentage: 10.4 },
    { method: 'WALLET', count: 77, amount: 10000, percentage: 4.2 }
  ]

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setPayments(mockPayments)
      setRevenueStats(mockRevenueStats)
      setPaymentMethodStats(mockPaymentMethodStats)
      setLoading(false)
    }, 1000)
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case 'PROCESSING':
        return <Badge className="bg-blue-100 text-blue-800">Processing</Badge>
      case 'COMPLETED':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>
      case 'FAILED':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>
      case 'REFUNDED':
        return <Badge className="bg-purple-100 text-purple-800">Refunded</Badge>
      case 'PARTIALLY_REFUNDED':
        return <Badge className="bg-orange-100 text-orange-800">Partially Refunded</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'CREDIT_CARD':
      case 'DEBIT_CARD':
        return <CreditCard className="h-4 w-4" />
      case 'UPI':
        return <Smartphone className="h-4 w-4" />
      case 'WALLET':
        return <Wallet className="h-4 w-4" />
      case 'NET_BANKING':
        return <Building className="h-4 w-4" />
      case 'CASH_ON_DELIVERY':
        return <DollarSign className="h-4 w-4" />
      default:
        return <CreditCard className="h-4 w-4" />
    }
  }

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.transactionId?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = !selectedStatus || payment.status === selectedStatus
    const matchesMethod = !selectedMethod || payment.method === selectedMethod
    return matchesSearch && matchesStatus && matchesMethod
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Management</h1>
            <p className="text-gray-600">Manage payments and track revenue</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button>
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </div>
        </div>

        {/* Revenue Stats */}
        {revenueStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">₹{revenueStats.totalRevenue.toLocaleString()}</p>
                    <div className="flex items-center mt-1">
                      {revenueStats.growthRate > 0 ? (
                        <ArrowUpRight className="h-4 w-4 text-green-600 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 text-red-600 mr-1" />
                      )}
                      <span className={`text-sm ${revenueStats.growthRate > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {Math.abs(revenueStats.growthRate)}%
                      </span>
                    </div>
                  </div>
                  <DollarSign className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Today's Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">₹{revenueStats.todayRevenue.toLocaleString()}</p>
                    <p className="text-sm text-gray-500 mt-1">{revenueStats.orderCount} orders</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Amount</p>
                    <p className="text-2xl font-bold text-gray-900">₹{revenueStats.pendingAmount.toLocaleString()}</p>
                    <p className="text-sm text-gray-500 mt-1">Awaiting payment</p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Refunded</p>
                    <p className="text-2xl font-bold text-gray-900">₹{revenueStats.refundedAmount.toLocaleString()}</p>
                    <p className="text-sm text-gray-500 mt-1">Total refunds</p>
                  </div>
                  <TrendingDown className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="refunds">Refunds</TabsTrigger>
          </TabsList>

          <TabsContent value="payments">
            <div className="space-y-6">
              {/* Search and Filters */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search by order number, customer, or transaction ID..."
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
                        <option value="PROCESSING">Processing</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="FAILED">Failed</option>
                        <option value="REFUNDED">Refunded</option>
                      </select>
                      <select
                        value={selectedMethod}
                        onChange={(e) => setSelectedMethod(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="">All Methods</option>
                        <option value="CREDIT_CARD">Credit Card</option>
                        <option value="DEBIT_CARD">Debit Card</option>
                        <option value="UPI">UPI</option>
                        <option value="NET_BANKING">Net Banking</option>
                        <option value="WALLET">Wallet</option>
                        <option value="CASH_ON_DELIVERY">Cash on Delivery</option>
                      </select>
                      <select
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="7d">Last 7 days</option>
                        <option value="30d">Last 30 days</option>
                        <option value="90d">Last 90 days</option>
                        <option value="1y">Last year</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payments Table */}
              <Card>
                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4">Payment Details</th>
                          <th className="text-left py-3 px-4">Customer</th>
                          <th className="text-left py-3 px-4">Method</th>
                          <th className="text-left py-3 px-4">Amount</th>
                          <th className="text-left py-3 px-4">Status</th>
                          <th className="text-left py-3 px-4">Date</th>
                          <th className="text-left py-3 px-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPayments.map((payment) => (
                          <tr key={payment.id} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-medium text-gray-900">{payment.orderNumber}</p>
                                <p className="text-sm text-gray-600">
                                  {payment.transactionId ? `ID: ${payment.transactionId}` : 'N/A'}
                                </p>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-medium text-gray-900">{payment.userName}</p>
                                <p className="text-sm text-gray-600">ID: {payment.userId}</p>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                {getMethodIcon(payment.method)}
                                <span className="capitalize">{payment.method.replace('_', ' ')}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-medium text-gray-900">₹{payment.amount}</p>
                                {payment.refundAmount && (
                                  <p className="text-sm text-red-600">Refunded: ₹{payment.refundAmount}</p>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4">{getStatusBadge(payment.status)}</td>
                            <td className="py-3 px-4">
                              <div>
                                <p className="text-sm text-gray-900">
                                  {new Date(payment.createdAt).toLocaleDateString()}
                                </p>
                                <p className="text-xs text-gray-600">
                                  {new Date(payment.createdAt).toLocaleTimeString()}
                                </p>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <Button size="sm" variant="outline">View</Button>
                                {payment.status === 'FAILED' && (
                                  <Button size="sm" variant="outline">Retry</Button>
                                )}
                                {payment.status === 'COMPLETED' && (
                                  <Button size="sm" variant="outline">Refund</Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Payment Methods Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Payment Methods Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {paymentMethodStats.map((method) => (
                      <div key={method.method} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getMethodIcon(method.method)}
                          <span className="capitalize">{method.method.replace('_', ' ')}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">₹{method.amount.toLocaleString()}</p>
                          <p className="text-sm text-gray-600">{method.count} orders ({method.percentage}%)</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Revenue Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Revenue Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Average Order Value</span>
                      <span className="font-medium">₹{revenueStats?.averageOrderValue}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Monthly Revenue</span>
                      <span className="font-medium">₹{revenueStats?.monthlyRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Yearly Revenue</span>
                      <span className="font-medium">₹{revenueStats?.yearlyRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Growth Rate</span>
                      <span className="font-medium text-green-600">+{revenueStats?.growthRate}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="refunds">
            <Card>
              <CardContent className="text-center py-12">
                <AlertTriangle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Refund Management</h3>
                <p className="text-gray-600">Detailed refund analytics and processing coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}