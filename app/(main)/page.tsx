"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import {
  ArrowRight,
  Users,
  Target,
  Shield,
  Star,
  CheckCircle,
  Play,
  Quote,
  BarChart3,
  MessageSquare,
  Mail,
  Loader2,
  TrendingUp,
  Award,
  Globe,
  Zap,
  Instagram,
  Youtube,
  Twitter,
  Linkedin,
  Camera,
  Sparkles,
  Eye,
  Heart,
  Calendar,
  Clock,
  MapPin,
  Building,
  Crown,
  Smartphone,
  ShoppingBag,
  Gamepad2,
  Utensils,
  Dumbbell,
  Palette,
  Music,
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface PlatformStats {
  totalUsers: number
  totalInfluencers: number
  totalBrands: number
  totalCampaigns: number
  totalEarnings: number
  averageRating: number
  successRate: number
  monthlyGrowth: number
  averageCampaignROI: number
}

interface FeaturedInfluencer {
  _id: string
  name: string
  niche: string[]
  followers: number
  rating: number
  profilePicture?: string
  platform: string
  engagementRate: number
  completedCampaigns: number
  location: string
  bio: string
  recentWork: string[]
  monthlyViews: number
  averagePrice: number
}

interface FeaturedBrand {
  _id: string
  name: string
  logo?: string
  industry: string
  campaignsCount: number
  rating: number
  description: string
  budget: string
  location: string
  founded: string
  teamSize: string
}

interface Testimonial {
  _id: string
  name: string
  role: string
  company: string
  content: string
  rating: number
  avatar?: string
  type: "brand" | "influencer"
  campaignType: string
  results: string
}

interface CaseStudy {
  _id: string
  title: string
  brand: string
  influencer: string
  category: string
  budget: number
  reach: number
  engagement: number
  roi: number
  description: string
  image: string
}

