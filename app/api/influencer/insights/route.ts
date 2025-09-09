import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Application } from "@/lib/models/application"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { Campaign } from "@/lib/models/campaign"

// GET /api/influencer/insights - Get AI insights
export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "influencer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get influencer data
    const profile = await InfluencerProfile.findOne({ userId: decoded.userId })
    const applications = await Application.find({ influencerId: decoded.userId }).populate("campaignId")

    // Get trending campaigns for trend alerts
    const trendingCampaigns = await Campaign.find({
      status: "published",
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Last 7 days
    })
      .sort({ createdAt: -1 })
      .limit(5)

    // Generate engagement tips
    const engagementTips = [
      "Post consistently to maintain audience engagement",
      "Use trending hashtags relevant to your niche",
      "Engage with your audience through comments and stories",
      "Share behind-the-scenes content to build authenticity",
      "Collaborate with other influencers in your niche",
      "Post at optimal times when your audience is most active",
      "Use high-quality visuals and compelling captions",
      "Share user-generated content to build community",
    ]

    // Profile optimization suggestions
    const profileOptimization = []

    if (!profile?.bio || profile.bio.length < 50) {
      profileOptimization.push({
        area: "Bio",
        current: profile?.bio?.length || 0,
        target: 150,
        suggestion: "Write a compelling bio that showcases your personality and expertise",
      })
    }

    if (!profile?.socialMediaStats || profile.socialMediaStats.length < 2) {
      profileOptimization.push({
        area: "Social Media",
        current: profile?.socialMediaStats?.length || 0,
        target: 3,
        suggestion: "Connect more social media platforms to increase your reach",
      })
    }

    if (!profile?.niche || profile.niche.length === 0) {
      profileOptimization.push({
        area: "Niche Selection",
        current: profile?.niche?.length || 0,
        target: 3,
        suggestion: "Select your niche areas to get better campaign matches",
      })
    }

    // Campaign success metrics
    const successfulApplications = applications.filter((app) => app.status === "accepted" || app.status === "completed")
    const campaignSuccessMetrics = {
      totalApplications: applications.length,
      successfulApplications: successfulApplications.length,
      successRate:
        applications.length > 0 ? Math.round((successfulApplications.length / applications.length) * 100) : 0,
      averageResponseTime: "2-3 days", // This could be calculated from actual data
      topPerformingNiches: profile?.niche || [],
    }

    // Trend alerts
    const trendAlerts = [
      "Sustainability campaigns are trending this month",
      "Video content is getting 3x more engagement",
      "Micro-influencers are in high demand for authentic partnerships",
      "Live streaming campaigns are showing great results",
    ]

    // Performance trends (mock data - you can calculate from actual data)
    const performanceTrends = {
      engagement: {
        current:
          profile?.socialMediaStats?.reduce((avg: number, stat: any) => avg + (stat.engagementRate || 0), 0) /
            (profile?.socialMediaStats?.length || 1) || 0,
        trend: "up",
        change: 12,
      },
      applications: {
        current: applications.filter((app) => {
          const appDate = new Date(app.createdAt)
          const currentMonth = new Date().getMonth()
          return appDate.getMonth() === currentMonth
        }).length,
        trend: "up",
        change: 8,
      },
    }

    // Best posting times (mock data - you can integrate with social media APIs)
    const bestPostingTimes = {
      weekdays: ["9:00 AM", "1:00 PM", "7:00 PM"],
      weekends: ["11:00 AM", "3:00 PM", "8:00 PM"],
      timezone: "IST",
    }

    // Content recommendations
    const contentRecommendations = [
      "Create tutorial content related to your niche",
      "Share product reviews and honest opinions",
      "Post lifestyle content that resonates with your audience",
      "Create before/after transformation content",
      "Share tips and tricks in your area of expertise",
      "Post interactive content like polls and Q&As",
    ]

    return NextResponse.json({
      engagementTips,
      profileOptimization,
      campaignSuccessMetrics,
      trendAlerts,
      performanceTrends,
      bestPostingTimes,
      contentRecommendations,
    })
  } catch (error) {
    console.error("Get influencer insights error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
