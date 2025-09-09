import { type NextRequest, NextResponse } from "next/server"
import { Transaction } from "@/lib/models/transaction"
import { Notification } from "@/lib/models/notification"
import { connectDB } from "@/lib/db"
import { validateWebhookSignature } from "@/lib/razorpay"

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.text()
    const signature = request.headers.get("x-razorpay-signature")

    if (!signature || !validateWebhookSignature(body, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const event = JSON.parse(body)
    const { event: eventType, payload } = event

    console.log(`Processing Razorpay X webhook: ${eventType}`)

    switch (eventType) {
      case "payout.processed":
        await handlePayoutProcessed(payload.payout.entity)
        break
      case "payout.failed":
        await handlePayoutFailed(payload.payout.entity)
        break
      case "payout.reversed":
        await handlePayoutReversed(payload.payout.entity)
        break
      default:
        console.log(`Unhandled Razorpay X webhook event: ${eventType}`)
    }

    return NextResponse.json({ status: "success" })
  } catch (error) {
    console.error("Razorpay X webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}

async function handlePayoutProcessed(payout: any) {
  const transaction = await Transaction.findOne({
    "razorpayDetails.payoutId": payout.id,
  }).populate("userId", "name email")

  if (transaction) {
    transaction.status = "completed"
    await transaction.save()

    // Send notification
    const notification = new Notification({
      userId: transaction.userId._id,
      message: `Withdrawal of ₹${Math.abs(transaction.amount)} has been processed successfully`,
      type: "payment",
    })
    await notification.save()
  }
}

async function handlePayoutFailed(payout: any) {
  const transaction = await Transaction.findOne({
    "razorpayDetails.payoutId": payout.id,
  }).populate("userId", "name email")

  if (transaction) {
    transaction.status = "failed"
    await transaction.save()

    // Refund the amount to wallet
    const { Wallet } = await import("@/lib/models/wallet")
    const wallet = await Wallet.findOne({ userId: transaction.userId._id })
    if (wallet) {
      wallet.balance += Math.abs(transaction.amount)
      await wallet.save()
    }

    // Send notification
    const notification = new Notification({
      userId: transaction.userId._id,
      message: `Withdrawal of ₹${Math.abs(transaction.amount)} failed. Amount refunded to wallet.`,
      type: "payment",
    })
    await notification.save()
  }
}

async function handlePayoutReversed(payout: any) {
  const transaction = await Transaction.findOne({
    "razorpayDetails.payoutId": payout.id,
  }).populate("userId", "name email")

  if (transaction) {
    transaction.status = "failed"
    await transaction.save()

    // Refund the amount to wallet
    const { Wallet } = await import("@/lib/models/wallet")
    const wallet = await Wallet.findOne({ userId: transaction.userId._id })
    if (wallet) {
      wallet.balance += Math.abs(transaction.amount)
      await wallet.save()
    }

    // Send notification
    const notification = new Notification({
      userId: transaction.userId._id,
      message: `Withdrawal of ₹${Math.abs(transaction.amount)} was reversed. Amount refunded to wallet.`,
      type: "payment",
    })
    await notification.save()
  }
}
