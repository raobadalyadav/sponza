import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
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

    // Get all transactions for the user
    const transactions = await Transaction.find({
      userId: decoded.userId,
    })
      .populate({
        path: "campaignId",
        populate: {
          path: "brandId",
          select: "name",
        },
      })
      .sort({ createdAt: -1 })

    // Generate CSV content
    const csvHeaders = ["Date", "Type", "Description", "Campaign", "Brand", "Amount", "Status"]
    const csvRows = transactions.map((transaction) => [
      new Date(transaction.createdAt).toLocaleDateString("en-IN"),
      transaction.type.replace("_", " "),
      transaction.description || `${transaction.type.replace("_", " ")} payment`,
      transaction.campaignId?.title || "",
      transaction.campaignId?.brandId?.name || "",
      transaction.amount.toString(),
      transaction.status,
    ])

    const csvContent = [csvHeaders, ...csvRows].map((row) => row.map((field) => `"${field}"`).join(",")).join("\n")

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="earnings-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error("Error exporting earnings:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
