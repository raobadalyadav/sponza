"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users,
  Target,
  DollarSign,
  Shield,
  MessageSquare,
  BarChart,
  CheckCircle,
  Play,
  Calendar,
  Lock,
  Headphones,
  Search,
  Bell,
  CreditCard,
  Zap,
  Camera,
  Filter,
  Database,
  Smartphone,
  Wifi,
} from "lucide-react"
import Link from "next/link"

interface FeatureStats {
  totalFeatures: number
  activeUsers: number
  campaignsManaged: number
  successRate: number
  averageROI: number
  timeSaved: number
}

export default function FeaturesPage() {
  const [stats, setStats] = useState<FeatureStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState("core")

  useEffect(() => {
    fetchFeatureStats()
  }, [])

  const fetchFeatureStats = async () => {
    try {
      const response = await fetch("/api/public/feature-stats")
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Failed to fetch feature stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const coreFeatures = [
    {
      icon: Zap,
      title: "AI-Powered Matching",
      description:
        "Advanced machine learning algorithm analyzes 50+ data points including audience demographics, engagement patterns, content quality, and brand alignment to match brands with perfect influencers.",
      benefits: [
        "99.2% match accuracy",
        "Reduced search time by 85%",
        "Higher campaign success rates",
        "Automated quality scoring",
      ],
      color: "purple",
      stats: "50+ data points analyzed",
    },
    {
      icon: Target,
      title: "Campaign Management",
      description:
        "Complete end-to-end campaign lifecycle management with automated workflows, milestone tracking, real-time collaboration tools, and performance monitoring.",
      benefits: [
        "Automated workflow management",
        "Real-time progress tracking",
        "Integrated approval system",
        "Milestone-based payments",
      ],
      color: "blue",
      stats: "10,000+ campaigns managed",
    },
    {
      icon: DollarSign,
      title: "Secure Payments",
      description:
        "Enterprise-grade payment processing with Razorpay integration, escrow protection, automated payouts, multi-currency support, and fraud prevention.",
      benefits: ["Escrow protection", "Automated payouts", "Multi-currency support", "Fraud prevention"],
      color: "teal",
      stats: "₹50Cr+ processed securely",
    },
    {
      icon: Shield,
      title: "Verified Profiles",
      description:
        "Comprehensive 7-step verification process including identity verification, social media authentication, engagement quality analysis, and follower authenticity checks.",
      benefits: [
        "Identity verification",
        "Social media authentication",
        "Engagement quality check",
        "Follower authenticity",
      ],
      color: "green",
      stats: "7-step verification process",
    },
    {
      icon: BarChart,
      title: "Advanced Analytics",
      description:
        "Comprehensive analytics dashboard with ROI tracking, audience insights, engagement metrics, predictive performance modeling, and competitive analysis.",
      benefits: ["ROI tracking", "Audience insights", "Predictive modeling", "Competitive analysis"],
      color: "orange",
      stats: "Real-time performance data",
    },
    {
      icon: MessageSquare,
      title: "Built-in Communication",
      description:
        "Secure messaging system with file sharing, video calls, project management tools, automated notifications, and collaboration features.",
      benefits: ["Secure messaging", "File sharing", "Video calls", "Project management"],
      color: "pink",
      stats: "Seamless collaboration",
    },
  ]

  const advancedFeatures = [
    {
      icon: Search,
      title: "Smart Discovery",
      description: "AI-powered search with advanced filters, saved searches, and personalized recommendations.",
      color: "blue",
    },
    {
      icon: Calendar,
      title: "Campaign Scheduling",
      description: "Advanced scheduling tools with calendar integration and automated reminders.",
      color: "purple",
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Intelligent notification system with customizable alerts and priority management.",
      color: "yellow",
    },
    {
      icon: CreditCard,
      title: "Flexible Billing",
      description: "Multiple payment options, subscription management, and transparent pricing.",
      color: "green",
    },
    {
      icon: Lock,
      title: "Enterprise Security",
      description: "Bank-grade security with encryption, compliance, and audit trails.",
      color: "red",
    },
    {
      icon: Headphones,
      title: "24/7 Support",
      description: "Round-the-clock customer support with dedicated account managers.",
      color: "teal",
    },
    {
      icon: Database,
      title: "Data Export",
      description: "Export campaign data, analytics, and reports in multiple formats.",
      color: "indigo",
    },
    {
      icon: Filter,
      title: "Advanced Filters",
      description: "Powerful filtering system to find exactly what you're looking for.",
      color: "pink",
    },
  ]

  const integrations = [
    {
      name: "Instagram",
      logo: "📸",
      description: "Direct Instagram integration for seamless content management",
      color: "pink",
    },
    { name: "YouTube", logo: "📺", description: "YouTube analytics and content tracking", color: "red" },
    { name: "TikTok", logo: "🎵", description: "TikTok campaign management and analytics", color: "black" },
    { name: "Twitter", logo: "🐦", description: "Twitter engagement tracking and management", color: "blue" },
    { name: "LinkedIn", logo: "💼", description: "Professional network campaign management", color: "blue" },
    { name: "Razorpay", logo: "💳", description: "Secure payment processing and payouts", color: "blue" },
    { name: "Google Analytics", logo: "📊", description: "Advanced analytics and reporting", color: "orange" },
    { name: "Slack", logo: "💬", description: "Team collaboration and notifications", color: "purple" },
    { name: "Zapier", logo: "⚡", description: "Connect with 3000+ apps and automate workflows", color: "orange" },
    { name: "Mailchimp", logo: "📧", description: "Email marketing integration and automation", color: "yellow" },
    { name: "Canva", logo: "🎨", description: "Design tools integration for content creation", color: "blue" },
    { name: "Dropbox", logo: "📁", description: "Cloud storage integration for file management", color: "blue" },
  ]

  const mobileFeatures = [
    {
      icon: Smartphone,
      title: "Mobile-First Design",
      description: "Fully responsive design optimized for mobile devices with native app experience.",
    },
    {
      icon: Bell,
      title: "Push Notifications",
      description: "Real-time push notifications for important updates and campaign milestones.",
    },
    {
      icon: Camera,
      title: "In-App Content Creation",
      description: "Create and edit content directly within the mobile app with built-in tools.",
    },
    {
      icon: Wifi,
      title: "Offline Mode",
      description: "Access key features and data even when offline with automatic sync.",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 md:mb-16">
            <Badge className="mb-4 bg-purple-100 text-purple-700 hover:bg-purple-200 shadow-sm">Platform Features</Badge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent leading-tight">
              Everything You Need for
              <br className="hidden sm:block" />
              <span className="sm:hidden"> </span>Successful Influencer Marketing
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-4xl mx-auto mb-8 px-4">
              Discover powerful tools and features designed to streamline your influencer marketing campaigns, maximize
              your ROI, and create authentic connections between brands and creators.
            </p>

            {/* Live Stats */}
            {!loading && stats && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6 max-w-6xl mx-auto">
                <div className="text-center group">
                  <div className="text-2xl md:text-3xl font-bold text-purple-600 group-hover:scale-110 transition-transform">
                    {stats.totalFeatures}+
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">Features</div>
                </div>
                <div className="text-center group">
                  <div className="text-2xl md:text-3xl font-bold text-blue-600 group-hover:scale-110 transition-transform">
                    {stats.activeUsers.toLocaleString()}+
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">Active Users</div>
                </div>
                <div className="text-center group">
                  <div className="text-2xl md:text-3xl font-bold text-teal-600 group-hover:scale-110 transition-transform">
                    {stats.campaignsManaged.toLocaleString()}+
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">Campaigns</div>
                </div>
                <div className="text-center group">
                  <div className="text-2xl md:text-3xl font-bold text-green-600 group-hover:scale-110 transition-transform">
                    {stats.successRate}%
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">Success Rate</div>
                </div>
                <div className="text-center group">
                  <div className="text-2xl md:text-3xl font-bold text-orange-600 group-hover:scale-110 transition-transform">
                    {stats.averageROI}x
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">Average ROI</div>
                </div>
                <div className="text-center group col-span-2 lg:col-span-1">
                  <div className="text-2xl md:text-3xl font-bold text-pink-600 group-hover:scale-110 transition-transform">
                    {stats.timeSaved}%
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">Time Saved</div>
                </div>
              </div>
            )}
          </div>

          {/* Feature Categories */}
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mb-12 md:mb-16">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 max-w-4xl mx-auto h-auto p-1">
              <TabsTrigger value="core" className="text-xs md:text-sm py-2 md:py-3">Core Features</TabsTrigger>
              <TabsTrigger value="advanced" className="text-xs md:text-sm py-2 md:py-3">Advanced</TabsTrigger>
              <TabsTrigger value="integrations" className="text-xs md:text-sm py-2 md:py-3">Integrations</TabsTrigger>
              <TabsTrigger value="mobile" className="text-xs md:text-sm py-2 md:py-3">Mobile</TabsTrigger>
              <TabsTrigger value="security" className="text-xs md:text-sm py-2 md:py-3">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="core" className="mt-8 md:mt-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                {coreFeatures.map((feature, index) => {
                  const IconComponent = feature.icon
                  return (
                    <Card
                      key={index}
                      className="border-gray-200 hover:shadow-xl transition-all duration-300 group hover:-translate-y-1"
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between mb-4">
                          <div className="p-3 bg-purple-100 rounded-xl w-fit group-hover:bg-purple-200 transition-colors">
                            <IconComponent className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {feature.stats}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl md:text-2xl">{feature.title}</CardTitle>
                        <CardDescription className="text-sm md:text-base leading-relaxed">{feature.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <h4 className="font-semibold text-sm text-gray-700 mb-2">Key Benefits:</h4>
                          {feature.benefits.map((benefit, idx) => (
                            <div key={idx} className="flex items-center text-sm">
                              <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                              <span>{benefit}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="mt-8 md:mt-12">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {advancedFeatures.map((feature, index) => {
                  const IconComponent = feature.icon
                  return (
                    <Card key={index} className="hover:shadow-lg transition-shadow group">
                      <CardHeader className="p-4 md:p-6">
                        <div className="p-2 bg-blue-100 rounded-lg w-fit group-hover:bg-blue-200 transition-colors">
                          <IconComponent className="h-5 md:h-6 w-5 md:w-6 text-blue-600" />
                        </div>
                        <CardTitle className="text-base md:text-lg">{feature.title}</CardTitle>
                        <CardDescription className="text-sm">{feature.description}</CardDescription>
                      </CardHeader>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>

            <TabsContent value="integrations" className="mt-8 md:mt-12">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {integrations.map((integration, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow text-center group">
                    <CardHeader className="p-4 md:p-6">
                      <div className="text-3xl md:text-4xl mb-2 group-hover:scale-110 transition-transform">{integration.logo}</div>
                      <CardTitle className="text-sm md:text-lg">{integration.name}</CardTitle>
                      <CardDescription className="text-xs md:text-sm">{integration.description}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="mobile" className="mt-8 md:mt-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {mobileFeatures.map((feature, index) => {
                  const IconComponent = feature.icon
                  return (
                    <Card key={index} className="hover:shadow-lg transition-shadow group">
                      <CardHeader className="p-4 md:p-6">
                        <div className="p-3 bg-blue-100 rounded-lg w-fit group-hover:bg-blue-200 transition-colors">
                          <IconComponent className="h-6 md:h-8 w-6 md:w-8 text-blue-600" />
                        </div>
                        <CardTitle className="text-lg md:text-xl">{feature.title}</CardTitle>
                        <CardDescription className="text-sm md:text-base">{feature.description}</CardDescription>
                      </CardHeader>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>

            <TabsContent value="security" className="mt-8 md:mt-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <Card className="border-green-100 hover:shadow-lg transition-shadow">
                  <CardHeader className="p-4 md:p-6">
                    <Shield className="h-10 md:h-12 w-10 md:w-12 text-green-600 mb-4" />
                    <CardTitle className="text-lg md:text-xl">Enterprise Security</CardTitle>
                    <CardDescription className="text-sm md:text-base">
                      Bank-grade security measures to protect your data and transactions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6 pt-0">
                    <ul className="space-y-2">
                      <li className="flex items-center text-sm md:text-base">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        End-to-end encryption
                      </li>
                      <li className="flex items-center text-sm md:text-base">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        Multi-factor authentication
                      </li>
                      <li className="flex items-center text-sm md:text-base">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        Regular security audits
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
