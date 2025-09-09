import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Wallet } from "@/lib/models/wallet"
import { Transaction } from "@/lib/models/transaction"
import { Campaign } from "@/lib/models/campaign"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get or create wallet
    let wallet = await Wallet.findOne({ userId: decoded.userId })
    if (!wallet) {
      wallet = new Wallet({
        userId: decoded.userId,
        balance: 0,
        currency: "INR",
      })
      await wallet.save()
    }

    // Get recent transactions
    const transactions = await Transaction.find({ userId: decoded.userId }).sort({ createdAt: -1 }).limit(20)

    // Calculate pending payments (active campaigns)
    const activeCampaigns = await Campaign.find({
      brandId: decoded.userId,
      status: { $in: ["published", "in-progress"] },
    })

    const pendingPayments = activeCampaigns.reduce((sum, campaign) => sum + (campaign.budget || 0), 0)

    // Calculate total spent
    const totalSpent = transactions
      .filter((t) => t.type === "campaign_payment" && t.status === "completed")
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)

    return NextResponse.json({
      balance: wallet.balance,
      pendingPayments,
      totalSpent,
      activeCampaigns: activeCampaigns.length,
      transactions,
      paymentMethods: wallet.paymentMethods || [],
    })
  } catch (error) {
    console.error("Error fetching wallet data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
