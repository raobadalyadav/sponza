import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Campaign } from "@/lib/models/campaign"
import { Application } from "@/lib/models/application"
import { Transaction } from "@/lib/models/transaction"
import { Wallet } from "@/lib/models/wallet"
import { InfluencerProfile } from "@/lib/models/influencer-profile"

// GET /api/influencer/dashboard - Get influencer dashboard data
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

    // Get influencer profile
    const profile = await InfluencerProfile.findOne({ userId: decoded.userId })

    // Get applications with populated campaign and brand data
    const applications = await Application.find({ influencerId: decoded.userId })
      .populate({
        path: "campaignId",
        populate: {
          path: "brandId",
          select: "name email",
        },
      })
      .sort({ createdAt: -1 })
      .limit(10)

    // Get wallet
    const wallet = await Wallet.findOne({ userId: decoded.userId })

    // Get recent transactions
    const recentTransactions = await Transaction.find({ userId: decoded.userId }).sort({ createdAt: -1 }).limit(5)

    // Calculate application stats
    const totalApplications = applications.length
    const acceptedApplications = applications.filter((app) => app.status === "accepted").length
    const completedApplications = applications.filter((app) => app.status === "completed").length
    const pendingApplications = applications.filter((app) => app.status === "applied").length
    const rejectedApplications = applications.filter((app) => app.status === "rejected").length
    const successRate = totalApplications > 0 ? Math.round((acceptedApplications / totalApplications) * 100) : 0

    // Calculate earnings
    const totalEarnings = recentTransactions
      .filter((t) => t.type === "campaign_payment" && t.status === "completed")
      .reduce((sum, t) => sum + t.amount, 0)

    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    const thisMonthEarnings = recentTransactions
      .filter(
        (t) =>
          t.type === "campaign_payment" &&
          t.status === "completed" &&
          new Date(t.createdAt).getMonth() === currentMonth &&
          new Date(t.createdAt).getFullYear() === currentYear,
      )
      .reduce((sum, t) => sum + t.amount, 0)

    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear
    const lastMonthEarnings = recentTransactions
      .filter(
        (t) =>
          t.type === "campaign_payment" &&
          t.status === "completed" &&
          new Date(t.createdAt).getMonth() === lastMonth &&
          new Date(t.createdAt).getFullYear() === lastMonthYear,
      )
      .reduce((sum, t) => sum + t.amount, 0)

    const earningsChange =
      lastMonthEarnings > 0
        ? Math.round(((thisMonthEarnings - lastMonthEarnings) / lastMonthEarnings) * 100)
        : thisMonthEarnings > 0
          ? 100
          : 0

    const pendingEarnings = recentTransactions
      .filter((t) => t.type === "campaign_payment" && t.status === "pending")
      .reduce((sum, t) => sum + t.amount, 0)

    // Get available campaigns (recommendations)
    const availableCampaigns = await Campaign.find({
      status: "published",
      "timeline.endDate": { $gte: new Date() },
    })
      .populate("brandId", "name email")
      .sort({ createdAt: -1 })
      .limit(6)

    // Calculate performance metrics
    const totalFollowers =
      profile?.socialMediaStats?.reduce((sum: number, stat: { followers: number }) => sum + (stat.followers || 0), 0) ||
      0

    const avgEngagement =
      profile?.socialMediaStats?.length > 0
        ? profile.socialMediaStats.reduce(
            (sum: number, stat: { engagementRate: number }) => sum + (stat.engagementRate || 0),
            0,
          ) / profile.socialMediaStats.length
        : 0

    // Get active campaigns count
    const activeCampaigns = applications.filter(
      (app) => app.status === "accepted" || app.status === "in_progress",
    ).length

    const dashboardData = {
      stats: {
        totalEarnings,
        thisMonthEarnings,
        earningsChange,
        pendingEarnings,
        currentBalance: wallet?.balance || 0,
        activeCampaigns,
        totalFollowers,
        avgEngagement: Number(avgEngagement.toFixed(1)),
        profileRating: profile?.averageRating || 0,
        totalReviews: profile?.totalReviews || 0,
      },
      applications: {
        total: totalApplications,
        pending: pendingApplications,
        accepted: acceptedApplications,
        rejected: rejectedApplications,
        completed: completedApplications,
        successRate,
      },
      recentApplications: applications.slice(0, 5),
      recentTransactions,
      availableCampaigns,
      profile: {
        isComplete: !!(profile?.bio && profile?.location && profile?.niche?.length > 0),
        availabilityStatus: profile?.availabilityStatus || "available",
        niche: profile?.niche || [],
        socialMediaStats: profile?.socialMediaStats || [],
      },
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error("Get influencer dashboard error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