export default function LandingPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null)
  const [featuredInfluencers, setFeaturedInfluencers] = useState<FeaturedInfluencer[]>([])
  const [featuredBrands, setFeaturedBrands] = useState<FeaturedBrand[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([])
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(true)
  const [subscribing, setSubscribing] = useState(false)
  const [activeTab, setActiveTab] = useState<"influencers" | "brands">("influencers")
  const [selectedCategory, setSelectedCategory] = useState("all")

  useEffect(() => {
    fetchPlatformData()
  }, [])

  const fetchPlatformData = async () => {
    try {
      const [statsRes, influencersRes, brandsRes, testimonialsRes, caseStudiesRes] = await Promise.all([
        fetch("/api/public/stats").catch(() => null),
        fetch("/api/public/featured-influencers").catch(() => null),
        fetch("/api/public/featured-brands").catch(() => null),
        fetch("/api/public/testimonials").catch(() => null),
        fetch("/api/public/case-studies").catch(() => null),
      ])

      // Handle stats
      if (statsRes?.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      } else {
        // Fallback stats if API fails
        setStats({
          totalUsers: 52000,
          totalInfluencers: 35000,
          totalBrands: 12000,
          totalCampaigns: 8500,
          totalEarnings: 25000000,
          averageRating: 4.8,
          successRate: 96,
          monthlyGrowth: 18,
          averageCampaignROI: 320,
        })
      }

      // Handle influencers
      if (influencersRes?.ok) {
        const influencersData = await influencersRes.json()
        if (influencersData.influencers && influencersData.influencers.length > 0) {
          setFeaturedInfluencers(influencersData.influencers)
        }
      }

      // Handle brands
      if (brandsRes?.ok) {
        const brandsData = await brandsRes.json()
        if (brandsData.success && brandsData.brands && brandsData.brands.length > 0) {
          setFeaturedBrands(
            brandsData.brands.map((brand: any) => ({
              ...brand,
              budget: "₹50K - ₹5L",
              location: "India",
              founded: "2020",
              teamSize: "10-50",
            })),
          )
        }
      }

      // Handle testimonials
      if (testimonialsRes?.ok) {
        const testimonialsData = await testimonialsRes.json()
        if (testimonialsData.success && testimonialsData.testimonials && testimonialsData.testimonials.length > 0) {
          setTestimonials(testimonialsData.testimonials)
        }
      }

      // Handle case studies
      if (caseStudiesRes?.ok) {
        const caseStudiesData = await caseStudiesRes.json()
        if (caseStudiesData.success && caseStudiesData.caseStudies && caseStudiesData.caseStudies.length > 0) {
          setCaseStudies(caseStudiesData.caseStudies)
        }
      }
    } catch (error) {
      console.error("Failed to fetch platform data:", error)
      // Set fallback stats
      setStats({
        totalUsers: 52000,
        totalInfluencers: 35000,
        totalBrands: 12000,
        totalCampaigns: 8500,
        totalEarnings: 25000000,
        averageRating: 4.8,
        successRate: 96,
        monthlyGrowth: 18,
        averageCampaignROI: 320,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleNewsletterSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    try {
      setSubscribing(true)
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success("Successfully subscribed to the newsletter!")
        setEmail("")
      } else {
        toast.error(data.error || "Subscription failed. Please try again.")
      }
    } catch (error) {
      toast.error("An error occurred while subscribing. Please try again.")
    } finally {
      setSubscribing(false)
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return <Instagram className="h-4 w-4 text-pink-600" />
      case "youtube":
        return <Youtube className="h-4 w-4 text-red-600" />
      case "twitter":
        return <Twitter className="h-4 w-4 text-blue-600" />
      case "linkedin":
        return <Linkedin className="h-4 w-4 text-blue-700" />
      default:
        return <Camera className="h-4 w-4 text-gray-600" />
    }
  }

  const categories = [
    { id: "all", label: "All Categories", icon: Globe },
    { id: "fashion", label: "Fashion & Beauty", icon: Palette },
    { id: "tech", label: "Technology", icon: Smartphone },
    { id: "food", label: "Food & Lifestyle", icon: Utensils },
    { id: "fitness", label: "Health & Fitness", icon: Dumbbell },
    { id: "travel", label: "Travel", icon: MapPin },
    { id: "gaming", label: "Gaming", icon: Gamepad2 },
    { id: "music", label: "Music & Entertainment", icon: Music },
  ]

  const industries = [
    { name: "E-commerce", count: 1250, growth: "+23%", icon: ShoppingBag },
    { name: "Technology", count: 890, growth: "+31%", icon: Smartphone },
    { name: "Fashion", count: 2100, growth: "+18%", icon: Palette },
    { name: "Food & Beverage", count: 1680, growth: "+27%", icon: Utensils },
    { name: "Health & Wellness", count: 950, growth: "+35%", icon: Dumbbell },
    { name: "Travel & Tourism", count: 720, growth: "+15%", icon: MapPin },
    { name: "Gaming", count: 580, growth: "+42%", icon: Gamepad2 },
    { name: "Entertainment", count: 1320, growth: "+22%", icon: Music },
  ]

  const filteredInfluencers =
    selectedCategory === "all"
      ? featuredInfluencers
      : featuredInfluencers.filter((inf) => inf.niche?.some((n) => n.toLowerCase().includes(selectedCategory)))

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 lg:py-32 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/8 via-blue-600/8 to-teal-600/8"></div>
        <div className="absolute top-20 left-10 w-64 md:w-96 h-64 md:h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-64 md:w-96 h-64 md:h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-64 md:w-96 h-64 md:h-96 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

        <div className="container mx-auto text-center relative z-10 max-w-7xl">
          <div className="flex justify-center mb-10 md:mb-12">
            <Badge className="bg-white/80 backdrop-blur-md text-purple-700 hover:bg-white/90 border border-purple-200/50 px-6 md:px-8 py-3 md:py-4 text-sm md:text-base shadow-xl hover:shadow-2xl transition-all duration-300 rounded-full">
              <Sparkles className="h-4 md:h-5 w-4 md:w-5 mr-2 animate-pulse" />🚀 India's #1 Platform - Join{" "}
              <span className="font-bold text-purple-800">{stats ? formatNumber(stats.totalUsers) : "100K+"}</span> Members
            </Badge>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black mb-8 md:mb-12 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-[0.9] tracking-tight">
            Where Brands Meet
            <br />
            <span className="relative inline-block">
              Authentic Creators
              <div className="absolute -bottom-3 md:-bottom-6 left-0 right-0 h-2 md:h-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full opacity-80"></div>
            </span>
          </h1>

          <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl text-gray-600 mb-10 md:mb-16 max-w-6xl mx-auto leading-relaxed font-light px-4">
            Connect with India's top creators, launch viral campaigns, and achieve measurable results with our
            <br className="hidden md:block" />
            AI-powered platform trusted by <span className="font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-lg">10,000+ brands</span>
          </p>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-12 md:mb-16 px-4 max-w-4xl mx-auto">
            <div className="flex flex-col items-center space-y-2 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-green-200/50 hover:bg-white/80 transition-all duration-300">
              <Shield className="h-6 md:h-8 w-6 md:w-8 text-green-600" />
              <span className="text-sm md:text-base font-semibold text-gray-700">Secure Payments</span>
            </div>
            <div className="flex flex-col items-center space-y-2 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-yellow-200/50 hover:bg-white/80 transition-all duration-300">
              <Award className="h-6 md:h-8 w-6 md:w-8 text-yellow-600" />
              <span className="text-sm md:text-base font-semibold text-gray-700">Verified Creators</span>
            </div>
            <div className="flex flex-col items-center space-y-2 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-blue-200/50 hover:bg-white/80 transition-all duration-300">
              <TrendingUp className="h-6 md:h-8 w-6 md:w-8 text-blue-600" />
              <span className="text-sm md:text-base font-semibold text-gray-700">300% ROI</span>
            </div>
            <div className="flex flex-col items-center space-y-2 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-purple-200/50 hover:bg-white/80 transition-all duration-300">
              <Clock className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
              <span className="text-sm md:text-base font-semibold text-gray-700">24/7 Support</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 md:gap-8 justify-center mb-16 md:mb-20 px-4">
            <Link href="/auth/register?role=brand" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transform hover:scale-110 transition-all duration-300 px-8 md:px-16 py-6 md:py-8 text-xl md:text-2xl font-bold shadow-2xl hover:shadow-purple-500/25 rounded-2xl group"
              >
                <Target className="mr-3 md:mr-4 h-6 md:h-7 w-6 md:w-7 group-hover:rotate-12 transition-transform" />
                Launch Campaign
                <ArrowRight className="ml-3 md:ml-4 h-6 md:h-7 w-6 md:w-7 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/auth/register?role=influencer" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto border-2 border-purple-300 hover:bg-purple-50 hover:border-purple-400 transform hover:scale-110 transition-all duration-300 px-8 md:px-16 py-6 md:py-8 text-xl md:text-2xl font-bold shadow-2xl hover:shadow-purple-500/25 bg-white/90 backdrop-blur-md rounded-2xl group"
              >
                <Users className="mr-3 md:mr-4 h-6 md:h-7 w-6 md:w-7 group-hover:scale-110 transition-transform" />
                Start Earning
                <ArrowRight className="ml-3 md:ml-4 h-6 md:h-7 w-6 md:w-7 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          {/* Live Stats Dashboard */}
          {!loading && stats && (
            <div className="bg-white/95 backdrop-blur-lg rounded-3xl md:rounded-4xl p-8 md:p-12 shadow-2xl border border-purple-100/50 max-w-7xl mx-auto mb-16 md:mb-20 hover:shadow-purple-500/10 transition-all duration-500">
              <div className="text-center mb-10 md:mb-12">
                <Badge className="mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 px-4 py-2">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Live Statistics
                </Badge>
                <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800">Platform Performance</h3>
                <p className="text-gray-600 mt-2">Real-time data from our growing community</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-8">
                <div className="text-center group p-4 rounded-2xl hover:bg-purple-50/50 transition-all duration-300">
                  <div className="text-3xl md:text-5xl font-black text-purple-600 mb-3 group-hover:scale-110 transition-transform duration-300">
                    {formatNumber(stats.totalInfluencers)}+
                  </div>
                  <div className="text-gray-700 font-semibold text-sm md:text-base mb-1">Active Creators</div>
                  <div className="text-xs md:text-sm text-green-600 font-bold bg-green-50 px-2 py-1 rounded-full">+{stats.monthlyGrowth}% growth</div>
                </div>
                <div className="text-center group p-4 rounded-2xl hover:bg-blue-50/50 transition-all duration-300">
                  <div className="text-3xl md:text-5xl font-black text-blue-600 mb-3 group-hover:scale-110 transition-transform duration-300">
                    {formatNumber(stats.totalBrands)}+
                  </div>
                  <div className="text-gray-700 font-semibold text-sm md:text-base mb-1">Trusted Brands</div>
                  <div className="text-xs md:text-sm text-blue-600 font-bold bg-blue-50 px-2 py-1 rounded-full">Fortune 500</div>
                </div>
                <div className="text-center group p-4 rounded-2xl hover:bg-teal-50/50 transition-all duration-300">
                  <div className="text-3xl md:text-5xl font-black text-teal-600 mb-3 group-hover:scale-110 transition-transform duration-300">
                    {formatNumber(stats.totalCampaigns)}+
                  </div>
                  <div className="text-gray-700 font-semibold text-sm md:text-base mb-1">Campaigns</div>
                  <div className="text-xs md:text-sm text-teal-600 font-bold bg-teal-50 px-2 py-1 rounded-full">{stats.successRate}% success</div>
                </div>
                <div className="text-center group p-4 rounded-2xl hover:bg-green-50/50 transition-all duration-300">
                  <div className="text-3xl md:text-5xl font-black text-green-600 mb-3 group-hover:scale-110 transition-transform duration-300">
                    {formatCurrency(stats.totalEarnings)}+
                  </div>
                  <div className="text-gray-700 font-semibold text-sm md:text-base mb-1">Creator Earnings</div>
                  <div className="text-xs md:text-sm text-green-600 font-bold bg-green-50 px-2 py-1 rounded-full">Monthly payouts</div>
                </div>
                <div className="text-center group p-4 rounded-2xl hover:bg-orange-50/50 transition-all duration-300 col-span-2 md:col-span-1">
                  <div className="text-3xl md:text-5xl font-black text-orange-600 mb-3 group-hover:scale-110 transition-transform duration-300">
                    {stats.averageCampaignROI}%
                  </div>
                  <div className="text-gray-700 font-semibold text-sm md:text-base mb-1">Average ROI</div>
                  <div className="text-xs md:text-sm text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded-full">Industry leading</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Industry Showcase */}
      <section className="py-16 md:py-24 px-4 bg-gradient-to-br from-gray-50 via-white to-purple-50/20">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16 md:mb-20">
            <Badge className="mb-6 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 px-6 py-3 text-base font-semibold rounded-full">
              <Building className="h-5 w-5 mr-2" />
              Industry Leaders
            </Badge>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Trusted Across All Industries
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto px-4 leading-relaxed">
              From startups to Fortune 500 companies, brands across every industry choose Sponza for their influencer marketing needs
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-16 md:mb-20">
            {industries.map((industry, index) => (
              <Card key={index} className="hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:bg-white/95">
                <CardContent className="p-6 md:p-8 text-center">
                  <div className="w-16 md:w-20 h-16 md:h-20 mx-auto mb-4 md:mb-6 bg-gradient-to-br from-purple-100 via-blue-100 to-teal-100 rounded-2xl md:rounded-3xl flex items-center justify-center group-hover:scale-125 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                    <industry.icon className="h-8 md:h-10 w-8 md:w-10 text-purple-600" />
                  </div>
                  <h3 className="font-bold text-base md:text-xl mb-3 text-gray-800">{industry.name}</h3>
                  <div className="text-2xl md:text-3xl font-black text-purple-600 mb-2">{industry.count}+</div>
                  <div className="text-sm md:text-base text-gray-600 mb-3">Active Brands</div>
                  <Badge className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 font-bold px-3 py-1 rounded-full">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {industry.growth} growth
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Creators & Brands Showcase */}
      <section className="py-16 md:py-24 px-4 bg-gradient-to-br from-white via-purple-50/30 to-blue-50/30">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16 md:mb-20">
            <Badge className="mb-6 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-6 py-3 text-base font-semibold rounded-full">
              <Crown className="h-5 w-5 mr-2" />
              Featured Community
            </Badge>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Meet Our Top Performers
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto px-4 leading-relaxed">
              Discover successful creators and brands who are already winning with Sponza and achieving extraordinary results
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-12 md:mb-16 px-4">
            <div className="bg-white/80 backdrop-blur-lg p-2 md:p-3 rounded-2xl md:rounded-3xl w-full max-w-lg shadow-xl border border-purple-100/50">
              <button
                onClick={() => setActiveTab("influencers")}
                className={`w-1/2 px-6 md:px-10 py-4 md:py-5 rounded-xl md:rounded-2xl font-bold transition-all text-base md:text-lg ${
                  activeTab === "influencers"
                    ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg transform scale-105"
                    : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                }`}
              >
                <Users className="h-5 md:h-6 w-5 md:w-6 mr-2 md:mr-3 inline" />
                <span className="hidden sm:inline">Top </span>Creators
                <Badge className={`ml-2 text-xs ${activeTab === "influencers" ? "bg-white/20 text-white" : "bg-purple-100 text-purple-600"}`}>
                  {featuredInfluencers.length}
                </Badge>
              </button>
              <button
                onClick={() => setActiveTab("brands")}
                className={`w-1/2 px-6 md:px-10 py-4 md:py-5 rounded-xl md:rounded-2xl font-bold transition-all text-base md:text-lg ${
                  activeTab === "brands" ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg transform scale-105" : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                }`}
              >
                <Target className="h-5 md:h-6 w-5 md:w-6 mr-2 md:mr-3 inline" />
                <span className="hidden sm:inline">Trusted </span>Brands
                <Badge className={`ml-2 text-xs ${activeTab === "brands" ? "bg-white/20 text-white" : "bg-purple-100 text-purple-600"}`}>
                  {featuredBrands.length}
                </Badge>
              </button>
            </div>
          </div>

          {/* Category Filter for Influencers */}
          {activeTab === "influencers" && (
            <div className="flex flex-wrap justify-center gap-3 md:gap-4 mb-12 md:mb-16 px-4">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 md:px-6 py-3 md:py-4 rounded-2xl text-sm md:text-base font-semibold transition-all duration-300 ${
                    selectedCategory === category.id
                      ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-xl transform scale-110"
                      : "bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-white hover:text-gray-800 shadow-lg hover:shadow-xl border border-gray-200/50"
                  }`}
                >
                  <category.icon className="h-4 md:h-5 w-4 md:w-5 mr-2 md:mr-3 inline" />
                  <span className="hidden sm:inline">{category.label}</span>
                  <span className="sm:hidden">{category.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          )}

          {/* Featured Influencers */}
          {activeTab === "influencers" && filteredInfluencers.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-8">
              {filteredInfluencers.slice(0, 9).map((influencer) => (
                <Card
                  key={influencer._id}
                  className="hover:shadow-2xl transition-all duration-300 group border-0 shadow-lg overflow-hidden"
                >
                  <div className="relative">
                    <div className="h-32 bg-gradient-to-r from-purple-400 via-blue-400 to-teal-400"></div>
                    <Avatar className="absolute -bottom-8 left-6 h-16 w-16 border-4 border-white shadow-lg group-hover:scale-110 transition-transform">
                      <AvatarImage src={influencer.profilePicture || "/placeholder.svg"} />
                      <AvatarFallback className="bg-gradient-to-r from-purple-400 to-blue-400 text-white text-xl font-bold">
                        {influencer.name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2">
                      {getPlatformIcon(influencer.platform)}
                    </div>
                    <Badge className="absolute top-4 left-4 bg-white/90 text-purple-700 backdrop-blur-sm">
                      <Crown className="h-3 w-3 mr-1" />
                      Top Creator
                    </Badge>
                  </div>

                  <CardContent className="pt-12 pb-6">
                    <div className="mb-4">
                      <h3 className="text-xl font-bold mb-1">{influencer.name}</h3>
                      <div className="flex items-center space-x-2 mb-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{influencer.location || "India"}</span>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {influencer.bio || "Professional content creator"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <div className="font-bold text-purple-600">{formatNumber(influencer.followers || 0)}</div>
                        <div className="text-gray-600">Followers</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="font-bold text-blue-600">{influencer.engagementRate || 0}%</div>
                        <div className="text-gray-600">Engagement</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium">{(influencer.rating || 0).toFixed(1)}</span>
                        <span className="text-xs text-gray-500">({influencer.completedCampaigns || 0} campaigns)</span>
                      </div>
                      <div className="text-sm font-semibold text-green-600">
                        {formatCurrency(influencer.averagePrice || 10000)}/post
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {(influencer.niche || ["Content"]).slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Monthly Views</span>
                        <span className="font-medium">{formatNumber(influencer.monthlyViews || 100000)}</span>
                      </div>
                      <Progress
                        value={Math.min(((influencer.monthlyViews || 100000) / 1000000) * 100, 100)}
                        className="h-2"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Featured Brands */}
          {activeTab === "brands" && featuredBrands.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-8">
              {featuredBrands.slice(0, 9).map((brand) => (
                <Card key={brand._id} className="hover:shadow-2xl transition-all duration-300 group border-0 shadow-lg">
                  <CardHeader className="text-center pb-4">
                    <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-purple-100 to-blue-100 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                      <span className="text-3xl font-bold text-purple-600">{brand.name?.charAt(0) || "B"}</span>
                    </div>
                    <CardTitle className="text-xl font-bold">{brand.name}</CardTitle>
                    <div className="flex items-center justify-center space-x-1 mb-2">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium">{(brand.rating || 4.5).toFixed(1)}</span>
                      <Badge variant="outline" className="ml-2 text-xs">
                        Verified
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <Badge className="bg-blue-50 text-blue-700 mb-3">
                        <Building className="h-3 w-3 mr-1" />
                        {brand.industry || "Business"}
                      </Badge>
                      <p className="text-sm text-gray-600 line-clamp-3">
                        {brand.description || "Leading brand in the industry"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="font-bold text-green-600">{brand.campaignsCount || 0}+</div>
                        <div className="text-gray-600">Campaigns</div>
                      </div>
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <div className="font-bold text-purple-600">{brand.budget || "₹50K-5L"}</div>
                        <div className="text-gray-600">Budget Range</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-4 w-4" />
                        <span>{brand.location || "India"}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>Since {brand.founded || "2020"}</span>
                      </div>
                    </div>

                    <div className="text-center">
                      <Badge variant="secondary" className="text-xs">
                        <Users className="h-3 w-3 mr-1" />
                        {brand.teamSize || "10-50"} team
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Show message if no data */}
          {activeTab === "influencers" && filteredInfluencers.length === 0 && (
            <div className="text-center py-16 md:py-20">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-12 w-12 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">No creators found in this category yet</h3>
              <p className="text-gray-600 text-lg mb-6">Check back soon as we're adding new creators daily!</p>
              <Badge className="bg-blue-100 text-blue-700 px-4 py-2">
                <Clock className="h-4 w-4 mr-2" />
                Coming Soon
              </Badge>
            </div>
          )}

          {activeTab === "brands" && featuredBrands.length === 0 && (
            <div className="text-center py-16 md:py-20">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                <Target className="h-12 w-12 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Featured brands coming soon!</h3>
              <p className="text-gray-600 text-lg mb-6">We're onboarding amazing brands to showcase here.</p>
              <Badge className="bg-green-100 text-green-700 px-4 py-2">
                <Building className="h-4 w-4 mr-2" />
                In Progress
              </Badge>
            </div>
          )}

          <div className="text-center mt-16">
            <Link href="/auth/register">
              <Button
                size="lg"
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 group px-12 py-6 text-xl font-bold rounded-2xl shadow-2xl hover:shadow-purple-500/25 transform hover:scale-110 transition-all duration-300"
              >
                {activeTab === "influencers" ? "Join Our Creator Community" : "Partner With Us"}
                <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-2 transition-transform" />
              </Button>
            </Link>
            <p className="text-gray-600 mt-4 text-lg">
              {activeTab === "influencers" 
                ? "Start earning with top brands today" 
                : "Connect with verified creators instantly"
              }
            </p>
          </div>
        </div>
      </section>

      {/* Case Studies */}
      {caseStudies.length > 0 && (
        <section className="py-20 px-4 bg-gradient-to-br from-purple-50 to-blue-50">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <Badge className="mb-4 bg-green-100 text-green-700">Success Stories</Badge>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">Real Results, Real Impact</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                See how brands achieved extraordinary results with our platform
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {caseStudies.slice(0, 6).map((study) => (
                <Card
                  key={study._id}
                  className="hover:shadow-2xl transition-all duration-300 group border-0 shadow-lg overflow-hidden"
                >
                  <div className="h-48 bg-gradient-to-br from-purple-400 to-blue-400 relative">
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-white/90 text-purple-700 backdrop-blur-sm">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {study.category}
                      </Badge>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-xl font-bold mb-1">{study.title}</h3>
                      <p className="text-sm opacity-90">
                        {study.brand} × {study.influencer}
                      </p>
                    </div>
                  </div>

                  <CardContent className="p-6">
                    <p className="text-gray-600 mb-6 line-clamp-3">{study.description}</p>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{formatNumber(study.reach)}</div>
                        <div className="text-sm text-gray-600">Total Reach</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{study.roi}%</div>
                        <div className="text-sm text-gray-600">ROI</div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        Budget: <span className="font-semibold">{formatCurrency(study.budget)}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Engagement: <span className="font-semibold">{formatNumber(study.engagement)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="py-20 md:py-28 px-4 bg-gradient-to-br from-white via-gray-50/50 to-purple-50/30">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-20 md:mb-24">
            <Badge className="mb-6 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 px-6 py-3 text-base font-semibold rounded-full">
              <Zap className="h-5 w-5 mr-2" />
              Simple Process
            </Badge>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              How Sponza Works
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Get started in minutes with our streamlined process designed for maximum success and efficiency
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20">
            {/* For Brands */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-xl border border-purple-100/50 hover:shadow-2xl transition-all duration-500">
              <div className="text-center mb-10">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-100 via-blue-100 to-teal-100 rounded-3xl flex items-center justify-center shadow-lg">
                  <Target className="h-10 w-10 text-purple-600" />
                </div>
                <h3 className="text-3xl font-black text-purple-600 mb-3">For Brands</h3>
                <p className="text-gray-600 text-lg">Launch campaigns that drive real results and measurable ROI</p>
              </div>

              <div className="space-y-6">
                {[
                  {
                    step: "01",
                    title: "Create Your Campaign",
                    description: "Define your goals, target audience, and budget with our AI-powered campaign builder",
                    features: ["Smart audience targeting", "Budget optimization", "Content guidelines"],
                  },
                  {
                    step: "02",
                    title: "Discover Perfect Creators",
                    description: "Browse verified creators or let our AI match you with the perfect influencers",
                    features: ["Advanced filtering", "Performance analytics", "Verified profiles"],
                  },
                  {
                    step: "03",
                    title: "Launch & Track Results",
                    description: "Monitor campaign performance in real-time with detailed analytics and insights",
                    features: ["Real-time tracking", "ROI measurement", "Performance reports"],
                  },
                ].map((item, index) => (
                  <div key={index} className="flex space-x-4 group">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
                        {item.step}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                      <p className="text-gray-600 mb-3">{item.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {item.features.map((feature, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* For Creators */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-xl border border-teal-100/50 hover:shadow-2xl transition-all duration-500">
              <div className="text-center mb-10">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-teal-100 via-green-100 to-emerald-100 rounded-3xl flex items-center justify-center shadow-lg">
                  <Users className="h-10 w-10 text-teal-600" />
                </div>
                <h3 className="text-3xl font-black text-teal-600 mb-3">For Creators</h3>
                <p className="text-gray-600 text-lg">Monetize your influence and grow your personal brand</p>
              </div>

              <div className="space-y-6">
                {[
                  {
                    step: "01",
                    title: "Build Your Profile",
                    description:
                      "Showcase your content, audience, and expertise with our comprehensive profile builder",
                    features: ["Portfolio showcase", "Analytics integration", "Verification badges"],
                  },
                  {
                    step: "02",
                    title: "Apply to Campaigns",
                    description: "Browse relevant campaigns and apply with personalized proposals",
                    features: ["Smart matching", "Proposal templates", "Application tracking"],
                  },
                  {
                    step: "03",
                    title: "Create & Get Paid",
                    description: "Deliver amazing content and receive secure payments upon completion",
                    features: ["Content approval", "Milestone payments", "Performance bonuses"],
                  },
                ].map((item, index) => (
                  <div key={index} className="flex space-x-4 group">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-r from-teal-600 to-green-600 text-white rounded-xl flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
                        {item.step}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                      <p className="text-gray-600 mb-3">{item.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {item.features.map((feature, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-blue-100 text-blue-700">Platform Features</Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Everything You Need to Succeed</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Powerful tools and features designed to maximize your influencer marketing success
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: BarChart3,
                title: "Advanced Analytics",
                description: "Track performance, ROI, and engagement with detailed insights and reports",
                features: ["Real-time tracking", "Custom dashboards", "Export reports", "Performance predictions"],
                color: "purple",
              },
              {
                icon: Shield,
                title: "Secure Payments",
                description: "Safe and secure payment processing with escrow protection for all parties",
                features: ["Escrow protection", "Multiple payment methods", "Instant payouts", "Transaction history"],
                color: "green",
              },
              {
                icon: MessageSquare,
                title: "Smart Matching",
                description: "AI-powered algorithm matches brands with the perfect creators for their campaigns",
                features: ["AI recommendations", "Audience analysis", "Performance scoring", "Custom filters"],
                color: "blue",
              },
              {
                icon: Zap,
                title: "Campaign Management",
                description: "Streamlined tools to create, manage, and optimize your influencer campaigns",
                features: ["Campaign builder", "Content approval", "Milestone tracking", "Team collaboration"],
                color: "orange",
              },
              {
                icon: Users,
                title: "Creator Network",
                description: "Access to thousands of verified creators across all niches and platforms",
                features: ["Verified profiles", "Quality scoring", "Niche expertise", "Global reach"],
                color: "teal",
              },
              {
                icon: Award,
                title: "Quality Assurance",
                description: "Rigorous vetting process ensures only high-quality creators and content",
                features: ["Profile verification", "Content review", "Performance monitoring", "Quality scores"],
                color: "pink",
              },
            ].map((feature, index) => (
              <Card
                key={index}
                className="hover:shadow-2xl transition-all duration-300 group border-0 shadow-lg overflow-hidden"
              >
                <CardHeader className="text-center pb-4">
                  <div
                    className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-${feature.color}-100 to-${feature.color}-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg`}
                  >
                    <feature.icon className={`h-8 w-8 text-${feature.color}-600`} />
                  </div>
                  <CardTitle className="text-xl font-bold">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-gray-600 text-center">{feature.description}</p>
                  <div className="space-y-2">
                    {feature.features.map((item, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-sm">
                        <CheckCircle className={`h-4 w-4 text-${feature.color}-600`} />
                        <span className="text-gray-600">{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-20 px-4 bg-white">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <Badge className="mb-4 bg-yellow-100 text-yellow-700">Client Stories</Badge>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">What Our Community Says</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Real feedback from brands and creators who've achieved success with Sponza
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.slice(0, 6).map((testimonial) => (
                <Card
                  key={testimonial._id}
                  className="hover:shadow-2xl transition-all duration-300 group border-0 shadow-lg"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < (testimonial.rating || 5) ? "text-yellow-400 fill-current" : "text-gray-300"
                          }`}
                        />
                      ))}
                      <Badge
                        variant="outline"
                        className={`ml-2 text-xs ${
                          testimonial.type === "brand"
                            ? "text-purple-600 border-purple-200"
                            : "text-teal-600 border-teal-200"
                        }`}
                      >
                        {testimonial.type === "brand" ? "Brand" : "Creator"}
                      </Badge>
                    </div>

                    <div className="relative mb-6">
                      <Quote className="absolute -top-2 -left-2 h-8 w-8 text-gray-200" />
                      <p className="text-gray-700 italic pl-6 leading-relaxed">{testimonial.content}</p>
                    </div>

                    <div className="flex items-center space-x-3 mb-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={testimonial.avatar || "/placeholder.svg"} />
                        <AvatarFallback className="bg-gradient-to-r from-purple-400 to-blue-400 text-white font-bold">
                          {testimonial.name?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-semibold">{testimonial.name}</div>
                        <div className="text-sm text-gray-600">
                          {testimonial.role} at {testimonial.company}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Campaign Type:</span>
                        <Badge variant="secondary" className="text-xs">
                          {testimonial.campaignType}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Results Achieved:</span>
                        <span className="font-semibold text-green-600">{testimonial.results}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing */}
      <section className="py-20 px-4 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-green-100 text-green-700">Simple Pricing</Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Choose Your Plan</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Transparent pricing with no hidden fees. Start free and scale as you grow
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                name: "Starter",
                price: "Free",
                period: "forever",
                description: "Perfect for getting started",
                features: [
                  "Up to 3 campaigns per month",
                  "Basic analytics",
                  "Email support",
                  "Creator discovery",
                  "Standard payment processing",
                ],
                cta: "Get Started Free",
                popular: false,
                link: "/auth/register?plan=starter",
              },
              {
                name: "Professional",
                price: "₹2,999",
                period: "per month",
                description: "For growing businesses",
                features: [
                  "Unlimited campaigns",
                  "Advanced analytics & reporting",
                  "Priority support",
                  "AI-powered matching",
                  "Custom campaign templates",
                  "Team collaboration tools",
                  "Performance insights",
                ],
                cta: "Start Free Trial",
                popular: true,
                link: "/auth/register?plan=professional",
              },
              {
                name: "Enterprise",
                price: "Custom",
                period: "pricing",
                description: "For large organizations",
                features: [
                  "Everything in Professional",
                  "Dedicated account manager",
                  "Custom integrations",
                  "White-label solutions",
                  "Advanced security features",
                  "Custom reporting",
                  "SLA guarantee",
                ],
                cta: "Contact Sales",
                popular: false,
                link: "/contact",
              },
            ].map((plan, index) => (
              <Card
                key={index}
                className={`relative hover:shadow-2xl transition-all duration-300 border-0 shadow-lg ${
                  plan.popular ? "ring-2 ring-purple-600 scale-105" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2">
                      <Crown className="h-4 w-4 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-8 pt-8">
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.period && <span className="text-gray-600 ml-2">/{plan.period}</span>}
                  </div>
                  <CardDescription className="mt-2">{plan.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center space-x-3">
                        <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <Link href={plan.link}>
                    <Button
                      className={`w-full py-6 text-lg font-semibold ${
                        plan.popular
                          ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                          : "bg-gray-900 hover:bg-gray-800"
                      }`}
                    >
                      {plan.cta}
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>

                  <div className="text-center text-sm text-gray-600">
                    {plan.name === "Professional" && (
                      <>
                        <div className="flex items-center justify-center space-x-2 mb-2">
                          <Shield className="h-4 w-4 text-green-600" />
                          <span>14-day free trial</span>
                        </div>
                        <div>No credit card required</div>
                      </>
                    )}
                    {plan.name === "Starter" && <div>No credit card required</div>}
                    {plan.name === "Enterprise" && <div>Custom solutions available</div>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">All plans include our core features and 24/7 support</p>
            <div className="flex justify-center items-center space-x-8 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-green-600" />
                <span>Secure payments</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="h-4 w-4 text-yellow-600" />
                <span>Quality guarantee</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <span>24/7 support</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
