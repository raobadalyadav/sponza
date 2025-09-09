import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Feedback } from "@/lib/models/feedback"
import { AdminLog } from "@/lib/models/admin-log"
import { z } from "zod"

const updateFeedbackSchema = z.object({
  status: z.enum(["pending", "reviewed", "resolved", "dismissed"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
})

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = updateFeedbackSchema.parse(body)

    const feedback = await Feedback.findByIdAndUpdate(
      params.id,
      { ...validatedData, updatedAt: new Date() },
      { new: true },
    ).populate("userId", "name email")

    if (!feedback) {
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 })
    }

    // Log admin action
    const adminLog = new AdminLog({
      adminId: decoded.userId,
      action: `Updated feedback status to ${validatedData.status || feedback.status}`,
      affectedEntities: [feedback._id],
    })
    await adminLog.save()

    return NextResponse.json({ message: "Feedback updated successfully", feedback })
  } catch (error) {
    console.error("Update feedback error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
