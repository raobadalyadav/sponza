import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { Wallet } from "@/lib/models/wallet"
import  Withdrawal  from "@/lib/models/withdrawal"
import { Transaction } from "@/lib/models/transaction"

export async function POST(request: NextRequest) {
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

    const { amount } = await request.json()

    if (!amount || amount < 1000) {
      return NextResponse.json({ error: "Minimum withdrawal amount is ₹1,000" }, { status: 400 })
    }

    // Get user and wallet
    const user = await User.findById(decoded.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (!user.bankAccount) {
      return NextResponse.json({ error: "Bank account details not found" }, { status: 400 })
    }

    let wallet = await Wallet.findOne({ userId: decoded.userId })
    if (!wallet) {
      wallet = new Wallet({
        userId: decoded.userId,
        balance: 0,
        pendingBalance: 0,
      })
      await wallet.save()
    }

    if (wallet.balance < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 })
    }

    // Create withdrawal request
    const withdrawal = new Withdrawal({
      userId: decoded.userId,
      amount,
      bankAccount: user.bankAccount,
      status: "pending",
      requestedAt: new Date(),
    })
    await withdrawal.save()

    // Update wallet balance
    wallet.balance -= amount
    wallet.pendingBalance += amount
    await wallet.save()

    // Create transaction record
    const transaction = new Transaction({
      userId: decoded.userId,
      type: "withdrawal",
      amount: -amount,
      description: `Withdrawal request of ₹${amount}`,
      status: "pending",
      transactionId: `WD${withdrawal._id.toString().slice(-8).toUpperCase()}`,
    })
    await transaction.save()

    return NextResponse.json({
      message: "Withdrawal request submitted successfully",
      withdrawalId: withdrawal._id,
      transactionId: transaction.transactionId,
    })
  } catch (error) {
    console.error("Error processing withdrawal:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
