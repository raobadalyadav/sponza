import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { PlatformSettings } from "@/lib/models/platform-settings"
import { AdminLog } from "@/lib/models/admin-log"
import { z } from "zod"

const settingsSchema = z.object({
  general: z.object({
    platformName: z.string().min(1).max(100),
    platformDescription: z.string().max(500),
    supportEmail: z.string().email(),
    maintenanceMode: z.boolean(),
    registrationEnabled: z.boolean(),
    emailVerificationRequired: z.boolean(),
  }),
  payments: z.object({
    razorpayEnabled: z.boolean(),
    razorpayKeyId: z.string(),
    razorpayKeySecret: z.string(),
    platformFeePercentage: z.number().min(0).max(100),
    minimumWithdrawal: z.number().min(0),
    withdrawalProcessingDays: z.number().min(1).max(30),
  }),
  security: z.object({
    passwordMinLength: z.number().min(6).max(50),
    sessionTimeout: z.number().min(1).max(168),
    maxLoginAttempts: z.number().min(3).max(10),
    twoFactorRequired: z.boolean(),
    ipWhitelistEnabled: z.boolean(),
    allowedIPs: z.array(z.string()),
  }),
  notifications: z.object({
    emailNotificationsEnabled: z.boolean(),
    smsNotificationsEnabled: z.boolean(),
    pushNotificationsEnabled: z.boolean(),
    adminAlertEmail: z.string().email(),
  }),
  ai: z.object({
    moderationEnabled: z.boolean(),
    sentimentAnalysisEnabled: z.boolean(),
    autoApprovalThreshold: z.number().min(0).max(100),
    flaggingKeywords: z.array(z.string()),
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
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let settings = await PlatformSettings.findOne()

    if (!settings) {
      // Create default settings if none exist
      settings = new PlatformSettings({
        general: {
          platformName: "Sponza",
          platformDescription: "The ultimate influencer marketing platform",
          supportEmail: "support@sponza.in",
          maintenanceMode: false,
          registrationEnabled: true,
          emailVerificationRequired: true,
        },
        payments: {
          razorpayEnabled: false,
          razorpayKeyId: "",
          razorpayKeySecret: "",
          platformFeePercentage: 10,
          minimumWithdrawal: 1000,
          withdrawalProcessingDays: 3,
        },
        security: {
          passwordMinLength: 8,
          sessionTimeout: 24,
          maxLoginAttempts: 5,
          twoFactorRequired: false,
          ipWhitelistEnabled: false,
          allowedIPs: [],
        },
        notifications: {
          emailNotificationsEnabled: true,
          smsNotificationsEnabled: false,
          pushNotificationsEnabled: true,
          adminAlertEmail: "admin@sponza.in",
        },
        ai: {
          moderationEnabled: true,
          sentimentAnalysisEnabled: true,
          autoApprovalThreshold: 80,
          flaggingKeywords: ["spam", "fake", "scam", "inappropriate"],
        },
      })
      await settings.save()
    }

    return NextResponse.json({ settings })
  } catch (error) {
    console.error("Get platform settings error:", error)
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
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = settingsSchema.parse(body)

    const settings = await PlatformSettings.findOneAndUpdate({}, validatedData, { new: true, upsert: true })

    // Log admin action
    const adminLog = new AdminLog({
      adminId: decoded.userId,
      action: "Updated platform settings",
      category: "system_settings",
      severity: "medium",
      affectedEntities: [settings._id],
    })
    await adminLog.save()

    return NextResponse.json({ message: "Settings updated successfully", settings })
  } catch (error) {
    console.error("Update platform settings error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
