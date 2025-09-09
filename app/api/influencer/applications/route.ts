import { type NextRequest, NextResponse } from "next/server"
import { Application } from "@/lib/models/application"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"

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

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const status = searchParams.get("status")

    const query: any = { influencerId: decoded.userId }
    if (status && status !== "all") {
      query.status = status
    }

    const applications = await Application.find(query)
      .populate({
        path: "campaignId",
        populate: {
          path: "brandId",
          select: "name email profilePicture",
        },
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)

    const total = await Application.countDocuments(query)

    // Get stats
    const stats = {
      total: await Application.countDocuments({ influencerId: decoded.userId }),
      pending: await Application.countDocuments({ influencerId: decoded.userId, status: "applied" }),
      accepted: await Application.countDocuments({ influencerId: decoded.userId, status: "accepted" }),
      rejected: await Application.countDocuments({ influencerId: decoded.userId, status: "rejected" }),
      completed: await Application.countDocuments({ influencerId: decoded.userId, status: "completed" }),
    }

    return NextResponse.json({
      applications,
      stats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Failed to fetch applications:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
