import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import {User} from "@/lib/models/user"
import {Campaign} from "@/lib/models/campaign"

export async function GET() {
  try {
    await connectDB()

    const [totalUsers, campaignsCompleted] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Campaign.countDocuments({ status: "completed" }),
    ])

    return NextResponse.json({
      foundedYear: 2025,
      totalUsers,
      campaignsCompleted,
      countriesServed: 1,
      teamSize: 25,
      totalRevenue: 134753,
    })
  } catch (error) {
    console.error("Error fetching company stats:", error)
    return NextResponse.json({ error: "Failed to fetch company statistics" }, { status: 500 })
  }
}
