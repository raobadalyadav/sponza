import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Invitation } from "@/lib/models/invitation"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { Campaign } from "@/lib/models/campaign"
import { Notification } from "@/lib/models/notification"
import {sendEmail} from "@/lib/email"

export async function GET(request: NextRequest) {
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

    const invitations = await Invitation.find({ brandId: decoded.userId })
      .populate("influencerId", "name email profilePicture")
      .populate("campaignId", "title budget")
      .sort({ createdAt: -1 })
      .limit(50)

    return NextResponse.json({ invitations })
  } catch (error) {
    console.error("Error fetching invitations:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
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

    const { influencerIds, campaignId, message, customTerms } = await request.json()

    if (!influencerIds || !Array.isArray(influencerIds) || influencerIds.length === 0) {
      return NextResponse.json({ error: "At least one influencer must be selected" }, { status: 400 })
    }

    // Verify campaign ownership if provided
    let campaign = null
    if (campaignId) {
      campaign = await Campaign.findOne({ _id: campaignId, brandId: decoded.userId })
      if (!campaign) {
        return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
      }
    }

    // Get influencer profiles
    const influencers = await InfluencerProfile.find({
      _id: { $in: influencerIds },
    }).populate("userId", "name email")

    if (influencers.length === 0) {
      return NextResponse.json({ error: "No valid influencers found" }, { status: 400 })
    }

    const invitations = []
    let invitationsSent = 0

    for (const influencer of influencers) {
      try {
        // Check if invitation already exists
        const existingInvitation = await Invitation.findOne({
          brandId: decoded.userId,
          influencerId: influencer._id,
          campaignId: campaignId || null,
          status: "pending",
        })

        if (existingInvitation) {
          continue // Skip if already invited
        }

        // Create invitation
        const invitation = new Invitation({
          brandId: decoded.userId,
          influencerId: influencer._id,
          campaignId: campaignId || null,
          message: message || "We'd love to collaborate with you!",
          customTerms,
          status: "pending",
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        })

        await invitation.save()
        invitations.push(invitation)

        // Create notification
        await Notification.create({
          userId: influencer.userId._id,
          type: "invitation",
          title: "New Collaboration Invitation",
          message: campaignId
            ? `You've been invited to collaborate on "${campaign?.title}"`
            : "You've received a new collaboration invitation",
          metadata: {
            invitationId: invitation._id,
            campaignId: campaignId || null,
            brandId: decoded.userId,
          },
        })

        // Send email
        try {
          await sendEmail({
            to: influencer.userId.email,
            subject: "New Collaboration Invitation - Sponza",
            template: "collaboration-invitation",
            data: {
              influencerName: influencer.userId.name,
              campaignTitle: campaign?.title || "General Collaboration",
              message: message || "We'd love to collaborate with you!",
              invitationId: invitation._id,
            },
          })
        } catch (emailError) {
          console.error("Failed to send invitation email:", emailError)
        }

        invitationsSent++
      } catch (error) {
        console.error(`Failed to create invitation for influencer ${influencer._id}:`, error)
      }
    }

    return NextResponse.json({
      message: `Invitations sent successfully`,
      invitationsSent,
      totalInfluencers: influencers.length,
      invitations,
    })
  } catch (error) {
    console.error("Error sending invitations:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
