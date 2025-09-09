import { type NextRequest, NextResponse } from "next/server"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { connectDB } from "@/lib/db"
import mongoose from "mongoose"
import { verifyToken } from "@/lib/auth"


export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || !decoded.userId || !decoded.role || decoded.role !== "influencer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }


    const body = await request.json()
    const { title, description, campaignType, imageUrl } = body

    const portfolioItem = {
      _id: new mongoose.Types.ObjectId(),
      title,
      description,
      imageUrl,
      campaignType,
      metrics: {
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0,
      },
      createdAt: new Date(),
    }

    await InfluencerProfile.findOneAndUpdate(
      { user: decoded.userId },
      {
        $push: { portfolio: portfolioItem },
        updatedAt: new Date(),
      },
      { upsert: true, new: true },
    )

    return NextResponse.json({
      success: true,
      portfolioItem,
    })
  } catch (error) {
    console.error("Failed to add portfolio item:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
