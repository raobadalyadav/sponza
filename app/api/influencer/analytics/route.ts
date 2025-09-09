import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Application } from "@/lib/models/application"
import { Transaction } from "@/lib/models/transaction"
import { InfluencerProfile } from "@/lib/models/influencer-profile"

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

    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "30" // days

    const startDate = new Date()
    startDate.setDate(startDate.getDate() - Number.parseInt(period))

    // Get influencer profile
    const profile = await InfluencerProfile.findOne({ userId: decoded.userId })

    // Get applications data
    const applications = await Application.find({ influencerId: decoded.userId })
    const recentApplications = await Application.find({
      influencerId: decoded.userId,
      createdAt: { $gte: startDate },
    }).populate("campaignId", "title budget")

    // Get earnings data
    const transactions = await Transaction.find({
      userId: decoded.userId,
      type: "campaign_payment",
      status: "completed",
    })

    const recentTransactions = await Transaction.find({
      userId: decoded.userId,
      type: "campaign_payment",
      status: "completed",
      createdAt: { $gte: startDate },
    })

    // Calculate metrics
    const totalEarnings = transactions.reduce((sum, t) => sum + t.amount, 0)
    const periodEarnings = recentTransactions.reduce((sum, t) => sum + t.amount, 0)

    const applicationStats = {
      total: applications.length,
      accepted: applications.filter((a) => a.status === "accepted").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
      pending: applications.filter((a) => a.status === "applied").length,
      completed: applications.filter((a) => a.status === "completed").length,
    }

    const successRate = applicationStats.total > 0 ? (applicationStats.accepted / applicationStats.total) * 100 : 0

    // Social media growth (mock data - in real app, you'd track this)
    const socialMediaGrowth =
      profile?.socialMediaStats.map((stat) => ({
        platform: stat.platform,
        followers: stat.followers,
        engagementRate: stat.engagementRate,
        growth: Math.floor(Math.random() * 10) + 1, // Mock growth percentage
      })) || []

    // Earnings by month (last 6 months)
    const earningsByMonth = []
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date()
      monthStart.setMonth(monthStart.getMonth() - i)
      monthStart.setDate(1)
      monthStart.setHours(0, 0, 0, 0)

      const monthEnd = new Date(monthStart)
      monthEnd.setMonth(monthEnd.getMonth() + 1)

      const monthTransactions = transactions.filter((t) => t.createdAt >= monthStart && t.createdAt < monthEnd)

      const monthEarnings = monthTransactions.reduce((sum, t) => sum + t.amount, 0)

      earningsByMonth.push({
        month: monthStart.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        earnings: monthEarnings,
        campaigns: monthTransactions.length,
      })
    }

    // Top performing campaigns
    const topCampaigns = applications
      .filter((a) => a.status === "completed")
      .sort((a, b) => (b.pricing || 0) - (a.pricing || 0))
      .slice(0, 5)
      .map((a) => ({
        campaignTitle: a.campaignId?.title || "Unknown Campaign",
        earnings: a.pricing || 0,
        completedAt: a.updatedAt,
      }))

    return NextResponse.json({
      overview: {
        totalEarnings,
        periodEarnings,
        totalCampaigns: applicationStats.completed,
        successRate: Math.round(successRate),
        averageRating: profile?.averageRating || 0,
        totalFollowers: profile?.socialMediaStats.reduce((sum, stat) => sum + stat.followers, 0) || 0,
      },
      applicationStats,
      socialMediaGrowth,
      earningsByMonth,
      topCampaigns,
      recentActivity: recentApplications.slice(0, 10),
    })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
