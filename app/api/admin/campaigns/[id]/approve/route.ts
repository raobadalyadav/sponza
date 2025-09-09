import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import {User} from "@/lib/models/user"
import {Campaign} from "@/lib/models/campaign"
import {AdminLog} from "@/lib/models/admin-log"
import {sendEmail} from "@/lib/email"
import { z } from "zod"

const approveSchema = z.object({
  message: z.string().optional(),
  conditions: z.array(z.string()).optional(),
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
    const { message, conditions } = approveSchema.parse(body)

    // Get campaign
    const campaign = await Campaign.findById(campaignId).populate("brandId", "name email")
    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    if (campaign.status !== "pending") {
      return NextResponse.json({ error: "Campaign is not pending approval" }, { status: 400 })
    }

    // Update campaign status
    campaign.status = "published"
    campaign.approvedBy = adminUser._id
    campaign.approvedAt = new Date()
    campaign.adminMessage = message
    campaign.approvalConditions = conditions
    await campaign.save()

    // Send notification email to brand
    if (campaign.brandId?.email) {
      await sendEmail({
        to: campaign.brandId.email,
        subject: "Campaign Approved - Sponza",
        data: {
          brandName: campaign.brandId.name,
          campaignTitle: campaign.title,
          message: message || "Your campaign has been approved and is now live!",
          conditions: conditions || [],
          campaignUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/brand/campaigns/${campaign._id}`,
        },
      })
    }

    // Log admin action
    await AdminLog.create({
      adminId: adminUser._id,
      action: `Approved campaign: ${campaign.title}`,
      category: "campaign_moderation",
      severity: "medium",
      affectedEntities: [campaignId, campaign.brandId._id.toString()],
      metadata: {
        campaignTitle: campaign.title,
        message,
        conditions,
      },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "Campaign approved successfully",
      campaign: {
        _id: campaign._id,
        title: campaign.title,
        status: campaign.status,
        approvedAt: campaign.approvedAt,
      },
    })
  } catch (error) {
    console.error("Campaign approval error:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to approve campaign" }, { status: 500 })
  }
}
