import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Campaign } from "@/lib/models/campaign"
import { Application } from "@/lib/models/application"
import { Content } from "@/lib/models/content"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const campaign = await Campaign.findOne({
      _id: params.id,
      brandId: decoded.userId,
    })

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    // Get applications for this campaign
    const applications = await Application.find({ campaignId: params.id })
      .populate("influencerId", "name email profilePicture")
      .sort({ createdAt: -1 })

    // Get content submissions for this campaign
    const content = await Content.find({ campaignId: params.id })
      .populate("influencerId", "name email profilePicture")
      .sort({ createdAt: -1 })

    // Update campaign metrics
    const metrics = {
      totalApplications: applications.length,
      acceptedApplications: applications.filter((app) => app.status === "accepted").length,
      pendingApplications: applications.filter((app) => app.status === "applied").length,
      contentSubmitted: content.filter((c) => c.status === "submitted").length,
      contentApproved: content.filter((c) => c.status === "approved").length,
      totalViews: content.reduce((sum, c) => sum + (c.metrics?.views || 0), 0),
      totalEngagements: content.reduce((sum, c) => sum + (c.metrics?.likes || 0) + (c.metrics?.comments || 0), 0),
    }

    // Update campaign with latest metrics
    await Campaign.findByIdAndUpdate(params.id, { metrics })

    return NextResponse.json({
      campaign: { ...campaign.toObject(), metrics },
      applications,
      content,
    })
  } catch (error) {
    console.error("Error fetching campaign:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    const campaign = await Campaign.findOneAndUpdate(
      { _id: params.id, brandId: decoded.userId },
      { ...body, updatedAt: new Date() },
      { new: true },
    )

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    return NextResponse.json({ campaign })
  } catch (error) {
    console.error("Error updating campaign:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const campaign = await Campaign.findOneAndDelete({
      _id: params.id,
      brandId: decoded.userId,
    })

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    // Delete related applications
    await Application.deleteMany({ campaignId: params.id })

    return NextResponse.json({ message: "Campaign deleted successfully" })
  } catch (error) {
    console.error("Error deleting campaign:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
