import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Application } from "@/lib/models/application"
import { Campaign } from "@/lib/models/campaign"
import { Notification } from "@/lib/models/notification"
import {sendEmail} from "@/lib/email"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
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

    const { reason } = await request.json()

    // Find the application and verify ownership
    const application = await Application.findById(params.id)
      .populate("campaignId")
      .populate("influencerId", "name email")

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    // Verify the campaign belongs to the brand
    if (application.campaignId.brandId.toString() !== decoded.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    if (application.status !== "applied") {
      return NextResponse.json({ error: "Application cannot be rejected" }, { status: 400 })
    }

    // Update application status
    application.status = "rejected"
    application.brandMessage = reason
    application.rejectedAt = new Date()
    await application.save()

    // Update campaign metrics
    await Campaign.findByIdAndUpdate(application.campaignId._id, {
      $inc: {
        "metrics.pendingApplications": -1,
      },
    })

    // Create notification for influencer
    await Notification.create({
      userId: application.influencerId._id,
      type: "application",
      title: "Application Update",
      message: `Your application for "${application.campaignId.title}" was not selected this time.`,
      metadata: {
        campaignId: application.campaignId._id,
        applicationId: application._id,
      },
    })

    // Send email notification
    try {
      await sendEmail({
        to: application.influencerId.email,
        subject: "Application Update - Sponza",
        template: "application-rejected",
        data: {
          influencerName: application.influencerId.name,
          campaignTitle: application.campaignId.title,
          reason: reason,
        },
      })
    } catch (emailError) {
      console.error("Failed to send email:", emailError)
    }

    return NextResponse.json({
      message: "Application rejected",
      application,
    })
  } catch (error) {
    console.error("Error rejecting application:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
