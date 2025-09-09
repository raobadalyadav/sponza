"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatNumber, formatCurrency } from "@/lib/utils"  
import {
  Users,
  Target,
  Award,
  Globe,
  Heart,
  Zap,
  Shield,
  TrendingUp,
  Mail,
  Linkedin,
  Twitter,
  Github,
  ArrowRight,
  Building,
  Rocket,
  Lightbulb,
  Handshake,
} from "lucide-react"
import Link from "next/link"

interface CompanyStats {
  foundedYear: number
  totalUsers: number
  totalCampaigns: number
  countriesServed: number
  teamSize: number
  totalRevenue: number
}

interface TeamMember {
  name: string
  role: string
  bio: string
  image?: string
  linkedin?: string
  twitter?: string
  github?: string
}

export default function AboutPage() {
  const [stats, setStats] = useState<CompanyStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCompanyStats()
  }, [])

  const fetchCompanyStats = async () => {
    try {
      const response = await fetch("/api/public/company-stats")
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Failed to fetch company stats:", error)
    } finally {
      setLoading(false)
    }
  }



  const teamMembers: TeamMember[] = [
    {
      name: "Arjun Sharma",
      role: "CEO & Co-Founder",
      bio: "Former VP at Flipkart with 12+ years in digital marketing. Passionate about connecting brands with authentic creators.",
      linkedin: "https://linkedin.com/in/arjunsharma",
      twitter: "https://twitter.com/arjunsharma",
    },
    {
      name: "Priya Patel",
      role: "CTO & Co-Founder",
      bio: "Ex-Google engineer with expertise in AI/ML. Leading our technology vision and product development.",
      linkedin: "https://linkedin.com/in/priyapatel",
      github: "https://github.com/priyapatel",
    },
    {
      name: "Rahul Gupta",
      role: "Head of Growth",
      bio: "Growth marketing expert who scaled multiple startups from 0 to millions of users. Drives our expansion strategy.",
      linkedin: "https://linkedin.com/in/rahulgupta",
      twitter: "https://twitter.com/rahulgupta",
    },
    {
      name: "Sneha Reddy",
      role: "Head of Creator Relations",
      bio: "Former influencer turned business leader. Ensures our creators have the best experience on the platform.",
      linkedin: "https://linkedin.com/in/snehareddy",
      twitter: "https://twitter.com/snehareddy",
    },
    {
      name: "Vikram Singh",
      role: "Head of Engineering",
      bio: "Full-stack architect with 10+ years building scalable platforms. Leads our technical team and infrastructure.",
      linkedin: "https://linkedin.com/in/vikramsingh",
      github: "https://github.com/vikramsingh",
    },
    {
      name: "Anita Joshi",
      role: "Head of Design",
      bio: "Award-winning UX designer focused on creating intuitive experiences that delight users and drive results.",
      linkedin: "https://linkedin.com/in/anitajoshi",
      twitter: "https://twitter.com/anitajoshi",
    },
  ]

  const milestones = [
    {
      year: "2021",
      title: "Company Founded",
      description: "Started with a vision to democratize influencer marketing in India",
      icon: Rocket,
    },
    {
      year: "2022",
      title: "First 1000 Users",
      description: "Reached our first milestone with 1000 active creators and brands",
      icon: Users,
    },
    {
      year: "2022",
      title: "Series A Funding",
      description: "Raised ₹25 Crores in Series A funding led by Sequoia Capital",
      icon: TrendingUp,
    },
    {
      year: "2023",
      title: "AI Platform Launch",
      description: "Launched our AI-powered matching system with 99% accuracy",
      icon: Zap,
    },
    {
      year: "2023",
      title: "10K+ Campaigns",
      description: "Successfully managed over 10,000 influencer marketing campaigns",
      icon: Target,
    },
    {
      year: "2024",
      title: "Global Expansion",
      description: "Expanded to Southeast Asia and Middle East markets",
      icon: Globe,
    },
  ]

  const values = [
    {
      icon: Heart,
      title: "Authenticity First",
      description:
        "We believe in genuine connections between brands and creators, fostering authentic storytelling that resonates with audiences.",
    },
    {
      icon: Shield,
      title: "Trust & Transparency",
      description:
        "Building trust through transparent processes, secure payments, and honest communication between all parties.",
    },
    {
      icon: Lightbulb,
      title: "Innovation",
      description:
        "Continuously pushing boundaries with cutting-edge technology to solve real problems in influencer marketing.",
    },
    {
      icon: Handshake,
      title: "Partnership",
      description:
        "We're not just a platform - we're partners in your success, providing support and guidance every step of the way.",
    },
    {
      icon: Award,
      title: "Excellence",
      description:
        "Committed to delivering exceptional results and experiences that exceed expectations for brands and creators.",
    },
    {
      icon: Users,
      title: "Community",
      description:
        "Building a thriving community where creators and brands can grow together and achieve mutual success.",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16 md:mb-20 relative">
            {/* Animated Background Elements */}
            <div className="absolute top-10 left-10 w-48 md:w-72 h-48 md:h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
            <div className="absolute top-20 right-10 w-48 md:w-72 h-48 md:h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
            
            <div className="relative z-10">
              <Badge className="mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 hover:from-purple-200 hover:to-blue-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
                About Sponza
              </Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-tight">
                Revolutionizing Influencer
                <br />
                Marketing in India
              </h1>
              <p className="text-lg md:text-xl text-gray-600 max-w-4xl mx-auto mb-8 leading-relaxed px-4">
                We're on a mission to democratize influencer marketing by connecting authentic creators with
                forward-thinking brands through cutting-edge technology and human-centered design.
              </p>

              {/* Company Stats */}
              {!loading && stats && (
                <div className="bg-white/60 backdrop-blur-sm rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-xl max-w-6xl mx-auto mb-12">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
                    <div className="text-center group">
                      <div className="text-2xl md:text-3xl font-bold text-purple-600 mb-2 group-hover:scale-110 transition-transform">
                        {stats.foundedYear}
                      </div>
                      <div className="text-xs md:text-sm text-gray-600">Founded</div>
                    </div>
                    <div className="text-center group">
                      <div className="text-2xl md:text-3xl font-bold text-blue-600 mb-2 group-hover:scale-110 transition-transform">
                        {formatNumber(stats.totalUsers)}+
                      </div>
                      <div className="text-xs md:text-sm text-gray-600">Active Users</div>
                    </div>
                    <div className="text-center group">
                      <div className="text-2xl md:text-3xl font-bold text-teal-600 mb-2 group-hover:scale-110 transition-transform">
                        {formatNumber(stats.totalCampaigns)}+
                      </div>
                      <div className="text-xs md:text-sm text-gray-600">Campaigns</div>
                    </div>
                    <div className="text-center group">
                      <div className="text-2xl md:text-3xl font-bold text-green-600 mb-2 group-hover:scale-110 transition-transform">
                        {stats.countriesServed}+
                      </div>
                      <div className="text-xs md:text-sm text-gray-600">Countries</div>
                    </div>
                    <div className="text-center group">
                      <div className="text-2xl md:text-3xl font-bold text-orange-600 mb-2 group-hover:scale-110 transition-transform">
                        {stats.teamSize}+
                      </div>
                      <div className="text-xs md:text-sm text-gray-600">Team Members</div>
                    </div>
                    <div className="text-center group col-span-2 lg:col-span-1">
                      <div className="text-2xl md:text-3xl font-bold text-pink-600 mb-2 group-hover:scale-110 transition-transform">
                        {formatCurrency(stats.totalRevenue)}+
                      </div>
                      <div className="text-xs md:text-sm text-gray-600">Creator Earnings</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Our Story */}
          <section className="mb-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge className="mb-4 bg-blue-100 text-blue-700">Our Story</Badge>
                <h2 className="text-3xl md:text-4xl font-bold mb-6">From Idea to India's Leading Platform</h2>
                <div className="space-y-4 text-gray-600 leading-relaxed">
                  <p>
                    Sponza was born out of frustration with the traditional influencer marketing landscape. Our
                    founders, having worked at companies like Flipkart and Google, witnessed firsthand how brands
                    struggled to find authentic creators, while talented influencers remained undiscovered.
                  </p>
                  <p>
                    In 2021, we set out to solve this problem by building India's most advanced influencer marketing
                    platform. Using AI and machine learning, we created a system that matches brands with creators based
                    on deep compatibility analysis, not just follower counts.
                  </p>
                  <p>
                    Today, we're proud to be the trusted partner for thousands of brands and creators across India and
                    beyond, facilitating authentic partnerships that drive real business results and meaningful creator
                    growth.
                  </p>
                </div>
                <div className="mt-8">
                  <Link href="/contact">
                    <Button
                      size="lg"
                      className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    >
                      Get in Touch
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-square bg-gradient-to-br from-purple-100 to-blue-100 rounded-3xl flex items-center justify-center">
                  <div className="text-center">
                    <Building className="h-24 w-24 text-purple-600 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Our Mission</h3>
                    <p className="text-gray-600 max-w-xs">
                      Empowering authentic connections between brands and creators through technology
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Our Values */}
          <section className="mb-16 md:mb-20">
            <div className="text-center mb-12 md:mb-16">
              <Badge className="mb-4 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 hover:from-green-200 hover:to-emerald-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
                Our Values
              </Badge>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">What Drives Us Every Day</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
                Our core values shape everything we do, from product development to customer relationships
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {values.map((value, index) => {
                const IconComponent = value.icon
                return (
                  <Card key={index} className="hover:shadow-xl transition-all duration-300 group border-0 shadow-lg bg-white/60 backdrop-blur-sm hover:-translate-y-1">
                    <CardHeader className="p-4 md:p-6">
                      <div className="w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform mb-4 shadow-lg">
                        <IconComponent className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
                      </div>
                      <CardTitle className="text-lg md:text-xl">{value.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 md:p-6 pt-0">
                      <CardDescription className="text-sm md:text-base leading-relaxed text-gray-600">{value.description}</CardDescription>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>

          {/* Timeline */}
          <section className="mb-20">
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-orange-100 text-orange-700">Our Journey</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Key Milestones</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                From startup to India's leading influencer marketing platform
              </p>
            </div>

            <div className="relative">
              <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-purple-200 to-blue-200 rounded-full"></div>
              <div className="space-y-12">
                {milestones.map((milestone, index) => {
                  const IconComponent = milestone.icon
                  return (
                    <div
                      key={index}
                      className={`flex items-center ${index % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}
                    >
                      <div className={`w-1/2 ${index % 2 === 0 ? "pr-8 text-right" : "pl-8 text-left"}`}>
                        <Card className="hover:shadow-lg transition-shadow">
                          <CardHeader>
                            <div
                              className={`flex items-center ${index % 2 === 0 ? "justify-end" : "justify-start"} mb-2`}
                            >
                              <Badge variant="outline" className="text-sm font-semibold">
                                {milestone.year}
                              </Badge>
                            </div>
                            <CardTitle className="text-xl">{milestone.title}</CardTitle>
                            <CardDescription className="text-base">{milestone.description}</CardDescription>
                          </CardHeader>
                        </Card>
                      </div>
                      <div className="relative z-10 flex items-center justify-center w-16 h-16 bg-white border-4 border-purple-200 rounded-full shadow-lg">
                        <IconComponent className="h-8 w-8 text-purple-600" />
                      </div>
                      <div className="w-1/2"></div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Team Section */}
          <section className="mb-16 md:mb-20">
            <div className="text-center mb-12 md:mb-16">
              <Badge className="mb-4 bg-gradient-to-r from-teal-100 to-cyan-100 text-teal-700 hover:from-teal-200 hover:to-cyan-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
                Our Team
              </Badge>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">Meet the People Behind Sponza</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
                A diverse team of passionate individuals working together to revolutionize influencer marketing
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {teamMembers.map((member, index) => (
                <Card key={index} className="hover:shadow-xl transition-all duration-300 group text-center border-0 shadow-lg bg-white/60 backdrop-blur-sm hover:-translate-y-1">
                  <CardHeader className="p-4 md:p-6">
                    <Avatar className="h-20 md:h-24 w-20 md:w-24 mx-auto mb-4 border-4 border-white shadow-lg group-hover:scale-110 transition-transform">
                      <AvatarImage src={member.image || "/placeholder.svg"} />
                      <AvatarFallback className="bg-gradient-to-r from-purple-400 to-blue-400 text-white text-lg md:text-xl font-bold">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <CardTitle className="text-lg md:text-xl">{member.name}</CardTitle>
                    <Badge variant="secondary" className="mb-3 bg-purple-100 text-purple-700 hover:bg-purple-200">
                      {member.role}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6 pt-0">
                    <CardDescription className="text-sm md:text-base leading-relaxed mb-4 text-gray-600">{member.bio}</CardDescription>
                    <div className="flex justify-center space-x-2 md:space-x-3">
                      {member.linkedin && (
                        <Link href={member.linkedin} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="outline" className="p-2 bg-white/50 border-gray-200 hover:bg-blue-50 hover:border-blue-300">
                            <Linkedin className="h-3 md:h-4 w-3 md:w-4" />
                          </Button>
                        </Link>
                      )}
                      {member.twitter && (
                        <Link href={member.twitter} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="outline" className="p-2 bg-white/50 border-gray-200 hover:bg-blue-50 hover:border-blue-300">
                            <Twitter className="h-3 md:h-4 w-3 md:w-4" />
                          </Button>
                        </Link>
                      )}
                      {member.github && (
                        <Link href={member.github} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="outline" className="p-2 bg-white/50 border-gray-200 hover:bg-gray-50 hover:border-gray-300">
                            <Github className="h-3 md:h-4 w-3 md:w-4" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Join Us Section */}
          <section className="py-12 md:py-16 px-6 md:px-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl md:rounded-3xl text-white text-center shadow-2xl">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">Join Our Mission</h2>
              <p className="text-base md:text-xl mb-8 opacity-90 leading-relaxed">
                We're always looking for talented individuals who share our passion for innovation and authentic
                connections.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/careers">
                  <Button size="lg" className="w-full sm:w-auto bg-white text-purple-600 hover:bg-gray-100 shadow-lg hover:shadow-xl transition-all duration-200">
                    <Users className="mr-2 h-4 md:h-5 w-4 md:w-5" />
                    View Open Positions
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto border-2 border-white text-white hover:bg-white hover:text-purple-600 bg-transparent shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <Mail className="mr-2 h-4 md:h-5 w-4 md:w-5" />
                    Get in Touch
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
