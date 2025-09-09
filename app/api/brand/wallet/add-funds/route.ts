import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Transaction } from "@/lib/models/transaction"
import { razorpay } from "@/lib/razorpay"

export async function POST(request: NextRequest) {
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

    const { amount } = await request.json()

    if (!amount || amount < 100) {
      return NextResponse.json({ error: "Minimum amount is ₹100" }, { status: 400 })
    }

    // Create transaction record
    const transaction = new Transaction({
      userId: decoded.userId,
      type: "wallet_topup",
      amount: amount,
      status: "pending",
      description: `Add ₹${amount} to wallet`,
    })

    await transaction.save()

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amount * 100, // Convert to paise
      currency: "INR",
      receipt: `wallet_${transaction._id}`,
      notes: {
        userId: decoded.userId,
        transactionId: transaction._id.toString(),
        type: "wallet_topup",
      },
    })

    // Update transaction with order ID
    transaction.razorpayOrderId = order.id
    await transaction.save()

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    })
  } catch (error) {
    console.error("Error creating payment order:", error)
    return NextResponse.json({ error: "Failed to create payment order" }, { status: 500 })
  }
}
