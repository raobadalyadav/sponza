import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import {User} from "@/lib/models/user"
import {Campaign} from "@/lib/models/campaign"
import {Application} from "@/lib/models/application"
import {AdminLog} from "@/lib/models/admin-log"
import { z } from "zod"

const campaignQuerySchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("10"),
  status: z
    .enum(["all", "draft", "pending", "published", "in-progress", "completed", "archived"])
    .optional()
    .default("all"),
  category: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(["createdAt", "title", "budget", "status"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
})

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    // Verify admin authentication
    const token = request.cookies.get("auth-token")?.value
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
    const query = campaignQuerySchema.parse({
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
      status: searchParams.get("status"),
      category: searchParams.get("category"),
      search: searchParams.get("search"),
      sortBy: searchParams.get("sortBy"),
      sortOrder: searchParams.get("sortOrder"),
    })

    const page = Number.parseInt(query.page)
    const limit = Number.parseInt(query.limit)
    const skip = (page - 1) * limit

    // Build filter query
    const filter: any = {}

    if (query.status !== "all") {
      filter.status = query.status
    }

    if (query.category) {
      filter.category = query.category
    }

    if (query.search) {
      filter.$or = [
        { title: { $regex: query.search, $options: "i" } },
        { description: { $regex: query.search, $options: "i" } },
      ]
    }

    // Build sort query
    const sort: any = {}
    sort[query.sortBy] = query.sortOrder === "asc" ? 1 : -1

    // Get campaigns with pagination
    const [campaigns, totalCampaigns] = await Promise.all([
      Campaign.find(filter).sort(sort).skip(skip).limit(limit).populate("brandId", "name email").lean(),
      Campaign.countDocuments(filter),
    ])

    // Get application counts for each campaign
    const campaignIds = campaigns.map((c) => c._id)
    const applicationCounts = await Application.aggregate([
      { $match: { campaignId: { $in: campaignIds } } },
      {
        $group: {
          _id: "$campaignId",
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ["$status", "applied"] }, 1, 0] } },
          accepted: { $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] } },
        },
      },
    ])

    // Merge application data with campaigns
    const enrichedCampaigns = campaigns.map((campaign: { _id: any }) => {
      const appData = applicationCounts.find((ac) => ac._id.toString() === campaign._id.toString())
      return {
        ...campaign,
        applications: {
          total: appData?.total || 0,
          pending: appData?.pending || 0,
          accepted: appData?.accepted || 0,
          rejected: appData?.rejected || 0,
        },
      }
    })

    // Log admin action
    await AdminLog.create({
      adminId: user._id,
      action: "Viewed campaigns list",
      category: "campaign_moderation",
      severity: "low",
      metadata: { filters: query },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      campaigns: enrichedCampaigns,
      pagination: {
        page,
        limit,
        total: totalCampaigns,
        pages: Math.ceil(totalCampaigns / limit),
      },
      filters: query,
    })
  } catch (error) {
    console.error("Admin campaigns fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch campaigns" }, { status: 500 })
  }
}
