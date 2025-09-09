import { type NextRequest, NextResponse } from "next/server"
import { Transaction } from "@/lib/models/transaction"
import { Subscription } from "@/lib/models/subscription"
import { Notification } from "@/lib/models/notification"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { verifyPayment } from "@/lib/razorpay"
import { z } from "zod"

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
  subscriptionId: z.string(),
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
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, subscriptionId } =
      verifyPaymentSchema.parse(body)

    // Verify payment signature
    const isValid = await verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature)
    if (!isValid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 })
    }

    // Find and update transaction
    const transaction = await Transaction.findOne({
      "razorpayDetails.orderId": razorpay_order_id,
      userId: decoded.userId,
      type: "subscription",
    })

    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 })
    }

    transaction.status = "completed"
    transaction.razorpayDetails.paymentId = razorpay_payment_id
    transaction.razorpayDetails.signature = razorpay_signature
    await transaction.save()

    // Activate subscription
    const subscription = await Subscription.findById(subscriptionId)
    if (!subscription || subscription.userId.toString() !== decoded.userId) {
      return NextResponse.json({ error: "Subscription not found" }, { status: 404 })
    }

    subscription.status = "active"
    subscription.startDate = new Date()

    // Set end date based on billing cycle
    const endDate = new Date()
    if (subscription.billingCycle === "monthly") {
      endDate.setMonth(endDate.getMonth() + 1)
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1)
    }
    subscription.endDate = endDate

    await subscription.save()

    // Create notification
    const notification = new Notification({
      userId: decoded.userId,
      message: `Your ${subscription.planType} subscription has been activated successfully`,
      type: "payment",
    })
    await notification.save()

    return NextResponse.json({
      message: "Subscription activated successfully",
      subscription,
    })
  } catch (error) {
    console.error("Subscription verification error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
