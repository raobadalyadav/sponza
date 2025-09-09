import { type NextRequest, NextResponse } from "next/server"
import { Application } from "@/lib/models/application"
import { Campaign } from "@/lib/models/campaign"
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
    if (!decoded || decoded.role !== "influencer") {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const body = await request.json()
    const { campaignId, proposedRate, message } = body

    // Check if campaign exists and is active
    const campaign = await Campaign.findById(campaignId)
    if (!campaign || campaign.status !== "active") {
      return NextResponse.json({ error: "Campaign not found or inactive" }, { status: 404 })
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      campaign: campaignId,
      influencer: decoded.userId,
    })

    if (existingApplication) {
      return NextResponse.json({ error: "Already applied to this campaign" }, { status: 400 })
    }

    // Create application
    const application = new Application({
      campaign: campaignId,
      influencer: decoded.userId,
      proposedRate,
      message,
      status: "pending",
    })

    await application.save()

    return NextResponse.json({
      success: true,
      message: "Application submitted successfully",
      application,
    })
  } catch (error) {
    console.error("Failed to submit application:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
