import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { BrandProfile } from "@/lib/models/brand-profile"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { Campaign } from "@/lib/models/campaign"
import { Application } from "@/lib/models/application"
import { Transaction } from "@/lib/models/transaction"
import { AdminLog } from "@/lib/models/admin-log"
import { z } from "zod"

const userUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  role: z.enum(["influencer", "brand", "admin"]).optional(),
  isActive: z.boolean().optional(),
  isSuspended: z.boolean().optional(),
  emailVerified: z.boolean().optional(),
  suspensionReason: z.string().optional(),
})

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

    const userId = params.id

    // Get user details
    const user = await User.findById(userId).select("-password")
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get profile data based on user role
    let profile = null
    let stats = {}

    if (user.role === "brand") {
      profile = await BrandProfile.findOne({ userId })
      const [campaigns, totalSpent] = await Promise.all([
        Campaign.find({ brandId: userId }).countDocuments(),
        Transaction.aggregate([
          { $match: { userId, type: "campaign_payment" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
      ])
      stats = {
        totalCampaigns: campaigns,
        totalSpent: totalSpent[0]?.total || 0,
        activeCampaigns: await Campaign.find({
          brandId: userId,
          status: { $in: ["published", "in-progress"] },
        }).countDocuments(),
      }
    } else if (user.role === "influencer") {
      profile = await InfluencerProfile.findOne({ userId })
      const [applications, earnings] = await Promise.all([
        Application.find({ influencerId: userId }).countDocuments(),
        Transaction.aggregate([
          { $match: { userId, type: "campaign_earning" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
      ])
      stats = {
        totalApplications: applications,
        totalEarnings: earnings[0]?.total || 0,
        acceptedApplications: await Application.find({ influencerId: userId, status: "accepted" }).countDocuments(),
        averageRating: profile?.averageRating || 0,
        totalReviews: profile?.totalReviews || 0,
      }
    }

    // Get recent activity
    const recentTransactions = await Transaction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("type amount description createdAt")

    const recentActivity = await AdminLog.find({
      $or: [{ adminId: userId }, { affectedEntities: userId }],
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("action category createdAt")

    // Log admin action
    await AdminLog.create({
      adminId: adminUser._id,
      action: `Viewed user details: ${user.name}`,
      category: "user_management",
      severity: "low",
      affectedEntities: [userId],
      metadata: { viewedUserId: userId },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      user: {
        ...user.toObject(),
        profile,
        stats,
      },
      activity: {
        transactions: recentTransactions,
        logs: recentActivity,
      },
    })
  } catch (error) {
    console.error("Admin user details error:", error)
    return NextResponse.json({ error: "Failed to fetch user details" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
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

    const userId = params.id
    const body = await request.json()

    // Validate input
    const updateData = userUpdateSchema.parse(body)

    // Check if user exists
    const user = await User.findById(userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Prevent admin from suspending themselves
    if (userId === adminUser._id.toString() && updateData.isSuspended) {
      return NextResponse.json({ error: "Cannot suspend yourself" }, { status: 400 })
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true }).select(
      "-password",
    )

    // Log admin action
    await AdminLog.create({
      adminId: adminUser._id,
      action: `Updated user: ${user.name}`,
      category: "user_management",
      severity: updateData.isSuspended ? "high" : "medium",
      affectedEntities: [userId],
      metadata: {
        changes: updateData,
        previousData: {
          isActive: user.isActive,
          isSuspended: user.isSuspended,
          role: user.role,
        },
      },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "User updated successfully",
      user: updatedUser,
    })
  } catch (error) {
    console.error("Admin user update error:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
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

    const userId = params.id

    // Check if user exists
    const user = await User.findById(userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Prevent admin from deleting themselves
    if (userId === adminUser._id.toString()) {
      return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 })
    }

    // Check for active campaigns or applications
    const [activeCampaigns, pendingApplications] = await Promise.all([
      Campaign.find({ brandId: userId, status: { $in: ["published", "in-progress"] } }).countDocuments(),
      Application.find({
        $or: [
          { influencerId: userId, status: "applied" },
          { campaignId: { $in: await Campaign.find({ brandId: userId }).distinct("_id") }, status: "applied" },
        ],
      }).countDocuments(),
    ])

    if (activeCampaigns > 0 || pendingApplications > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete user with active campaigns or pending applications",
        },
        { status: 400 },
      )
    }

    // Delete user and related data
    await Promise.all([
      User.findByIdAndDelete(userId),
      BrandProfile.findOneAndDelete({ userId }),
      InfluencerProfile.findOneAndDelete({ userId }),
      // Note: Keep campaigns and applications for historical data
      // but mark them as deleted or archived
    ])

    // Log admin action
    await AdminLog.create({
      adminId: adminUser._id,
      action: `Deleted user: ${user.name}`,
      category: "user_management",
      severity: "critical",
      affectedEntities: [userId],
      metadata: {
        deletedUser: {
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "User deleted successfully",
    })
  } catch (error) {
    console.error("Admin user delete error:", error)
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
  }
}
