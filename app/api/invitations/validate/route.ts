import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Invitation } from "@/lib/models/invitation"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")

    if (!code) {
      return NextResponse.json({ success: false, error: "Invitation code is required" }, { status: 400 })
    }

    const invitation = await Invitation.findOne({
      code: code,
      status: "pending",
    }).populate("inviterId", "name email")

    if (!invitation) {
      return NextResponse.json({ success: false, error: "Invalid or expired invitation code" }, { status: 404 })
    }

    // Check if invitation has expired
    if (invitation.expiresAt && invitation.expiresAt < new Date()) {
      return NextResponse.json({ success: false, error: "Invitation code has expired" }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      invitation: {
        code: invitation.code,
        inviterName: invitation.inviterId?.name || "Unknown",
        inviterEmail: invitation.inviterId?.email,
        inviteeEmail: invitation.inviteeEmail,
        role: invitation.role,
        metadata: invitation.metadata,
        expiresAt: invitation.expiresAt,
        createdAt: invitation.createdAt,
      },
    })
  } catch (error) {
    console.error("Error validating invitation:", error)
    return NextResponse.json({ success: false, error: "Failed to validate invitation" }, { status: 500 })
  }
}
