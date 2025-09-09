import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { Transaction } from "@/lib/models/transaction"
import { z } from "zod"

const transactionQuerySchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("20"),
  status: z.enum(["all", "pending", "completed", "failed"]).optional().default("all"),
  type: z
    .enum(["all", "topup", "withdrawal", "campaign_payment", "campaign_earning", "refund"])
    .optional()
    .default("all"),
  userId: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(["createdAt", "amount", "status"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
})

export async function GET(request: NextRequest) {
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

    const user = await User.findById(decoded.userId)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const query = transactionQuerySchema.parse({
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
      status: searchParams.get("status"),
      type: searchParams.get("type"),
      userId: searchParams.get("userId"),
      search: searchParams.get("search"),
      sortBy: searchParams.get("sortBy"),
      sortOrder: searchParams.get("sortOrder"),
    })

    const page = Number.parseInt(query.page)
    const limit = Number.parseInt(query.limit)
    const skip = (page - 1) * limit

    // Build filter
    const filter: any = {}
    if (query.status !== "all") filter.status = query.status
    if (query.type !== "all") filter.type = query.type
    if (query.userId) filter.userId = query.userId

    if (query.search) {
      const searchUsers = await User.find({
        $or: [{ name: { $regex: query.search, $options: "i" } }, { email: { $regex: query.search, $options: "i" } }],
      }).select("_id")

      filter.$or = [
        { userId: { $in: searchUsers.map((u) => u._id) } },
        { description: { $regex: query.search, $options: "i" } },
      ]
    }

    // Build sort
    const sort: any = {}
    sort[query.sortBy] = query.sortOrder === "asc" ? 1 : -1

    const [transactions, total] = await Promise.all([
      Transaction.find(filter).populate("userId", "name email role").sort(sort).skip(skip).limit(limit),
      Transaction.countDocuments(filter),
    ])

    // Get transaction statistics
    const stats = await Transaction.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$amount" },
        },
      },
    ])

    const typeStats = await Transaction.aggregate([
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 },
          totalAmount: { $sum: "$amount" },
        },
      },
    ])

    return NextResponse.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      stats: {
        byStatus: stats,
        byType: typeStats,
      },
    })
  } catch (error) {
    console.error("Get transactions error:", error)
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
  }
}
