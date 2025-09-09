import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Campaign } from "@/lib/models/campaign"
import { Application } from "@/lib/models/application"
import { InfluencerProfile } from "@/lib/models/influencer-profile"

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

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "12")
    const platform = searchParams.get("platform")
    const minBudget = searchParams.get("minBudget")
    const maxBudget = searchParams.get("maxBudget")
    const niche = searchParams.get("niche")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") === "desc" ? -1 : 1

    // Get influencer profile for better matching
    const influencerProfile = await InfluencerProfile.findOne({ userId: decoded.userId })

    // Get campaigns the influencer has already applied to
    const appliedCampaigns = await Application.find({ influencerId: decoded.userId }).distinct("campaignId")

    // Build query
    const query: any = {
      status: "published",
      "timeline.endDate": { $gte: new Date() },
      _id: { $nin: appliedCampaigns }, // Exclude already applied campaigns
    }

    if (platform && platform !== "all") {
      query.targetPlatforms = { $in: [platform] }
    }

    if (minBudget) {
      query.budget = { $gte: Number.parseInt(minBudget) }
    }

    if (maxBudget) {
      query.budget = { ...query.budget, $lte: Number.parseInt(maxBudget) }
    }

    if (niche && niche !== "all") {
      query.category = niche
    }

    // Build sort object
    const sort: any = {}
    sort[sortBy] = sortOrder

    const campaigns = await Campaign.find(query)
      .populate("brandId", "name email profilePicture")
      .sort(sort)
      .limit(limit)
      .skip((page - 1) * limit)

    const total = await Campaign.countDocuments(query)

    // Calculate match scores if influencer profile exists
    const campaignsWithMatchScore = campaigns.map((campaign) => {
      let matchScore = 0
      const campaignObj = campaign.toObject()

      if (influencerProfile) {
        // Platform match
        const platformMatch = campaign.targetPlatforms.some((platform) =>
          influencerProfile.socialMediaStats.some((stat) => stat.platform === platform),
        )
        if (platformMatch) matchScore += 30

        // Niche match
        const nicheMatch = influencerProfile.niche.includes(campaign.category)
        if (nicheMatch) matchScore += 40

        // Budget appropriateness (based on influencer's pricing)
        const avgPricing =
          influencerProfile.pricingStructure.reduce((sum, p) => sum + p.price, 0) /
          (influencerProfile.pricingStructure.length || 1)
        if (campaign.budget >= avgPricing * 0.8 && campaign.budget <= avgPricing * 2) {
          matchScore += 20
        }

        // Rating bonus
        if (influencerProfile.averageRating >= 4.5) matchScore += 10
      }

      return {
        ...campaignObj,
        matchScore: Math.min(matchScore, 100),
      }
    })

    return NextResponse.json({
      campaigns: campaignsWithMatchScore,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching campaigns:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
