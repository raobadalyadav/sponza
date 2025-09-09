import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Wallet } from "@/lib/models/wallet"
import { Transaction } from "@/lib/models/transaction"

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
    const recentTransactions = await Transaction.find({ userId: decoded.userId }).sort({ createdAt: -1 }).limit(10)

    // Get pending withdrawals
    const pendingWithdrawals = await Transaction.find({
      userId: decoded.userId,
      type: "withdrawal",
      status: "pending",
    })

    const pendingAmount = pendingWithdrawals.reduce((sum, t) => sum + Math.abs(t.amount), 0)

    return NextResponse.json({
      wallet: {
        balance: wallet.balance,
        currency: wallet.currency,
        pendingWithdrawals: pendingAmount,
        availableForWithdrawal: Math.max(0, wallet.balance - pendingAmount),
      },
      recentTransactions,
      pendingWithdrawals,
    })
  } catch (error) {
    console.error("Error fetching wallet:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
