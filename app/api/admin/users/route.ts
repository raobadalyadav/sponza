import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { BrandProfile } from "@/lib/models/brand-profile"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { AdminLog } from "@/lib/models/admin-log"
import { z } from "zod"

const userQuerySchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("10"),
  role: z.enum(["all", "influencer", "brand", "admin"]).optional().default("all"),
  status: z.enum(["all", "active", "suspended", "pending"]).optional().default("all"),
  search: z.string().optional(),
  sortBy: z.enum(["createdAt", "name", "email"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
})

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    // Verify admin authentication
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

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url)
    const query = userQuerySchema.parse({
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
      role: searchParams.get("role"),
      status: searchParams.get("status"),
      search: searchParams.get("search"),
      sortBy: searchParams.get("sortBy"),
      sortOrder: searchParams.get("sortOrder"),
    })

    const page = Number.parseInt(query.page)
    const limit = Number.parseInt(query.limit)
    const skip = (page - 1) * limit

    // Build filter query
    const filter: any = {}

    if (query.role !== "all") {
      filter.role = query.role
    }

    if (query.status !== "all") {
      if (query.status === "active") {
        filter.isActive = true
        filter.isSuspended = false
      } else if (query.status === "suspended") {
        filter.isSuspended = true
      } else if (query.status === "pending") {
        filter.emailVerified = false
      }
    }

    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: "i" } },
        { email: { $regex: query.search, $options: "i" } },
      ]
    }

    // Build sort query
    const sort: any = {}
    sort[query.sortBy] = query.sortOrder === "asc" ? 1 : -1

    // Get users with pagination
    const [users, totalUsers] = await Promise.all([
      User.find(filter).sort(sort).skip(skip).limit(limit).select("-password").lean(),
      User.countDocuments(filter),
    ])

    // Get additional profile data for users
    const userIds = users.map((u) => u._id)
    const [brandProfiles, influencerProfiles] = await Promise.all([
      BrandProfile.find({ userId: { $in: userIds } }).lean(),
      InfluencerProfile.find({ userId: { $in: userIds } }).lean(),
    ])

    // Merge profile data with users
    const enrichedUsers = users.map((user) => {
      const brandProfile = brandProfiles.find((bp) => bp.userId.toString() === user._id.toString())
      const influencerProfile = influencerProfiles.find((ip) => ip.userId.toString() === user._id.toString())

      return {
        ...user,
        profile: brandProfile || influencerProfile || null,
        stats: {
          campaigns: brandProfile?.totalCampaigns || 0,
          spent: brandProfile?.totalSpent || 0,
          rating: influencerProfile?.averageRating || 0,
          reviews: influencerProfile?.totalReviews || 0,
        },
      }
    })

    // Log admin action
    await AdminLog.create({
      adminId: user._id,
      action: "Viewed users list",
      category: "user_management",
      severity: "low",
      metadata: { filters: query },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      users: enrichedUsers,
      pagination: {
        page,
        limit,
        total: totalUsers,
        pages: Math.ceil(totalUsers / limit),
      },
      filters: query,
    })
  } catch (error) {
    console.error("Admin users fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}
