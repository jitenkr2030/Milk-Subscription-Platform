'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { 
  MessageCircle, 
  Phone, 
  Mail, 
  HelpCircle, 
  Search,
  ChevronDown,
  ChevronRight,
  Package,
  Truck,
  CreditCard,
  Calendar,
  User,
  Star
} from 'lucide-react'

interface FAQ {
  id: string
  question: string
  answer: string
  category: string
  helpful: number
}

interface SupportTicket {
  id: string
  subject: string
  message: string
  category: string
  status: string
  createdAt: string
  responses: Array<{
    message: string
    createdAt: string
    isFromSupport: boolean
  }>
}

export default function SupportPage() {
  const [activeTab, setActiveTab] = useState('faqs')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [expandedFAQs, setExpandedFAQs] = useState<Set<string>>(new Set())
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    message: '',
    category: 'general'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const faqs: FAQ[] = [
    {
      id: '1',
      question: 'How do I start a milk subscription?',
      answer: 'Starting a milk subscription is easy! Simply browse our products, select your preferred milk and delivery schedule, and choose your subscription frequency (daily, weekly, or monthly). You can pause or cancel anytime.',
      category: 'subscriptions',
      helpful: 23
    },
    {
      id: '2',
      question: 'Can I change my delivery schedule?',
      answer: 'Yes! You can modify your delivery schedule anytime through your account settings. Choose from available time slots and delivery days that work best for your schedule.',
      category: 'delivery',
      helpful: 18
    },
    {
      id: '3',
      question: 'What payment methods do you accept?',
      answer: 'We accept various payment methods including credit/debit cards, UPI, net banking, digital wallets, and cash on delivery. All transactions are secure and encrypted.',
      category: 'payment',
      helpful: 31
    },
    {
      id: '4',
      question: 'How do I pause my subscription?',
      answer: 'You can pause your subscription anytime from your account dashboard. While paused, you won\'t be charged, and you can resume whenever you\'re ready.',
      category: 'subscriptions',
      helpful: 15
    },
    {
      id: '5',
      question: 'Is the milk really fresh?',
      answer: 'Absolutely! We source our milk directly from local farms and deliver it within hours of milking. Our milk is always fresh and never frozen.',
      category: 'products',
      helpful: 42
    },
    {
      id: '6',
      question: 'What if I\'m not home during delivery?',
      answer: 'If you\'re not home, our delivery personnel will leave your milk in a insulated container at your doorstep. You\'ll receive a notification with delivery details.',
      category: 'delivery',
      helpful: 12
    },
    {
      id: '7',
      question: 'How do I cancel my subscription?',
      answer: 'You can cancel your subscription anytime from your account settings. There are no cancellation fees, and you can restart anytime.',
      category: 'subscriptions',
      helpful: 8
    },
    {
      id: '8',
      question: 'Do you offer organic milk options?',
      answer: 'Yes! We offer a variety of organic milk options including whole, 2%, and skim milk from certified organic farms.',
      category: 'products',
      helpful: 27
    }
  ]

  const categories = ['all', 'subscriptions', 'delivery', 'payment', 'products', 'account']

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const toggleFAQ = (faqId: string) => {
    setExpandedFAQs(prev => {
      const newSet = new Set(prev)
      if (newSet.has(faqId)) {
        newSet.delete(faqId)
      } else {
        newSet.add(faqId)
      }
      return newSet
    })
  }

  const markFAQHelpful = async (faqId: string, helpful: boolean) => {
    try {
      const response = await fetch('/api/faqs/helpful', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ faqId, helpful })
      })

      if (response.ok) {
        // Update local state to reflect the change
        console.log('FAQ feedback submitted')
      }
    } catch (error) {
      console.error('Error submitting FAQ feedback:', error)
    }
  }

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(ticketForm)
      })

      if (response.ok) {
        alert('Support ticket created successfully!')
        setTicketForm({
          subject: '',
          message: '',
          category: 'general'
        })
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to create support ticket')
      }
    } catch (error) {
      console.error('Error submitting ticket:', error)
      alert('Failed to create support ticket')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'subscriptions':
        return <Calendar className="h-4 w-4" />
      case 'delivery':
        return <Truck className="h-4 w-4" />
      case 'payment':
        return <CreditCard className="h-4 w-4" />
      case 'products':
        return <Package className="h-4 w-4" />
      case 'account':
        return <User className="h-4 w-4" />
      default:
        return <HelpCircle className="h-4 w-4" />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Support</h1>
          <p className="text-gray-600">We're here to help you with any questions or issues</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="faqs">Frequently Asked Questions</TabsTrigger>
            <TabsTrigger value="contact">Contact Support</TabsTrigger>
          </TabsList>

          <TabsContent value="faqs">
            {/* Search and Filter */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search FAQs..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* FAQs List */}
            <div className="space-y-4">
              {filteredFAQs.map((faq) => (
                <Card key={faq.id} className="overflow-hidden">
                  <CardContent className="p-6">
                    <div 
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => toggleFAQ(faq.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {getCategoryIcon(faq.category)}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{faq.question}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {faq.category}
                            </Badge>
                            <span className="text-sm text-gray-500">
                              {faq.helpful} people found this helpful
                            </span>
                          </div>
                        </div>
                      </div>
                      <ChevronDown 
                        className={`h-4 w-4 text-gray-400 transition-transform ${
                          expandedFAQs.has(faq.id) ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                    
                    {expandedFAQs.has(faq.id) && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-gray-600 mb-4">{faq.answer}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Was this helpful?</span>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markFAQHelpful(faq.id, true)}
                            >
                              <Star className="h-4 w-4 mr-1" />
                              Yes
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markFAQHelpful(faq.id, false)}
                            >
                              No
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="contact">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Contact Methods */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Contact Methods</CardTitle>
                    <CardDescription>Choose how you'd like to reach us</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <Phone className="h-5 w-5 text-primary" />
                      <div>
                        <h4 className="font-medium">Phone Support</h4>
                        <p className="text-sm text-gray-600">1-800-MILK-HELP</p>
                        <p className="text-xs text-gray-500">Mon-Fri, 9AM-6PM EST</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <Mail className="h-5 w-5 text-primary" />
                      <div>
                        <h4 className="font-medium">Email Support</h4>
                        <p className="text-sm text-gray-600">support@doodho.com</p>
                        <p className="text-xs text-gray-500">24-48 hour response time</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <MessageCircle className="h-5 w-5 text-primary" />
                      <div>
                        <h4 className="font-medium">Live Chat</h4>
                        <p className="text-sm text-gray-600">Available 24/7</p>
                        <p className="text-xs text-green-600">● Online now</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Quick Links</CardTitle>
                    <CardDescription>Common requests and resources</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <a href="/orders" className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                      <span className="text-sm font-medium">Track Order</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </a>
                    <a href="/subscriptions" className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                      <span className="text-sm font-medium">Manage Subscription</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </a>
                    <a href="/deliveries" className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                      <span className="text-sm font-medium">Delivery Schedule</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </a>
                    <a href="/payments" className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                      <span className="text-sm font-medium">Payment History</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </a>
                  </CardContent>
                </Card>
              </div>

              {/* Submit Ticket */}
              <Card>
                <CardHeader>
                  <CardTitle>Submit Support Ticket</CardTitle>
                  <CardDescription>Can't find what you're looking for? Send us a message.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={submitTicket} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <select
                        value={ticketForm.category}
                        onChange={(e) => setTicketForm(prev => ({
                          ...prev,
                          category: e.target.value
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      >
                        <option value="general">General Inquiry</option>
                        <option value="technical">Technical Issue</option>
                        <option value="billing">Billing Question</option>
                        <option value="delivery">Delivery Issue</option>
                        <option value="product">Product Question</option>
                        <option value="account">Account Issue</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Subject
                      </label>
                      <Input
                        value={ticketForm.subject}
                        onChange={(e) => setTicketForm(prev => ({
                          ...prev,
                          subject: e.target.value
                        }))}
                        placeholder="Brief description of your issue"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message
                      </label>
                      <textarea
                        value={ticketForm.message}
                        onChange={(e) => setTicketForm(prev => ({
                          ...prev,
                          message: e.target.value
                        }))}
                        placeholder="Detailed description of your issue or question"
                        rows={6}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}