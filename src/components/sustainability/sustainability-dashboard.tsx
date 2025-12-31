'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Leaf, 
  Recycle, 
  TreePine, 
  Droplets, 
  Sun,
  Wind,
  Award,
  TrendingUp,
  CheckCircle,
  Info
} from 'lucide-react'

interface SustainabilityMetric {
  id: string
  title: string
  value: number
  unit: string
  target: number
  icon: React.ReactNode
  color: string
  description: string
}

interface EcoAction {
  id: string
  title: string
  description: string
  impact: string
  points: number
  completed: boolean
  category: 'RECYCLING' | 'ENERGY' | 'WATER' | 'TRANSPORT' | 'WASTE_REDUCTION'
}

interface SustainabilityDashboardProps {
  userId?: string
}

export default function SustainabilityDashboard({ userId }: SustainabilityDashboardProps) {
  const [metrics, setMetrics] = useState<SustainabilityMetric[]>([])
  const [ecoActions, setEcoActions] = useState<EcoAction[]>([])
  const [totalPoints, setTotalPoints] = useState(0)
  const [loading, setLoading] = useState(true)

  // Mock sustainability data
  const mockMetrics: SustainabilityMetric[] = [
    {
      id: 'plastic_saved',
      title: 'Plastic Saved',
      value: 12.5,
      unit: 'kg',
      target: 20,
      icon: <Recycle className="h-6 w-6" />,
      color: 'text-blue-600',
      description: 'Plastic waste reduced through reusable packaging'
    },
    {
      id: 'carbon_offset',
      title: 'Carbon Offset',
      value: 45.2,
      unit: 'kg CO₂',
      target: 50,
      icon: <Leaf className="h-6 w-6" />,
      color: 'text-green-600',
      description: 'Carbon emissions offset through local sourcing'
    },
    {
      id: 'water_saved',
      title: 'Water Saved',
      value: 230,
      unit: 'liters',
      target: 300,
      icon: <Droplets className="h-6 w-6" />,
      color: 'text-cyan-600',
      description: 'Water conservation through efficient processes'
    },
    {
      id: 'trees_planted',
      title: 'Trees Planted',
      value: 8,
      unit: 'trees',
      target: 10,
      icon: <TreePine className="h-6 w-6" />,
      color: 'text-green-700',
      description: 'Trees planted through our green initiative'
    }
  ]

  const mockEcoActions: EcoAction[] = [
    {
      id: 'return_bottles',
      title: 'Return Milk Bottles',
      description: 'Return your glass milk bottles for reuse and earn points',
      impact: 'Prevents 50g of waste per bottle',
      points: 10,
      completed: false,
      category: 'RECYCLING'
    },
    {
      id: 'choose_reusable',
      title: 'Choose Reusable Packaging',
      description: 'Opt for reusable containers instead of single-use plastic',
      impact: 'Saves 100g of plastic per order',
      points: 15,
      completed: true,
      category: 'WASTE_REDUCTION'
    },
    {
      id: 'local_sourcing',
      title: 'Support Local Farms',
      description: 'Continue buying from local dairy farms',
      impact: 'Reduces transport emissions by 30%',
      points: 20,
      completed: true,
      category: 'TRANSPORT'
    },
    {
      id: 'energy_efficient',
      title: 'Energy Efficient Delivery',
      description: 'Choose consolidated delivery slots to reduce trips',
      impact: 'Saves 2kg CO₂ per consolidated delivery',
      points: 25,
      completed: false,
      category: 'ENERGY'
    }
  ]

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setMetrics(mockMetrics)
      setEcoActions(mockEcoActions)
      
      const completed = mockEcoActions.filter(action => action.completed)
      const points = completed.reduce((sum, action) => sum + action.points, 0)
      setTotalPoints(points)
      setLoading(false)
    }, 1000)
  }, [userId])

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'RECYCLING':
        return <Recycle className="h-5 w-5" />
      case 'ENERGY':
        return <Sun className="h-5 w-5" />
      case 'WATER':
        return <Droplets className="h-5 w-5" />
      case 'TRANSPORT':
        return <Wind className="h-5 w-5" />
      case 'WASTE_REDUCTION':
        return <Leaf className="h-5 w-5" />
      default:
        return <Leaf className="h-5 w-5" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'RECYCLING':
        return 'bg-blue-100 text-blue-800'
      case 'ENERGY':
        return 'bg-yellow-100 text-yellow-800'
      case 'WATER':
        return 'bg-cyan-100 text-cyan-800'
      case 'TRANSPORT':
        return 'bg-green-100 text-green-800'
      case 'WASTE_REDUCTION':
        return 'bg-emerald-100 text-emerald-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getProgressPercentage = (value: number, target: number) => {
    return Math.min((value / target) * 100, 100)
  }

  const getEcoLevel = (points: number) => {
    if (points >= 100) return { level: 'Eco Champion', color: 'bg-green-600' }
    if (points >= 70) return { level: 'Eco Warrior', color: 'bg-blue-600' }
    if (points >= 40) return { level: 'Eco Friendly', color: 'bg-green-500' }
    return { level: 'Eco Starter', color: 'bg-yellow-500' }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5" />
            Sustainability Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <span className="ml-3 text-gray-600">Loading sustainability data...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  const ecoLevel = getEcoLevel(totalPoints)

  return (
    <div className="space-y-6">
      {/* Eco Level Badge */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full ${ecoLevel.color} flex items-center justify-center`}>
                <Award className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{ecoLevel.level}</h3>
                <p className="text-sm text-gray-600">You've earned {totalPoints} eco points</p>
              </div>
            </div>
            <div className="text-right">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <p className="text-sm text-gray-600">Keep it up!</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sustainability Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => (
          <Card key={metric.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg ${metric.color} bg-opacity-10`}>
                  {metric.icon}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    {metric.value}
                    <span className="text-sm text-gray-600 ml-1">{metric.unit}</span>
                  </p>
                  <p className="text-xs text-gray-500">Target: {metric.target}{metric.unit}</p>
                </div>
              </div>
              <Progress 
                value={getProgressPercentage(metric.value, metric.target)} 
                className="mb-2"
              />
              <p className="text-sm text-gray-600">{metric.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Eco Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Eco Actions & Challenges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {ecoActions.map((action) => (
              <div 
                key={action.id} 
                className={`border rounded-lg p-4 ${action.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${getCategoryColor(action.category)}`}>
                      {getCategoryIcon(action.category)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{action.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{action.description}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs text-gray-500">
                          <Info className="h-3 w-3 inline mr-1" />
                          {action.impact}
                        </span>
                        <Badge variant="outline">
                          +{action.points} points
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {action.completed ? (
                      <div className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="h-5 w-5" />
                        <span className="text-sm font-medium">Completed</span>
                      </div>
                    ) : (
                      <Button size="sm">
                        Start Action
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sustainability Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5" />
            Sustainability Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Reduce Plastic Waste</h4>
              <p className="text-sm text-blue-800">
                Return your glass bottles and choose products with minimal packaging. 
                Every bottle returned saves 50g of plastic waste.
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-2">Support Local</h4>
              <p className="text-sm text-green-800">
                Our products are sourced from local farms within 50km radius, 
                reducing transport emissions by up to 40%.
              </p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h4 className="font-semibold text-yellow-900 mb-2">Conserve Water</h4>
              <p className="text-sm text-yellow-800">
                Choose consolidated delivery slots to help us save water 
                through efficient route planning.
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-900 mb-2">Go Green</h4>
              <p className="text-sm text-purple-800">
                Join our community garden initiative and earn points 
                while contributing to local biodiversity.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}