import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { Invitation } from "@/lib/models/invitation"
import { AdminLog } from "@/lib/models/admin-log"
import { z } from "zod"

const createInvitationSchema = z.object({
  email: z.string().email().optional(),
  type: z.enum(["referral", "admin_invite", "brand_invite"]),
  role: z.enum(["brand", "influencer", "admin"]).optional(),
  expiresInDays: z.number().min(1).max(365).default(30),
})

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const user = await User.findById(decoded.userId)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const status = searchParams.get("status")
    const type = searchParams.get("type")

    const filter: any = {}
    if (status) filter.status = status
    if (type) filter.type = type

    const invitations = await Invitation.find(filter)
      .populate("inviterId", "name email")
      .populate("inviteeId", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)

    const total = await Invitation.countDocuments(filter)

    return NextResponse.json({
      invitations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Get invitations error:", error)
    return NextResponse.json({ error: "Failed to fetch invitations" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const user = await User.findById(decoded.userId)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const { email, type, role, expiresInDays } = createInvitationSchema.parse(body)

    // Generate unique invitation code
    const generateCode = () => {
      return Math.random().toString(36).substring(2, 8).toUpperCase()
    }

    let code = generateCode()
    while (await Invitation.findOne({ code })) {
      code = generateCode()
    }

    const invitation = new Invitation({
      code,
      inviterId: user._id,
      inviteeEmail: email,
      type,
      expiresAt: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000),
      metadata: {
        role,
      },
    })

    await invitation.save()

    // Log admin action
    await AdminLog.create({
      adminId: user._id,
      action: `Created invitation: ${code}`,
      category: "invitation_management",
      severity: "medium",
      metadata: { invitationCode: code, type, email },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "Invitation created successfully",
      invitation: await invitation.populate("inviterId", "name email"),
    })
  } catch (error) {
    console.error("Create invitation error:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create invitation" }, { status: 500 })
  }
}
