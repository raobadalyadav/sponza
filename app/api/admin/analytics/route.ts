import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import {User} from "@/lib/models/user"
import {Campaign} from "@/lib/models/campaign"
import {Application} from "@/lib/models/application"
import {Transaction} from "@/lib/models/transaction"
import {AdminLog} from "@/lib/models/admin-log"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    // Verify admin authentication
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const user = await User.findById(decoded.userId)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const timeRange = searchParams.get("timeRange") || "30d"

    // Calculate date range
    const now = new Date()
    const startDate = new Date()

    switch (timeRange) {
      case "7d":
        startDate.setDate(now.getDate() - 7)
        break
      case "30d":
        startDate.setDate(now.getDate() - 30)
        break
      case "90d":
        startDate.setDate(now.getDate() - 90)
        break
      case "1y":
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate.setDate(now.getDate() - 30)
    }

    // Get analytics data
    const [
      totalUsers,
      newUsers,
      totalCampaigns,
      activeCampaigns,
      totalApplications,
      pendingApplications,
      totalRevenue,
      recentTransactions,
      userGrowth,
      campaignStats,
      platformMetrics,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startDate } }),
      Campaign.countDocuments(),
      Campaign.countDocuments({ status: { $in: ["published", "in-progress"] } }),
      Application.countDocuments(),
      Application.countDocuments({ status: "applied" }),
      Transaction.aggregate([
        { $match: { type: "platform_fee", createdAt: { $gte: startDate } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Transaction.find({ createdAt: { $gte: startDate } })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate("userId", "name email"),
      User.aggregate([
        {
          $match: { createdAt: { $gte: startDate } },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
              day: { $dayOfMonth: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
      ]),
      Campaign.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            totalBudget: { $sum: "$budget" },
          },
        },
      ]),
      User.aggregate([
        {
          $group: {
            _id: "$role",
            count: { $sum: 1 },
          },
        },
      ]),
    ])

    // Log admin action
    await AdminLog.create({
      adminId: user._id,
      action: "Viewed analytics dashboard",
      category: "analytics",
      severity: "low",
      metadata: { timeRange },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      overview: {
        totalUsers,
        newUsers,
        totalCampaigns,
        activeCampaigns,
        totalApplications,
        pendingApplications,
        totalRevenue: totalRevenue[0]?.total || 0,
        userGrowthRate: newUsers > 0 ? ((newUsers / totalUsers) * 100).toFixed(1) : 0,
      },
      userGrowth,
      campaignStats,
      platformMetrics,
      recentTransactions,
      timeRange,
    })
  } catch (error) {
    console.error("Admin analytics error:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
