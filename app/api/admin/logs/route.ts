import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { AdminLog } from "@/lib/models/admin-log"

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

    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const severity = searchParams.get("severity")
    const timeRange = searchParams.get("timeRange") || "24h"
    const search = searchParams.get("search")
    const isExport = searchParams.get("export") === "true"
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "50")

    // Build time filter
    const timeFilter: any = {}
    const now = new Date()
    switch (timeRange) {
      case "1h":
        timeFilter.createdAt = { $gte: new Date(now.getTime() - 60 * 60 * 1000) }
        break
      case "24h":
        timeFilter.createdAt = { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) }
        break
      case "7d":
        timeFilter.createdAt = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) }
        break
      case "30d":
        timeFilter.createdAt = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) }
        break
    }

    // Build filter
    const filter: any = { ...timeFilter }
    if (category && category !== "all") filter.category = category
    if (severity && severity !== "all") filter.severity = severity
    if (search) {
      filter.$or = [
        { action: { $regex: search, $options: "i" } },
        { "adminId.name": { $regex: search, $options: "i" } },
        { "adminId.email": { $regex: search, $options: "i" } },
      ]
    }

    if (isExport) {
      // Export as CSV
      const logs = await AdminLog.find(filter).populate("adminId", "name email").sort({ createdAt: -1 }).limit(1000) // Limit for performance

      const csvHeaders = "Timestamp,Admin,Action,Category,Severity,IP Address,Affected Entities\n"
      const csvRows = logs
        .map((log) => {
          const timestamp = log.createdAt.toISOString()
          const admin = `"${log.adminId.name} (${log.adminId.email})"`
          const action = `"${log.action}"`
          const category = log.category
          const severity = log.severity
          const ipAddress = log.ipAddress || ""
          const affectedEntities = log.affectedEntities.length
          return `${timestamp},${admin},${action},${category},${severity},${ipAddress},${affectedEntities}`
        })
        .join("\n")

      const csv = csvHeaders + csvRows

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="admin-logs-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      })
    }

    const logs = await AdminLog.find(filter)
      .populate("adminId", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)

    const total = await AdminLog.countDocuments(filter)

    return NextResponse.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Get admin logs error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
