'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CreditCard, Smartphone, Wallet, DollarSign, RefreshCw, AlertCircle, CheckCircle, Clock } from 'lucide-react'

interface Payment {
  id: string
  amount: number
  method: string
  status: string
  transactionId: string
  orderId?: string
  subscriptionId?: string
  gatewayResponse?: any
  refundedAmount?: number
  refundReason?: string
  createdAt: string
  order?: {
    orderNumber: string
    status: string
  }
  subscription?: {
    product: {
      name: string
    }
  }
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('history')
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    method: 'CREDIT_CARD',
    savePaymentMethod: false,
    paymentDetails: {
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
      upiId: '',
      bankName: '',
      walletType: ''
    }
  })

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/payments', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setPayments(data.payments)
      }
    } catch (error) {
      console.error('Error fetching payments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: parseFloat(paymentForm.amount),
          method: paymentForm.method,
          savePaymentMethod: paymentForm.savePaymentMethod,
          paymentDetails: paymentForm.paymentDetails
        })
      })

      if (response.ok) {
        const data = await response.json()
        alert('Payment processed successfully!')
        setPaymentForm({
          amount: '',
          method: 'CREDIT_CARD',
          savePaymentMethod: false,
          paymentDetails: {
            cardNumber: '',
            cardExpiry: '',
            cardCvv: '',
            upiId: '',
            bankName: '',
            walletType: ''
          }
        })
        fetchPayments()
      } else {
        const error = await response.json()
        alert(error.error || 'Payment failed')
      }
    } catch (error) {
      console.error('Payment error:', error)
      alert('Payment failed')
    }
  }

  const handleRefund = async (paymentId: string, amount: number) => {
    const reason = prompt('Enter refund reason:')
    if (!reason) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/payments?id=${paymentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          action: amount < (payments.find(p => p.id === paymentId)?.amount || 0) ? 'PARTIAL_REFUND' : 'REFUND',
          refundAmount: amount,
          reason
        })
      })

      if (response.ok) {
        alert('Refund processed successfully')
        fetchPayments()
      } else {
        const error = await response.json()
        alert(error.error || 'Refund failed')
      }
    } catch (error) {
      console.error('Refund error:', error)
      alert('Refund failed')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800'
      case 'REFUNDED':
        return 'bg-gray-100 text-gray-800'
      case 'PARTIALLY_REFUNDED':
        return 'bg-orange-100 text-orange-800'
      case 'FAILED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4" />
      case 'PENDING':
      case 'PROCESSING':
        return <Clock className="h-4 w-4" />
      case 'FAILED':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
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
      default:
        return <DollarSign className="h-4 w-4" />
    }
  }

  const getMethodText = (method: string) => {
    switch (method) {
      case 'CREDIT_CARD':
        return 'Credit Card'
      case 'DEBIT_CARD':
        return 'Debit Card'
      case 'UPI':
        return 'UPI'
      case 'NET_BANKING':
        return 'Net Banking'
      case 'WALLET':
        return 'Wallet'
      case 'CASH_ON_DELIVERY':
        return 'Cash on Delivery'
      default:
        return method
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Management</h1>
          <p className="text-gray-600">Manage your payments and payment methods</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="history">Payment History</TabsTrigger>
            <TabsTrigger value="new">New Payment</TabsTrigger>
          </TabsList>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>Your recent transactions and payment status</CardDescription>
              </CardHeader>
              <CardContent>
                {payments.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <CreditCard className="h-16 w-16 mx-auto" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No payments yet</h3>
                    <p className="text-gray-600">Your payment history will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {payments.map((payment) => (
                      <div key={payment.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-100 rounded-lg">
                              {getMethodIcon(payment.method)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {getMethodText(payment.method)}
                              </p>
                              <p className="text-sm text-gray-600">
                                {payment.order ? `Order: ${payment.order.orderNumber}` : 
                                 payment.subscription ? `Subscription: ${payment.subscription.product.name}` : 
                                 'Wallet Top-up'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(payment.status)}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(payment.status)}
                                <span>{payment.status.replace('_', ' ')}</span>
                              </div>
                            </Badge>
                            <p className="text-lg font-bold text-primary mt-1">
                              ${payment.amount.toFixed(2)}
                            </p>
                            {payment.refundedAmount && (
                              <p className="text-sm text-gray-500">
                                Refunded: ${payment.refundedAmount.toFixed(2)}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>Transaction ID: {payment.transactionId}</span>
                          <span>{new Date(payment.createdAt).toLocaleDateString()}</span>
                        </div>
                        {payment.status === 'COMPLETED' && !payment.refundedAmount && (
                          <div className="mt-3 flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRefund(payment.id, payment.amount)}
                            >
                              Full Refund
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRefund(payment.id, payment.amount * 0.5)}
                            >
                              Partial Refund
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="new">
            <Card>
              <CardHeader>
                <CardTitle>Make a Payment</CardTitle>
                <CardDescription>Add funds to your wallet or pay for orders</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePayment} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount ($)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm(prev => ({
                        ...prev,
                        amount: e.target.value
                      }))}
                      placeholder="Enter amount"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Method
                    </label>
                    <Select
                      value={paymentForm.method}
                      onValueChange={(value) => setPaymentForm(prev => ({
                        ...prev,
                        method: value
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                        <SelectItem value="DEBIT_CARD">Debit Card</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="NET_BANKING">Net Banking</SelectItem>
                        <SelectItem value="WALLET">Wallet</SelectItem>
                        <SelectItem value="CASH_ON_DELIVERY">Cash on Delivery</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Payment Method Details */}
                  {(paymentForm.method === 'CREDIT_CARD' || paymentForm.method === 'DEBIT_CARD') && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Card Number
                        </label>
                        <Input
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          value={paymentForm.paymentDetails.cardNumber}
                          onChange={(e) => setPaymentForm(prev => ({
                            ...prev,
                            paymentDetails: {
                              ...prev.paymentDetails,
                              cardNumber: e.target.value
                            }
                          }))}
                          maxLength={19}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Expiry Date
                          </label>
                          <Input
                            type="text"
                            placeholder="MM/YY"
                            value={paymentForm.paymentDetails.cardExpiry}
                            onChange={(e) => setPaymentForm(prev => ({
                              ...prev,
                              paymentDetails: {
                                ...prev.paymentDetails,
                                cardExpiry: e.target.value
                              }
                            }))}
                            maxLength={5}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            CVV
                          </label>
                          <Input
                            type="text"
                            placeholder="123"
                            value={paymentForm.paymentDetails.cardCvv}
                            onChange={(e) => setPaymentForm(prev => ({
                              ...prev,
                              paymentDetails: {
                                ...prev.paymentDetails,
                                cardCvv: e.target.value
                              }
                            }))}
                            maxLength={4}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentForm.method === 'UPI' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        UPI ID
                      </label>
                      <Input
                        type="text"
                        placeholder="yourname@upi"
                        value={paymentForm.paymentDetails.upiId}
                        onChange={(e) => setPaymentForm(prev => ({
                          ...prev,
                          paymentDetails: {
                            ...prev.paymentDetails,
                            upiId: e.target.value
                          }
                        }))}
                      />
                    </div>
                  )}

                  {paymentForm.method === 'NET_BANKING' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bank Name
                      </label>
                      <Select
                        value={paymentForm.paymentDetails.bankName}
                        onValueChange={(value) => setPaymentForm(prev => ({
                          ...prev,
                          paymentDetails: {
                            ...prev.paymentDetails,
                            bankName: value
                          }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your bank" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sbi">State Bank of India</SelectItem>
                          <SelectItem value="hdfc">HDFC Bank</SelectItem>
                          <SelectItem value="icici">ICICI Bank</SelectItem>
                          <SelectItem value="pnb">Punjab National Bank</SelectItem>
                          <SelectItem value="axis">Axis Bank</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {paymentForm.method === 'WALLET' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Wallet Type
                      </label>
                      <Select
                        value={paymentForm.paymentDetails.walletType}
                        onValueChange={(value) => setPaymentForm(prev => ({
                          ...prev,
                          paymentDetails: {
                            ...prev.paymentDetails,
                            walletType: value
                          }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select wallet" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="paytm">Paytm</SelectItem>
                          <SelectItem value="phonepe">PhonePe</SelectItem>
                          <SelectItem value="googlepay">Google Pay</SelectItem>
                          <SelectItem value="amazonpay">Amazon Pay</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="savePaymentMethod"
                      checked={paymentForm.savePaymentMethod}
                      onChange={(e) => setPaymentForm(prev => ({
                        ...prev,
                        savePaymentMethod: e.target.checked
                      }))}
                      className="mr-2"
                    />
                    <label htmlFor="savePaymentMethod" className="text-sm text-gray-700">
                      Save payment method for future use
                    </label>
                  </div>

                  <Button type="submit" className="w-full">
                    Process Payment
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}