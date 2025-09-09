import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import {User} from "@/lib/models/user"
import {Campaign} from "@/lib/models/campaign"
import {AdminLog} from "@/lib/models/admin-log"
import { z } from "zod"

const rejectSchema = z.object({
  reason: z.string().min(1, "Rejection reason is required"),
  suggestions: z.array(z.string()).optional(),
})

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    // Verify admin authentication
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const adminUser = await User.findById(decoded.userId)
    if (!adminUser || adminUser.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const campaignId = params.id
    const body = await request.json()
    const { reason, suggestions } = rejectSchema.parse(body)

    // Get campaign
    const campaign = await Campaign.findById(campaignId).populate("brandId", "name email")
    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    if (campaign.status !== "pending") {
      return NextResponse.json({ error: "Campaign is not pending approval" }, { status: 400 })
    }

    // Update campaign status
    campaign.status = "rejected"
    campaign.rejectedBy = adminUser._id
    campaign.rejectedAt = new Date()
    campaign.rejectionReason = reason
    campaign.rejectionSuggestions = suggestions
    await campaign.save()

    // Send notification email to brand
    if (campaign.brandId?.email) {
      await sendEmail({
        to: campaign.brandId.email,
        subject: "Campaign Rejected - Sponza",
        template: "campaign-rejected",
        data: {
          brandName: campaign.brandId.name,
          campaignTitle: campaign.title,
          reason,
          suggestions: suggestions || [],
          editUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/brand/campaigns/${campaign._id}/edit`,
        },
      })
    }

    // Log admin action
    await AdminLog.create({
      adminId: adminUser._id,
      action: `Rejected campaign: ${campaign.title}`,
      category: "campaign_moderation",
      severity: "medium",
      affectedEntities: [campaignId, campaign.brandId._id.toString()],
      metadata: {
        campaignTitle: campaign.title,
        reason,
        suggestions,
      },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "Campaign rejected successfully",
      campaign: {
        _id: campaign._id,
        title: campaign.title,
        status: campaign.status,
        rejectedAt: campaign.rejectedAt,
        rejectionReason: reason,
      },
    })
  } catch (error) {
    console.error("Campaign rejection error:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to reject campaign" }, { status: 500 })
  }
}
function sendEmail(arg0: { to: any; subject: string; template: string; data: { brandName: any; campaignTitle: any; reason: string; suggestions: string[]; editUrl: string } }) {
  throw new Error("Function not implemented.")
}
