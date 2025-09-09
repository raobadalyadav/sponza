import { type NextRequest, NextResponse } from "next/server"
import { Transaction } from "@/lib/models/transaction"
import { Wallet } from "@/lib/models/wallet"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { createPayout, createUPIPayout } from "@/lib/razorpay"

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

    const { transactionId } = await request.json()

    // Find the pending withdrawal transaction
    const transaction = await Transaction.findOne({
      _id: transactionId,
      userId: decoded.userId,
      type: "withdrawal",
      status: "pending",
    })

    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 })
    }

    const amount = Math.abs(transaction.amount)

    try {
      let payout: any

      if (transaction.razorpayDetails?.upiId) {
        // UPI Payout
        payout = await createUPIPayout(amount, transaction.razorpayDetails.upiId)
      } else if (transaction.razorpayDetails?.bankDetails) {
        // Bank Transfer Payout
        const bankDetails = transaction.razorpayDetails.bankDetails
        payout = await createPayout(amount, bankDetails.accountNumber, bankDetails.ifscCode, "payout")
      } else {
        return NextResponse.json({ error: "Invalid payment details" }, { status: 400 })
      }

      // Update transaction with payout details
      transaction.status = "processing"
      transaction.razorpayDetails.payoutId = payout.id
      await transaction.save()

      return NextResponse.json({
        message: "Payout initiated successfully",
        payoutId: payout.id,
        status: payout.status,
      })
    } catch (payoutError: any) {
      console.error("Payout error:", payoutError.message)

      // Revert wallet balance if payout fails
      const wallet = await Wallet.findOne({ userId: decoded.userId })
      if (wallet) {
        wallet.balance += amount
        await wallet.save()
      }

      transaction.status = "failed"
      await transaction.save()

      return NextResponse.json(
        {
          error: "Payout failed",
          details: payoutError.message || "Unknown error",
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Payout API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
