import { type NextRequest, NextResponse } from "next/server"
import { Campaign } from "@/lib/models/campaign"
import { connectDB } from "@/lib/db"
import { z } from "zod"
import { verifyToken } from "@/lib/auth"

const campaignSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  budget: z.number().min(0, "Budget must be non-negative"),
  deliverables: z.array(
    z.object({
      type: z.string().min(1, "Deliverable type is required"),
      count: z.number().min(1, "Deliverable count must be at least 1"),
      budget: z.number().min(0, "Deliverable budget must be non-negative"),
      description: z.string().optional(),
    }),
  ),
  requirements: z.object({
    minFollowers: z.number().min(0, "Minimum followers must be non-negative"),
    categories: z.array(z.string().min(1, "Category must not be empty")),
    location: z.string().optional(),
    ageRange: z.string().optional(),
    gender: z.string().optional(),
  }),
  guidelines: z.string().optional(),
  hashtags: z.array(z.string().min(1, "Hashtag must not be empty")),
  status: z.enum(["draft", "published", "in-progress", "completed", "archived"]),
})

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  status: z.string().nullable().optional().default(null),
  search: z.string().nullable().optional().default(null),
})

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized: No token provided" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || !decoded.userId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const { page, pageSize, limit, status, search } = querySchema.parse({
      page: searchParams.get("page"),
      pageSize: searchParams.get("pageSize"),
      limit: searchParams.get("limit"),
      status: searchParams.get("status"),
      search: searchParams.get("search"),
    })

    // Build query
    const query: any = { brandId: decoded.userId }
    if (status && status !== "all") {
      query.status = status
    }
    if (search) {
      query.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }]
    }

    const itemsPerPage = limit || pageSize
    const skip = (page - 1) * itemsPerPage

    // Get campaigns with application counts
    const campaigns = await Campaign.aggregate([
      { $match: query },
      {
        $lookup: {
          from: "applications",
          localField: "_id",
          foreignField: "campaignId",
          as: "applications",
        },
      },
      {
        $addFields: {
          applicationCount: { $size: "$applications" },
        },
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: itemsPerPage },
      {
        $project: {
          title: 1,
          description: 1,
          status: 1,
          budget: 1,
          targetPlatforms: 1,
          timeline: 1,
          applicationCount: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    ])

    const total = await Campaign.countDocuments(query)

    return NextResponse.json({
      success: true,
      campaigns,
      pagination: {
        total,
        pages: Math.ceil(total / itemsPerPage),
        page,
        limit: itemsPerPage,
      },
    })
  } catch (error) {
    console.error("Failed to fetch campaigns:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid query parameters", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized: No token provided" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = campaignSchema.parse(body)

    // Calculate total budget from deliverables
    const totalBudget = validatedData.deliverables.reduce(
      (sum, deliverable) => sum + deliverable.budget * deliverable.count,
      0,
    )

    const campaign = new Campaign({
      ...validatedData,
      brandId: decoded.userId,
      budget: totalBudget,
      targetPlatforms: validatedData.deliverables.map((d) => d.type.split(" ")[0]),
      timeline: {
        startDate: validatedData.startDate ? new Date(validatedData.startDate) : new Date(),
        endDate: validatedData.endDate ? new Date(validatedData.endDate) : undefined,
      },
      metrics: {
        totalApplications: 0,
        acceptedApplications: 0,
        pendingApplications: 0,
        contentSubmitted: 0,
        contentApproved: 0,
        totalViews: 0,
        totalEngagements: 0,
      },
    })

    await campaign.save()

    return NextResponse.json(
      {
        success: true,
        message: "Campaign created successfully",
        campaign,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Failed to create campaign:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
