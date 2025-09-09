import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { z } from "zod"

const settingsSchema = z.object({
  notifications: z
    .object({
      email: z.boolean(),
      push: z.boolean(),
      sms: z.boolean(),
      campaignUpdates: z.boolean(),
      paymentAlerts: z.boolean(),
      messageAlerts: z.boolean(),
    })
    .optional(),
  privacy: z
    .object({
      profileVisibility: z.enum(["public", "private", "brands-only"]),
      showEarnings: z.boolean(),
      showFollowerCount: z.boolean(),
    })
    .optional(),
  preferences: z
    .object({
      language: z.string(),
      timezone: z.string(),
      currency: z.string(),
    })
    .optional(),
})

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "influencer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await User.findById(decoded.userId).select("-password")
    const profile = await InfluencerProfile.findOne({ userId: decoded.userId })

    const settings = {
      notifications: user?.settings?.notifications || {
        email: true,
        push: true,
        sms: false,
        campaignUpdates: true,
        paymentAlerts: true,
        messageAlerts: true,
      },
      privacy: user?.settings?.privacy || {
        profileVisibility: "public",
        showEarnings: false,
        showFollowerCount: true,
      },
      preferences: user?.settings?.preferences || {
        language: "en",
        timezone: "Asia/Kolkata",
        currency: "INR",
      },
    }

    return NextResponse.json({ settings })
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
    if (!decoded || decoded.role !== "influencer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = settingsSchema.parse(body)

    // Update user settings
    await User.findByIdAndUpdate(
      decoded.userId,
      {
        $set: {
          "settings.notifications": validatedData.notifications,
          "settings.privacy": validatedData.privacy,
          "settings.preferences": validatedData.preferences,
        },
      },
      { new: true },
    )

    return NextResponse.json({ message: "Settings updated successfully" })
  } catch (error) {
    console.error("Error updating settings:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid input data",
          details: error.errors,
        },
        { status: 400 },
      )
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
