import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Transaction } from "@/lib/models/transaction"
import { Application } from "@/lib/models/application"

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
    const period = Number.parseInt(searchParams.get("period") || "12")

    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - period)

    // Get all transactions for the user
    const transactions = await Transaction.find({
      userId: decoded.userId,
      createdAt: { $gte: startDate, $lte: endDate },
    })
      .populate({
        path: "campaignId",
        populate: {
          path: "brandId",
          select: "name",
        },
      })
      .sort({ createdAt: -1 })

    // Calculate totals
    const completedTransactions = transactions.filter((t) => t.status === "completed")
    const totalEarnings = completedTransactions
      .filter((t) => ["campaign_payment", "bonus", "referral_bonus"].includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0)

    const pendingPayments = transactions
      .filter((t) => t.status === "pending" && ["campaign_payment", "bonus", "referral_bonus"].includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0)

    // This month earnings
    const thisMonthStart = new Date()
    thisMonthStart.setDate(1)
    thisMonthStart.setHours(0, 0, 0, 0)

    const thisMonthEarnings = completedTransactions
      .filter((t) => t.createdAt >= thisMonthStart && ["campaign_payment", "bonus", "referral_bonus"].includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0)

    // Get completed campaigns count
    const completedCampaigns = await Application.countDocuments({
      influencerId: decoded.userId,
      status: "completed",
    })

    const averageEarningPerCampaign = completedCampaigns > 0 ? totalEarnings / completedCampaigns : 0

    // Generate monthly earnings
    const monthlyEarnings = []
    for (let i = period - 1; i >= 0; i--) {
      const monthStart = new Date()
      monthStart.setMonth(monthStart.getMonth() - i)
      monthStart.setDate(1)
      monthStart.setHours(0, 0, 0, 0)

      const monthEnd = new Date(monthStart)
      monthEnd.setMonth(monthEnd.getMonth() + 1)

      const monthTransactions = completedTransactions.filter(
        (t) =>
          t.createdAt >= monthStart &&
          t.createdAt < monthEnd &&
          ["campaign_payment", "bonus", "referral_bonus"].includes(t.type),
      )

      const monthEarnings = monthTransactions.reduce((sum, t) => sum + t.amount, 0)

      // Count campaigns completed in this month
      const monthCampaigns = await Application.countDocuments({
        influencerId: decoded.userId,
        status: "completed",
        updatedAt: { $gte: monthStart, $lt: monthEnd },
      })

      monthlyEarnings.push({
        month: monthStart.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        earnings: monthEarnings,
        campaigns: monthCampaigns,
      })
    }

    // Format recent transactions
    const recentTransactions = transactions.slice(0, 20).map((transaction) => ({
      _id: transaction._id,
      type: transaction.type,
      amount: transaction.amount,
      description: transaction.description || `${transaction.type.replace("_", " ")} payment`,
      status: transaction.status,
      createdAt: transaction.createdAt,
      campaign: transaction.campaignId
        ? {
            title: transaction.campaignId.title,
            brand: {
              name: transaction.campaignId.brandId?.name || "Unknown Brand",
            },
          }
        : undefined,
    }))

    // Get top earning campaigns
    const topCampaignTransactions = completedTransactions
      .filter((t) => t.type === "campaign_payment" && t.campaignId)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10)

    const topEarningCampaigns = topCampaignTransactions.map((transaction) => ({
      _id: transaction.campaignId._id,
      title: transaction.campaignId.title,
      brand: {
        name: transaction.campaignId.brandId?.name || "Unknown Brand",
      },
      earnings: transaction.amount,
      completedAt: transaction.createdAt,
    }))

    return NextResponse.json({
      totalEarnings,
      thisMonthEarnings,
      pendingPayments,
      completedCampaigns,
      averageEarningPerCampaign,
      monthlyEarnings,
      recentTransactions,
      topEarningCampaigns,
    })
  } catch (error) {
    console.error("Error fetching earnings:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
