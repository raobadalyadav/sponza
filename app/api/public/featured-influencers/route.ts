import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { InfluencerProfile } from "@/lib/models/influencer-profile"

export async function GET() {
  try {
    await connectDB()

    const featuredInfluencers = await InfluencerProfile.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $match: {
          "user.isActive": true,
          "user.verificationStatus": "verified",
          availabilityStatus: "available",
        },
      },
      {
        $addFields: {
          totalFollowers: {
            $sum: "$socialMediaStats.followers",
          },
        },
      },
      { $sort: { averageRating: -1, totalFollowers: -1 } },
      { $limit: 20 },
      {
        $project: {
          _id: 1,
          name: "$user.name",
          niche: 1,
          followers: "$totalFollowers",
          rating: "$averageRating",
          profilePicture: "$user.profilePicture",
          platform: { $arrayElemAt: ["$socialMediaPlatforms", 0] },
          engagementRate: "$averageEngagementRate",
          completedCampaigns: "$totalCampaigns",
          location: "$location.city",
          bio: "$bio",
          recentWork: "$portfolio.images",
          monthlyViews: "$analytics.monthlyViews",
          averagePrice: "$pricing.averageRate",
        },
      },
    ])

    // Add mock data if no real influencers
    const mockInfluencers = [
      {
        _id: "inf1",
        name: "Priya Fashion",
        niche: ["Fashion", "Beauty", "Lifestyle"],
        followers: 250000,
        rating: 4.9,
        profilePicture: "/placeholder.svg",
        platform: "Instagram",
        engagementRate: 8.5,
        completedCampaigns: 45,
        location: "Mumbai",
        bio: "Fashion enthusiast sharing daily style inspiration and beauty tips. Collaborated with 50+ brands.",
        recentWork: ["/placeholder.svg"],
        monthlyViews: 1200000,
        averagePrice: 25000,
      },
      {
        _id: "inf2",
        name: "Tech Guru Arjun",
        niche: ["Technology", "Gadgets", "Reviews"],
        followers: 180000,
        rating: 4.8,
        profilePicture: "/placeholder.svg",
        platform: "YouTube",
        engagementRate: 12.3,
        completedCampaigns: 32,
        location: "Bangalore",
        bio: "Tech reviewer and gadget enthusiast. Helping people make informed tech decisions.",
        recentWork: ["/placeholder.svg"],
        monthlyViews: 2500000,
        averagePrice: 35000,
      },
      {
        _id: "inf3",
        name: "Fitness Diva",
        niche: ["Fitness", "Health", "Wellness"],
        followers: 320000,
        rating: 4.9,
        profilePicture: "/placeholder.svg",
        platform: "Instagram",
        engagementRate: 9.8,
        completedCampaigns: 58,
        location: "Delhi",
        bio: "Certified fitness trainer inspiring healthy lifestyle choices. 5+ years of experience.",
        recentWork: ["/placeholder.svg"],
        monthlyViews: 800000,
        averagePrice: 20000,
      },
      {
        _id: "inf4",
        name: "Foodie Explorer",
        niche: ["Food", "Travel", "Lifestyle"],
        followers: 195000,
        rating: 4.7,
        profilePicture: "/placeholder.svg",
        platform: "Instagram",
        engagementRate: 11.2,
        completedCampaigns: 41,
        location: "Pune",
        bio: "Food blogger exploring cuisines across India. Restaurant reviews and recipe creator.",
        recentWork: ["/placeholder.svg"],
        monthlyViews: 950000,
        averagePrice: 18000,
      },
      {
        _id: "inf5",
        name: "Travel Nomad",
        niche: ["Travel", "Adventure", "Photography"],
        followers: 275000,
        rating: 4.8,
        profilePicture: "/placeholder.svg",
        platform: "Instagram",
        engagementRate: 7.9,
        completedCampaigns: 36,
        location: "Goa",
        bio: "Travel photographer capturing India's hidden gems. Adventure seeker and storyteller.",
        recentWork: ["/placeholder.svg"],
        monthlyViews: 1100000,
        averagePrice: 30000,
      },
      {
        _id: "inf6",
        name: "Beauty Guru Sneha",
        niche: ["Beauty", "Skincare", "Makeup"],
        followers: 210000,
        rating: 4.9,
        profilePicture: "/placeholder.svg",
        platform: "YouTube",
        engagementRate: 10.5,
        completedCampaigns: 52,
        location: "Chennai",
        bio: "Makeup artist and beauty content creator. Skincare enthusiast with 100+ tutorials.",
        recentWork: ["/placeholder.svg"],
        monthlyViews: 1800000,
        averagePrice: 22000,
      },
    ]

    const finalInfluencers = featuredInfluencers.length > 0 ? featuredInfluencers : mockInfluencers

    return NextResponse.json({ influencers: finalInfluencers })
  } catch (error) {
    console.error("Error fetching featured influencers:", error)
    return NextResponse.json({ error: "Failed to fetch featured influencers" }, { status: 500 })
  }
}
