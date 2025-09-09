import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Campaign } from "@/lib/models/campaign"
import { InfluencerProfile } from "@/lib/models/influencer-profile"
import { Application } from "@/lib/models/application"

interface CampaignWithScore {
  campaign: any
  matchScore: number
  matchReasons: string[]
}

// GET /api/influencer/recommendations - Get campaign recommendations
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
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    // Get influencer profile
    const profile = await InfluencerProfile.findOne({ userId: decoded.userId })

    // Get campaigns the influencer has already applied to
    const appliedCampaigns = await Application.find({ influencerId: decoded.userId }).select("campaignId")

    const appliedCampaignIds = appliedCampaigns.map((app) => app.campaignId)

    // Get available campaigns
    const campaignQuery: any = {
      status: "published",
      "timeline.endDate": { $gte: new Date() },
      _id: { $nin: appliedCampaignIds },
    }

    // Filter by influencer's niche if available
    if (profile?.niche && profile.niche.length > 0) {
      campaignQuery.targetNiche = { $in: profile.niche }
    }

    const campaigns = await Campaign.find(campaignQuery)
      .populate("brandId", "name email")
      .sort({ createdAt: -1 })
      .limit(limit * 2) // Get more to filter and score

    // Score campaigns based on match criteria
    const scoredCampaigns = campaigns.map((campaign) => {
      let matchScore = 0
      const matchReasons = []

      // Niche match (40% weight)
      if (profile?.niche && campaign.targetNiche) {
        const nicheMatch = profile.niche.some((niche) => campaign.targetNiche.includes(niche))
        if (nicheMatch) {
          matchScore += 40
          matchReasons.push("Matches your niche expertise")
        }
      }

      // Follower count match (30% weight)
      if (profile?.socialMediaStats && campaign.requirements?.minFollowers) {
        const totalFollowers = profile.socialMediaStats.reduce(
          (sum: number, stat: any) => sum + (stat.followers || 0),
          0,
        )
        if (totalFollowers >= campaign.requirements.minFollowers) {
          matchScore += 30
          matchReasons.push("Meets follower requirements")
        }
      }

      // Platform match (20% weight)
      if (profile?.socialMediaStats && campaign.targetPlatforms) {
        const profilePlatforms = profile.socialMediaStats.map((stat: any) => stat.platform)
        const platformMatch = campaign.targetPlatforms.some((platform: string) => profilePlatforms.includes(platform))
        if (platformMatch) {
          matchScore += 20
          matchReasons.push("Available on target platforms")
        }
      }

      // Budget attractiveness (10% weight)
      if (campaign.budget >= 5000) {
        matchScore += 10
        matchReasons.push("High budget campaign")
      }

      return {
        ...campaign.toObject(),
        matchScore: Math.min(matchScore, 100),
        matchReasons,
      }
    })

    // Sort by match score and take top results
    const recommendations = scoredCampaigns.sort((a, b) => b.matchScore - a.matchScore).slice(0, limit)

    // Generate insights
    const insights = {
      totalRecommendations: recommendations.length,
      averageMatchScore:
        recommendations.length > 0
          ? Math.round(recommendations.reduce((sum, rec) => sum + rec.matchScore, 0) / recommendations.length)
          : 0,
      topCategories: profile?.niche || [],
      improvementTips: [],
    }

    // Add improvement tips based on profile completeness
    if (!profile?.bio) {
      insights.improvementTips.push("Add a compelling bio to get better matches")
    }
    if (!profile?.socialMediaStats || profile.socialMediaStats.length === 0) {
      insights.improvementTips.push("Connect your social media accounts for better recommendations")
    }
    if (!profile?.niche || profile.niche.length === 0) {
      insights.improvementTips.push("Select your niche areas to get targeted campaigns")
    }

    const profileOptimization = [
      {
        area: "Profile Completion",
        score: profile
          ? (profile.bio ? 25 : 0) +
            (profile.location ? 25 : 0) +
            (profile.niche?.length > 0 ? 25 : 0) +
            (profile.socialMediaStats?.length > 0 ? 25 : 0)
          : 0,
        suggestions: insights.improvementTips,
      },
    ]

    return NextResponse.json({
      recommendations,
      insights,
      profileOptimization,
    })
  } catch (error) {
    console.error("Get influencer recommendations error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
