import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import {BrandProfile} from "@/lib/models/brand-profile"

export async function GET() {
  try {
    await connectDB()

    // Get top-rated brands with completed campaigns
    const brands = await BrandProfile.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: "$user",
      },
      {
        $lookup: {
          from: "campaigns",
          localField: "userId",
          foreignField: "brandId",
          as: "campaigns",
        },
      },
      {
        $addFields: {
          campaignsCount: { $size: "$campaigns" },
          completedCampaigns: {
            $size: {
              $filter: {
                input: "$campaigns",
                cond: { $eq: ["$$this.status", "completed"] },
              },
            },
          },
        },
      },
      {
        $match: {
          campaignsCount: { $gte: 1 },
          "user.isVerified": true,
        },
      },
      {
        $project: {
          _id: 1,
          name: "$user.name",
          logo: "$user.profilePicture",
          industry: "$industry",
          campaignsCount: "$completedCampaigns",
          rating: { $ifNull: ["$averageRating", 4.5] },
          description: "$description",
        },
      },
      {
        $sort: { rating: -1, campaignsCount: -1 },
      },
      {
        $limit: 12,
      },
    ])

    return NextResponse.json({
      success: true,
      brands: brands || [],
    })
  } catch (error) {
    console.error("Error fetching featured brands:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch featured brands" }, { status: 500 })
  }
}
