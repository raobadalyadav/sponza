import { type NextRequest, NextResponse } from "next/server"
import { Wallet } from "@/lib/models/wallet"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { z } from "zod"

const bankAccountSchema = z.object({
  accountNumber: z.string().min(8, "Account number must be at least 8 digits"),
  ifsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code format"),
  accountName: z.string().min(2, "Account name must be at least 2 characters"),
})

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

    const body = await request.json()
    const validatedData = bankAccountSchema.parse(body)

    // Get or create wallet
    let wallet = await Wallet.findOne({ userId: decoded.userId })
    if (!wallet) {
      wallet = new Wallet({
        userId: decoded.userId,
        balance: 0,
        pendingBalance: 0,
        totalEarned: 0,
        transactions: [],
        bankAccounts: [],
      })
    }

    // Check if account already exists
    const existingAccount = wallet.bankAccounts.find((acc: { accountNumber: string }) => acc.accountNumber === validatedData.accountNumber)
    if (existingAccount) {
      return NextResponse.json({ error: "Bank account already exists" }, { status: 400 })
    }

    // If this is the first bank account, make it default
    const isDefault = wallet.bankAccounts.length === 0

    // Add new bank account
    wallet.bankAccounts.push({
      accountNumber: validatedData.accountNumber,
      ifsc: validatedData.ifsc.toUpperCase(),
      accountName: validatedData.accountName,
      isDefault,
      isVerified: false,
    } as any)

    await wallet.save()

    return NextResponse.json({
      message: "Bank account added successfully",
      bankAccount: wallet.bankAccounts[wallet.bankAccounts.length - 1],
    })
  } catch (error) {
    console.error("Add bank account error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const accountId = searchParams.get("accountId")

    if (!accountId) {
      return NextResponse.json({ error: "Account ID is required" }, { status: 400 })
    }

    const wallet = await Wallet.findOne({ userId: decoded.userId })
    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 })
    }

    // Remove bank account
    wallet.bankAccounts = wallet.bankAccounts.filter((acc: { _id: { toString: () => string } }) => acc._id.toString() !== accountId)

    await wallet.save()

    return NextResponse.json({ message: "Bank account removed successfully" })
  } catch (error) {
    console.error("Remove bank account error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
