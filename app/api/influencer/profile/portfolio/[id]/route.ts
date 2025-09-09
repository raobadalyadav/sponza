import { type NextRequest, NextResponse } from "next/server"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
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

    await InfluencerProfile.findOneAndUpdate(
      { user: decoded.userId },
      {
        $pull: { portfolio: { _id: params.id } },
        updatedAt: new Date(),
      },
    )

    return NextResponse.json({
      success: true,
      message: "Portfolio item removed successfully",
    })
  } catch (error) {
    console.error("Failed to remove portfolio item:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
