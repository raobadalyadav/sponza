import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import {AdminLog} from "@/lib/models/admin-log"
import { verifyToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const activities = await AdminLog.find().sort({ createdAt: -1 }).limit(20).populate("user", "name email")

    return NextResponse.json({ activities })
  } catch (error) {
    console.error("Activity API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
