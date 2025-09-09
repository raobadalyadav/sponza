import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Campaign } from "@/lib/models/campaign"

export async function GET() {
  try {
    await connectDB()

    const featuredCampaigns = await Campaign.aggregate([
      {
        $match: {
          status: "published",
          timeline: {
            $elemMatch: {
              endDate: { $gte: new Date() },
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "brandId",
          foreignField: "_id",
          as: "brand",
        },
      },
      { $unwind: "$brand" },
      { $sort: { budget: -1, createdAt: -1 } },
      { $limit: 8 },
      {
        $project: {
          _id: 1,
          title: 1,
          brand: "$brand.name",
          budget: 1,
          category: 1,
          status: 1,
        },
      },
    ])

    return NextResponse.json({ campaigns: featuredCampaigns })
  } catch (error) {
    console.error("Error fetching featured campaigns:", error)
    return NextResponse.json({ error: "Failed to fetch featured campaigns" }, { status: 500 })
  }
}
