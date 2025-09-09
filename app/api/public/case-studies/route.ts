import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Campaign } from "@/lib/models/campaign"

export async function GET() {
  try {
    await connectDB()

    // Get successful campaigns with high ROI for case studies
    const caseStudies = await Campaign.aggregate([
      {
        $match: {
          status: "completed",
          "analytics.roi": { $gte: 200 }, // At least 200% ROI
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
      {
        $lookup: {
          from: "applications",
          localField: "_id",
          foreignField: "campaignId",
          as: "applications",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "applications.influencerId",
          foreignField: "_id",
          as: "influencers",
        },
      },
      {
        $unwind: "$brand",
      },
      {
        $addFields: {
          primaryInfluencer: { $arrayElemAt: ["$influencers", 0] },
        },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          brand: "$brand.name",
          influencer: "$primaryInfluencer.name",
          category: 1,
          budget: "$budget.total",
          reach: "$analytics.totalReach",
          engagement: "$analytics.totalEngagement",
          roi: "$analytics.roi",
          description: 1,
          image: "/placeholder.svg?height=300&width=400",
        },
      },
      {
        $sort: { roi: -1 },
      },
      {
        $limit: 12,
      },
    ])

    // Add some mock case studies if no real data
    const mockCaseStudies = [
      {
        _id: "mock1",
        title: "Fashion Brand Viral Campaign",
        brand: "StyleCo",
        influencer: "FashionGuru",
        category: "Fashion",
        budget: 150000,
        reach: 2500000,
        engagement: 180000,
        roi: 450,
        description:
          "A fashion brand's summer collection launch that went viral across Instagram and YouTube, featuring 5 top fashion influencers.",
        image: "/placeholder.svg?height=300&width=400",
      },
      {
        _id: "mock2",
        title: "Tech Product Launch Success",
        brand: "TechNova",
        influencer: "TechReviewer",
        category: "Technology",
        budget: 200000,
        reach: 1800000,
        engagement: 120000,
        roi: 380,
        description:
          "Smartphone launch campaign featuring tech reviewers and unboxing videos that drove massive pre-orders.",
        image: "/placeholder.svg?height=300&width=400",
      },
      {
        _id: "mock3",
        title: "Food Brand Recipe Series",
        brand: "TasteMakers",
        influencer: "ChefInfluencer",
        category: "Food",
        budget: 100000,
        reach: 1200000,
        engagement: 95000,
        roi: 320,
        description:
          "Recipe series featuring organic ingredients that increased brand awareness and drove significant sales growth.",
        image: "/placeholder.svg?height=300&width=400",
      },
    ]

    const finalCaseStudies = caseStudies.length > 0 ? caseStudies : mockCaseStudies

    return NextResponse.json({
      success: true,
      caseStudies: finalCaseStudies,
    })
  } catch (error) {
    console.error("Error fetching case studies:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch case studies" }, { status: 500 })
  }
}
