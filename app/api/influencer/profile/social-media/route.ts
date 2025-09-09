import { type NextRequest, NextResponse } from "next/server"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { connectDB } from "@/lib/db"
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
    const { platform, username, url } = body

    const socialMediaData = {
      platform,
      username,
      url,
      followers: 0,
      engagementRate: 0,
      verified: false,
    }

    const profile = await InfluencerProfile.findOneAndUpdate(
      { user: decoded.userId },
      {
        $push: { socialMedia: socialMediaData },
        updatedAt: new Date(),
      },
      { upsert: true, new: true },
    )

    return NextResponse.json({
      success: true,
      socialMedia: socialMediaData,
    })
  } catch (error) {
    console.error("Failed to add social media:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
