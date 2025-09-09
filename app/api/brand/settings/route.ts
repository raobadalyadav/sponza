import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { z } from "zod"

const settingsSchema = z.object({
  notifications: z.object({
    email: z.boolean(),
    push: z.boolean(),
    sms: z.boolean(),
    applicationUpdates: z.boolean(),
    campaignUpdates: z.boolean(),
    paymentUpdates: z.boolean(),
    marketingEmails: z.boolean(),
  }),
  privacy: z.object({
    profileVisibility: z.enum(["public", "private"]),
    showEmail: z.boolean(),
    showPhone: z.boolean(),
  }),
  preferences: z.object({
    language: z.string(),
    timezone: z.string(),
    currency: z.string(),
    autoApproveContent: z.boolean(),
    requireNDA: z.boolean(),
  }),
})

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

    const user = await User.findById(decoded.userId).select("settings")

    return NextResponse.json({ settings: user?.settings || {} })
  } catch (error) {
    console.error("Error fetching settings:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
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

    const body = await request.json()
    const validatedData = settingsSchema.parse(body)

    const user = await User.findByIdAndUpdate(
      decoded.userId,
      { settings: validatedData, updatedAt: new Date() },
      { new: true },
    ).select("settings")

    return NextResponse.json({
      message: "Settings updated successfully",
      settings: user?.settings,
    })
  } catch (error) {
    console.error("Error updating settings:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
