import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import {User} from "@/lib/models/user"
import {Campaign} from "@/lib/models/campaign"
import {Transaction} from "@/lib/models/transaction"
import Withdrawal from "@/lib/models/withdrawal"
import { verifyToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Get current date ranges
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

    // Fetch basic stats
    const [
      totalUsers,
      totalInfluencers,
      totalBrands,
      totalCampaigns,
      activeCampaigns,
      completedCampaigns,
      totalTransactions,
      activeUsers,
      newUsersToday,
      campaignsToday,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "influencer" }),
      User.countDocuments({ role: "brand" }),
      Campaign.countDocuments(),
      Campaign.countDocuments({ status: "active" }),
      Campaign.countDocuments({ status: "completed" }),
      Transaction.countDocuments(),
      User.countDocuments({
        lastLogin: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      }),
      User.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      }),
      Campaign.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      }),
    ])

    // Calculate revenue
    const revenueData = await Transaction.aggregate([
      {
        $match: {
          status: "completed",
          type: { $in: ["payment", "commission"] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" },
          monthlyRevenue: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", startOfMonth] }, "$amount", 0],
            },
          },
        },
      },
    ])

    const revenue = revenueData[0] || { totalRevenue: 0, monthlyRevenue: 0 }

    // Calculate pending approvals
    const [pendingWithdrawals, pendingCampaigns] = await Promise.all([
      Withdrawal.countDocuments({ status: "pending" }),
      Campaign.countDocuments({ moderationStatus: "pending" }),
    ])

    const pendingApprovals = pendingWithdrawals + pendingCampaigns

    // Calculate growth rates (simplified)
    const lastMonthUsers = await User.countDocuments({
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    })
    const thisMonthUsers = await User.countDocuments({
      createdAt: { $gte: startOfMonth },
    })
    const userGrowth = lastMonthUsers > 0 ? ((thisMonthUsers - lastMonthUsers) / lastMonthUsers) * 100 : 0

    const lastMonthRevenue = await Transaction.aggregate([
      {
        $match: {
          status: "completed",
          type: { $in: ["payment", "commission"] },
          createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ])

    const lastMonthRevenueAmount = lastMonthRevenue[0]?.total || 0
    const revenueGrowth =
      lastMonthRevenueAmount > 0
        ? ((revenue.monthlyRevenue - lastMonthRevenueAmount) / lastMonthRevenueAmount) * 100
        : 0

    const stats = {
      totalUsers,
      totalInfluencers,
      totalBrands,
      totalCampaigns,
      activeCampaigns,
      completedCampaigns,
      totalRevenue: revenue.totalRevenue,
      monthlyRevenue: revenue.monthlyRevenue,
      pendingApprovals,
      pendingWithdrawals,
      totalTransactions,
      activeUsers,
      newUsersToday,
      campaignsToday,
      revenueGrowth,
      userGrowth,
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error("Dashboard API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
