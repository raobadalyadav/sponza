import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import {User} from "@/lib/models/user"
import {Campaign} from "@/lib/models/campaign"

export async function GET(request: Request) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q") || ""

    if (!query) {
      return NextResponse.json({ results: [] })
    }

    // Search users
    const users = await User.find({
      $or: [{ name: { $regex: query, $options: "i" } }, { email: { $regex: query, $options: "i" } }],
    }).limit(5)

    // Search campaigns
    const campaigns = await Campaign.find({
      title: { $regex: query, $options: "i" },
    }).limit(5)

    const results = {
      users,
      campaigns,
    }

    return NextResponse.json({ results })
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
