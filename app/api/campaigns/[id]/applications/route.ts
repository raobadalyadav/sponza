import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Application } from "@/lib/models/application"
import { Campaign } from "@/lib/models/campaign"
import { Notification } from "@/lib/models/notification"
import { z } from "zod"

const applicationSchema = z.object({
  proposal: z.string().min(50).max(1000),
  pricing: z.number().min(100).max(1000000),
})

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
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

    const campaignId = params.id
    const body = await request.json()
    const { proposal, pricing } = applicationSchema.parse(body)

    // Check if campaign exists and is published
    const campaign = await Campaign.findById(campaignId)
    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    if (campaign.status !== "published") {
      return NextResponse.json({ error: "Campaign is not accepting applications" }, { status: 400 })
    }

    // Check if campaign deadline has passed
    if (new Date() > campaign.timeline.endDate) {
      return NextResponse.json({ error: "Campaign application deadline has passed" }, { status: 400 })
    }

    // Check if influencer has already applied
    const existingApplication = await Application.findOne({
      campaignId,
      influencerId: decoded.userId,
    })

    if (existingApplication) {
      return NextResponse.json({ error: "You have already applied to this campaign" }, { status: 400 })
    }

    // Create application
    const application = new Application({
      campaignId,
      influencerId: decoded.userId,
      proposal,
      pricing,
      status: "applied",
    })

    await application.save()

    // Create notification for brand
    await Notification.create({
      userId: campaign.brandId,
      type: "application_received",
      title: "New Campaign Application",
      message: `You received a new application for "${campaign.title}"`,
      data: {
        campaignId,
        applicationId: application._id,
      },
    })

    return NextResponse.json(
      {
        message: "Application submitted successfully",
        application: {
          id: application._id,
          status: application.status,
          submittedAt: application.createdAt,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error submitting application:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid application data",
          details: error.errors,
        },
        { status: 400 },
      )
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
