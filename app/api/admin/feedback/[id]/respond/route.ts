import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Feedback } from "@/lib/models/feedback"
import { Notification } from "@/lib/models/notification"
import { AdminLog } from "@/lib/models/admin-log"
import { z } from "zod"

const respondSchema = z.object({
  response: z.string().min(1).max(1000),
})

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  let decoded: any;
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    decoded = verifyToken(token)
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { response } = respondSchema.parse(body)

    const feedback = await Feedback.findByIdAndUpdate(
      params.id,
      {
        adminResponse: response,
        status: "reviewed",
        updatedAt: new Date(),
      },
      { new: true },
    ).populate("userId", "name email")

    if (!feedback) {
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 })
    }

    // Create notification for user
    const notification = new Notification({
      userId: feedback.userId._id,
      message: `Admin has responded to your feedback: "${feedback.subject}"`,
      type: "feedback_response",
      readStatus: false,
    })
    await notification.save()

  // Send email to user
  try {
    // TODO: Implement email sending logic
  } catch (emailError) {
    console.error("Failed to send email:", emailError)
  }

  // Log admin action
    const adminLog = new AdminLog({
      adminId: decoded.userId,
      action: `Responded to feedback from ${feedback.userId.email}`,
      affectedEntities: [feedback._id],
    })
    await adminLog.save()
    return NextResponse.json({ message: "Response sent successfully", feedback })
  } catch (error) {
    console.error("Respond to feedback error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
