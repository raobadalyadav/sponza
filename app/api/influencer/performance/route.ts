import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Application } from "@/lib/models/application"
import { Transaction } from "@/lib/models/transaction"
import { InfluencerProfile } from "@/lib/models/influencer-profile"

// GET /api/influencer/performance - Get influencer performance data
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

    // Get applications for performance metrics
    const applications = await Application.find({ influencerId: decoded.userId })
      .populate("campaignId")
      .sort({ createdAt: -1 })

    // Get transactions for earnings data
    const transactions = await Transaction.find({ userId: decoded.userId }).sort({ createdAt: -1 })

    // Get profile for social media stats
    const profile = await InfluencerProfile.findOne({ userId: decoded.userId })

    // Calculate performance snapshot
    const snapshot = {
      totalApplications: applications.length,
      acceptedApplications: applications.filter((app) => app.status === "accepted").length,
      completedCampaigns: applications.filter((app) => app.status === "completed").length,
      totalEarnings: transactions
        .filter((t) => t.type === "campaign_payment" && t.status === "completed")
        .reduce((sum, t) => sum + t.amount, 0),
      avgRating: profile?.averageRating || 0,
      totalReviews: profile?.totalReviews || 0,
    }

    // Calculate monthly performance for the last 6 months
    const monthlyData = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const month = date.getMonth()
      const year = date.getFullYear()

      const monthApplications = applications.filter((app) => {
        const appDate = new Date(app.createdAt)
        return appDate.getMonth() === month && appDate.getFullYear() === year
      })

      const monthEarnings = transactions
        .filter((t) => {
          const transDate = new Date(t.createdAt)
          return (
            transDate.getMonth() === month &&
            transDate.getFullYear() === year &&
            t.type === "campaign_payment" &&
            t.status === "completed"
          )
        })
        .reduce((sum, t) => sum + t.amount, 0)

      monthlyData.push({
        month: date.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        applications: monthApplications.length,
        accepted: monthApplications.filter((app) => app.status === "accepted").length,
        earnings: monthEarnings,
      })
    }

    const performanceData = {
      snapshot,
      applications: {
        total: applications.length,
        byStatus: {
          applied: applications.filter((app) => app.status === "applied").length,
          accepted: applications.filter((app) => app.status === "accepted").length,
          rejected: applications.filter((app) => app.status === "rejected").length,
          completed: applications.filter((app) => app.status === "completed").length,
        },
        monthlyData,
      },
      socialMedia: profile?.socialMediaStats || [],
      recentTransactions: transactions.slice(0, 10),
      activeCampaignsList: applications
        .filter((app) => app.status === "accepted" || app.status === "in_progress")
        .slice(0, 5),
    }

    return NextResponse.json(performanceData)
  } catch (error) {
    console.error("Get influencer performance error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
