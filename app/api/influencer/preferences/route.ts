import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import Preferences  from "@/lib/models/preferences"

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

    let preferences = await Preferences.findOne({ userId: decoded.userId })

    // Create default preferences if not found
    if (!preferences) {
      preferences = new Preferences({
        userId: decoded.userId,
        campaignPreferences: {
          minBudget: 5000,
          maxBudget: 50000,
          preferredCampaignTypes: [],
          preferredIndustries: [],
          preferredContentTypes: [],
          workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          maxCampaignsPerMonth: 5,
        },
        notificationSettings: {
          emailNotifications: true,
          pushNotifications: true,
          campaignInvitations: true,
          paymentUpdates: true,
          messageNotifications: true,
          weeklyReports: false,
          marketingEmails: false,
        },
        privacySettings: {
          profileVisibility: "public",
          showEarnings: false,
          showCompletedCampaigns: true,
          allowDirectMessages: true,
          showContactInfo: true,
        },
        workingPreferences: {
          timezone: "Asia/Kolkata",
          preferredLanguages: ["English"],
          availabilityStatus: "available",
          responseTime: "within_day",
          workingHours: {
            start: "09:00",
            end: "18:00",
          },
        },
      })
      await preferences.save()
    }

    return NextResponse.json(preferences)
  } catch (error) {
    console.error("Error fetching preferences:", error)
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

    const preferencesData = await request.json()

    const preferences = await Preferences.findOneAndUpdate({ userId: decoded.userId }, preferencesData, {
      new: true,
      upsert: true,
    })

    return NextResponse.json(preferences)
  } catch (error) {
    console.error("Error updating preferences:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
