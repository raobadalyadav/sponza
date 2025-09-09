import { type NextRequest, NextResponse } from "next/server"
import { Subscription } from "@/lib/models/subscription"
import { Transaction } from "@/lib/models/transaction"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { razorpay, SUBSCRIPTION_PLANS } from "@/lib/razorpay"
import { z } from "zod"

const createOrderSchema = z.object({
  subscriptionId: z.string(),
  planType: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { subscriptionId, planType } = createOrderSchema.parse(body)

    // Verify subscription belongs to user
    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      userId: decoded.userId,
      status: "pending",
    })

    if (!subscription) {
      return NextResponse.json({ error: "Subscription not found" }, { status: 404 })
    }

    // Get plan details
    const plan = SUBSCRIPTION_PLANS[planType as keyof typeof SUBSCRIPTION_PLANS]
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan type" }, { status: 400 })
    }

    // Create Razorpay order
    const receiptId = `sub_${decoded.userId.substring(0, 8)}_${Date.now().toString().substring(0, 10)}`
    const order = await razorpay.orders.create({
      amount: plan.amount,
      currency: plan.currency,
      receipt: receiptId,
    })

    // Update transaction with order details
    const transaction = await Transaction.findOne({
      userId: decoded.userId,
      type: "subscription",
      status: "pending",
    }).sort({ createdAt: -1 })

    if (transaction) {
      transaction.razorpayDetails.orderId = order.id
      await transaction.save()
    }

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    })
  } catch (error) {
    console.error("Create subscription order error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
