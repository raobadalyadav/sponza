import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { Transaction } from "@/lib/models/transaction"
import { AdminLog } from "@/lib/models/admin-log"
import { createPayout,createUPIPayout } from "@/lib/razorpay"
import { z } from "zod"

const approveWithdrawalSchema = z.object({
  transactionId: z.string(),
  bankDetails: z.object({
    accountNumber: z.string(),
    ifscCode: z.string(),
    accountHolderName: z.string(),
  }),
})

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const admin = await User.findById(decoded.userId)
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const { transactionId, bankDetails } = approveWithdrawalSchema.parse(body)

    // Find the withdrawal transaction
    const transaction = await Transaction.findById(transactionId).populate("userId", "name email")
    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 })
    }

    if (transaction.type !== "withdrawal" || transaction.status !== "pending") {
      return NextResponse.json({ error: "Invalid transaction for approval" }, { status: 400 })
    }

    try {
      // Create payout using RazorpayX
      const payout = await createPayout(Math.abs(transaction.amount) * 100, bankDetails.accountNumber, bankDetails.ifscCode)

      // Update transaction with payout details
      transaction.status = "completed"
      transaction.razorpayDetails = {
        ...transaction.razorpayDetails,
        payoutId: payout.id,
      }
      await transaction.save()

      // Log admin action
      await AdminLog.create({
        adminId: admin._id,
        action: `Approved withdrawal: ${transaction._id}`,
        category: "payment_management",
        severity: "high",
        affectedEntities: [transaction.userId._id],
        metadata: {
          transactionId: transaction._id,
          amount: transaction.amount,
          payoutId: payout.id,
          bankDetails: {
            accountNumber: bankDetails.accountNumber.slice(-4),
            ifscCode: bankDetails.ifscCode,
          },
        },
        ipAddress: request.headers.get("x-forwarded-for") || "unknown",
        userAgent: request.headers.get("user-agent") || "unknown",
      })

      return NextResponse.json({
        message: "Withdrawal approved and processed successfully",
        transaction,
        payout: {
          id: payout.id,
          status: payout.status,
        },
      })
    } catch (razorpayError: any) {
      console.error("RazorpayX payout error:", razorpayError)

      // Update transaction status to failed
      transaction.status = "failed"
      transaction.failureReason = razorpayError.description || "Payout failed"
      await transaction.save()

      return NextResponse.json(
        {
          error: "Failed to process payout",
          details: razorpayError.description || "Unknown error",
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Approve withdrawal error:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to approve withdrawal" }, { status: 500 })
  }
}
