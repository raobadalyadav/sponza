import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { User } from "@/lib/models/user"
import {Campaign} from "@/lib/models/campaign"

export async function GET() {
  try {
    await connectDB()

    // Get platform statistics
    const [totalUsers, totalCampaigns, completedCampaigns] = await Promise.all([
      User.countDocuments({ isVerified: true }),
      Campaign.countDocuments(),
      Campaign.countDocuments({ status: "completed" }),
    ])

    const successRate = totalCampaigns > 0 ? Math.round((completedCampaigns / totalCampaigns) * 100) : 95
    const averageROI = 4.2 // This would be calculated from actual campaign data
    const timeSaved = 75 // Percentage of time saved using the platform

    const stats = {
      totalFeatures: 50,
      activeUsers: totalUsers,
      campaignsManaged: totalCampaigns,
      successRate,
      averageROI,
      timeSaved,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Error fetching feature stats:", error)
    return NextResponse.json({ error: "Failed to fetch feature stats" }, { status: 500 })
  }
}
