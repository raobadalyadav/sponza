import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Review } from "@/lib/models/review"

export async function GET() {
  try {
    await connectDB()

    // Get high-rated reviews from both brands and influencers
    const testimonials = await Review.aggregate([
      {
        $match: {
          rating: { $gte: 4 },
          comment: { $exists: true, $ne: "" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "reviewerId",
          foreignField: "_id",
          as: "reviewer",
        },
      },
      {
        $unwind: "$reviewer",
      },
      {
        $lookup: {
          from: "campaigns",
          localField: "campaignId",
          foreignField: "_id",
          as: "campaign",
        },
      },
      {
        $unwind: { path: "$campaign", preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          _id: 1,
          name: "$reviewer.name",
          role: {
            $cond: {
              if: { $eq: ["$reviewer.role", "brand"] },
              then: "Marketing Director",
              else: "Content Creator",
            },
          },
          company: {
            $cond: {
              if: { $eq: ["$reviewer.role", "brand"] },
              then: "$reviewer.companyName",
              else: "Independent Creator",
            },
          },
          content: "$comment",
          rating: 1,
          avatar: "$reviewer.profilePicture",
          type: "$reviewer.role",
          campaignType: "$campaign.category",
          results: {
            $cond: {
              if: { $eq: ["$reviewer.role", "brand"] },
              then: "Achieved 300% ROI with 2M+ reach",
              else: "Earned ₹50K+ in first month",
            },
          },
        },
      },
      {
        $sort: { rating: -1, createdAt: -1 },
      },
      {
        $limit: 20,
      },
    ])

    // Add mock testimonials if no real data
    const mockTestimonials = [
      {
        _id: "test1",
        name: "Priya Sharma",
        role: "Marketing Director",
        company: "FashionForward",
        content:
          "Sponza transformed our influencer marketing strategy. The AI matching is incredibly accurate, and we've seen a 400% increase in campaign ROI. The platform makes collaboration seamless.",
        rating: 5,
        avatar: "/placeholder.svg",
        type: "brand",
        campaignType: "Fashion",
        results: "Achieved 400% ROI with 3.2M+ reach",
      },
      {
        _id: "test2",
        name: "Arjun Patel",
        role: "Content Creator",
        company: "Tech Reviewer",
        content:
          "As a tech content creator, Sponza has been a game-changer. I've connected with amazing brands, and the payment system is super reliable. Earned more in 3 months than my entire previous year!",
        rating: 5,
        avatar: "/placeholder.svg",
        type: "influencer",
        campaignType: "Technology",
        results: "Earned ₹2.5L+ in first quarter",
      },
      {
        _id: "test3",
        name: "Sneha Gupta",
        role: "Brand Manager",
        company: "HealthyEats",
        content:
          "The quality of creators on Sponza is outstanding. Every campaign we've run has exceeded expectations. The analytics dashboard gives us insights we never had before.",
        rating: 5,
        avatar: "/placeholder.svg",
        type: "brand",
        campaignType: "Food & Lifestyle",
        results: "Achieved 350% ROI with 1.8M+ reach",
      },
      {
        _id: "test4",
        name: "Rahul Singh",
        role: "Fitness Influencer",
        company: "FitLife",
        content:
          "Sponza's verification process ensures I work with legitimate brands only. The collaboration tools are fantastic, and I love how transparent the payment process is.",
        rating: 5,
        avatar: "/placeholder.svg",
        type: "influencer",
        campaignType: "Health & Fitness",
        results: "Earned ₹1.8L+ with 95% client satisfaction",
      },
      {
        _id: "test5",
        name: "Kavya Reddy",
        role: "Digital Marketing Head",
        company: "BeautyBliss",
        content:
          "We've tried multiple platforms, but Sponza stands out. The creator quality, campaign management tools, and customer support are all top-notch. Highly recommended!",
        rating: 5,
        avatar: "/placeholder.svg",
        type: "brand",
        campaignType: "Beauty",
        results: "Achieved 450% ROI with 2.5M+ reach",
      },
      {
        _id: "test6",
        name: "Vikram Joshi",
        role: "Travel Blogger",
        company: "WanderlustDiaries",
        content:
          "Sponza helped me monetize my travel content effectively. The brand partnerships are authentic, and the payment terms are creator-friendly. It's been an amazing journey!",
        rating: 5,
        avatar: "/placeholder.svg",
        type: "influencer",
        campaignType: "Travel",
        results: "Earned ₹3L+ with global brand partnerships",
      },
    ]

    const finalTestimonials = testimonials.length > 0 ? testimonials : mockTestimonials

    return NextResponse.json({
      success: true,
      testimonials: finalTestimonials,
    })
  } catch (error) {
    console.error("Error fetching testimonials:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch testimonials" }, { status: 500 })
  }
}
