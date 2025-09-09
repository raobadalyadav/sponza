import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { BrandProfile } from "@/lib/models/brand-profile"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "12")
    const niche = searchParams.get("niche")
    const platform = searchParams.get("platform")
    const minFollowers = searchParams.get("minFollowers")
    const maxFollowers = searchParams.get("maxFollowers")
    const location = searchParams.get("location")
    const availability = searchParams.get("availability")
    const minRating = searchParams.get("minRating")

    // Get brand profile for matching
    const brandProfile = await BrandProfile.findOne({ userId: decoded.userId })

    // Build query
    const query: any = {}

    if (niche && niche !== "all") {
      query.niche = { $in: [niche] }
    }

    if (platform && platform !== "all") {
      query["socialMediaStats.platform"] = platform.toLowerCase()
    }

    if (minFollowers) {
      query["socialMediaStats.followers"] = { $gte: Number.parseInt(minFollowers) }
    }

    if (maxFollowers) {
      if (query["socialMediaStats.followers"]) {
        query["socialMediaStats.followers"].$lte = Number.parseInt(maxFollowers)
      } else {
        query["socialMediaStats.followers"] = { $lte: Number.parseInt(maxFollowers) }
      }
    }

    if (location) {
      query.location = { $regex: location, $options: "i" }
    }

    if (availability && availability !== "all") {
      query.availabilityStatus = availability
    }

    if (minRating) {
      query.averageRating = { $gte: Number.parseFloat(minRating) }
    }

    const skip = (page - 1) * limit

    // Get influencers with populated user data
    const influencers = await InfluencerProfile.find(query)
      .populate("userId", "name email profilePicture verificationStatus")
      .sort({ averageRating: -1, totalReviews: -1 })
      .skip(skip)
      .limit(limit)

    // Calculate match scores based on brand preferences
    const influencersWithScores = influencers.map((influencer) => {
      let matchScore = 0
      const matchReasons: string[] = []

      if (brandProfile) {
        // Match based on niche
        if (brandProfile.brandValues?.some((value) => influencer.niche?.includes(value))) {
          matchScore += 30
          matchReasons.push("Matching brand values")
        }

        // Match based on location
        if (brandProfile.contactInfo?.address && influencer.location) {
          const brandLocation = brandProfile.contactInfo.address.toLowerCase()
          const influencerLocation = influencer.location.toLowerCase()
          if (brandLocation.includes(influencerLocation) || influencerLocation.includes(brandLocation)) {
            matchScore += 20
            matchReasons.push("Same location")
          }
        }

        // Match based on preferred platforms
        if (brandProfile.campaignPreferences?.preferredPlatforms?.length) {
          const hasMatchingPlatform = influencer.socialMediaStats?.some((stat) =>
            brandProfile.campaignPreferences.preferredPlatforms.includes(stat.platform),
          )
          if (hasMatchingPlatform) {
            matchScore += 25
            matchReasons.push("Preferred platform")
          }
        }

        // High rating bonus
        if (influencer.averageRating >= 4.5) {
          matchScore += 15
          matchReasons.push("High rating")
        }

        // Active status bonus
        if (influencer.availabilityStatus === "available") {
          matchScore += 10
          matchReasons.push("Currently available")
        }
      }

      return {
        ...influencer.toObject(),
        matchScore: Math.min(matchScore, 100),
        matchReasons,
      }
    })

    const total = await InfluencerProfile.countDocuments(query)

    return NextResponse.json({
      influencers: influencersWithScores,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error discovering influencers:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
