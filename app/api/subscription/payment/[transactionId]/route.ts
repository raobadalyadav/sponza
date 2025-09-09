import { type NextRequest, NextResponse } from "next/server"
import { Transaction } from "@/lib/models/transaction"
import { Subscription } from "@/lib/models/subscription"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { SUBSCRIPTION_PLANS } from "@/lib/razorpay"

export async function GET(request: NextRequest,
  { params }: { params: Promise<{ transactionId: string }> },
) {
  try {
    const transactionId = (await params).transactionId
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Find the transaction
    const transaction = await Transaction.findById(transactionId)
    if (!transaction || transaction.userId.toString() !== decoded.userId) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 })
    }

    // Find the subscription
    const subscription = await Subscription.findOne({
      userId: decoded.userId,
      status: "pending",
    }).sort({ createdAt: -1 })

    if (!subscription) {
      return NextResponse.json({ error: "Subscription not found" }, { status: 404 })
    }

    // Get plan details
    const planDetails = SUBSCRIPTION_PLANS[subscription.planType as keyof typeof SUBSCRIPTION_PLANS]

    return NextResponse.json({
      subscription,
      transaction: transaction._id,
      planDetails,
    })
  } catch (error) {
    console.error("Get subscription payment error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
