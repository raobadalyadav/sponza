import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { InfluencerProfile } from "@/lib/models/influencer-profile"

// GET /api/influencer/onboarding - Get onboarding progress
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

    // Get user and profile data
    const user = await User.findById(decoded.userId)
    const profile = await InfluencerProfile.findOne({ userId: decoded.userId })

    // Define onboarding checklist
    const checklist = [
      {
        id: "email_verified",
        title: "Verify Email Address",
        description: "Confirm your email to secure your account",
        completed: user?.emailVerified || false,
        required: true,
      },
      {
        id: "profile_photo",
        title: "Add Profile Photo",
        description: "Upload a professional profile picture",
        completed: !!(user?.profilePicture || profile?.profilePicture),
        required: true,
      },
      {
        id: "bio",
        title: "Write Bio",
        description: "Tell brands about yourself and your expertise",
        completed: !!(profile?.bio && profile.bio.length >= 50),
        required: true,
      },
      {
        id: "location",
        title: "Add Location",
        description: "Help brands find local influencers",
        completed: !!profile?.location,
        required: true,
      },
      {
        id: "niche",
        title: "Select Niche",
        description: "Choose your areas of expertise",
        completed: !!(profile?.niche && profile.niche.length > 0),
        required: true,
      },
      {
        id: "social_media",
        title: "Connect Social Media",
        description: "Link your social media accounts",
        completed: !!(profile?.socialMediaStats && profile.socialMediaStats.length > 0),
        required: true,
      },
      {
        id: "portfolio",
        title: "Add Portfolio Items",
        description: "Showcase your best work",
        completed: !!(profile?.portfolio && profile.portfolio.length > 0),
        required: false,
      },
      {
        id: "rates",
        title: "Set Your Rates",
        description: "Define your pricing for different content types",
        completed: !!(profile?.rates && Object.keys(profile.rates).length > 0),
        required: false,
      },
      {
        id: "availability",
        title: "Set Availability",
        description: "Let brands know when you're available",
        completed: !!profile?.availabilityStatus,
        required: false,
      },
      {
        id: "preferences",
        title: "Campaign Preferences",
        description: "Set your campaign preferences and requirements",
        completed: !!profile?.campaignPreferences,
        required: false,
      },
    ]

    // Calculate progress
    const completedItems = checklist.filter((item) => item.completed).length
    const totalItems = checklist.length
    const requiredItems = checklist.filter((item) => item.required)
    const completedRequiredItems = requiredItems.filter((item) => item.completed).length

    const progressPercentage = Math.round((completedItems / totalItems) * 100)
    const isComplete = completedRequiredItems === requiredItems.length

    // Generate tips based on incomplete items
    const tips = []
    const incompleteRequired = requiredItems.filter((item) => !item.completed)

    if (incompleteRequired.length > 0) {
      tips.push(`Complete ${incompleteRequired[0].title} to improve your profile`)
    }

    if (!profile?.socialMediaStats || profile.socialMediaStats.length === 0) {
      tips.push("Connect your social media accounts to get better campaign matches")
    }

    if (!profile?.portfolio || profile.portfolio.length === 0) {
      tips.push("Add portfolio items to showcase your work to brands")
    }

    if (tips.length === 0) {
      tips.push("Your profile looks great! Keep applying to campaigns to grow your influence")
    }

    // Next steps based on completion status
    const nextSteps = []

    if (!isComplete) {
      nextSteps.push({
        title: "Complete Required Profile Information",
        description: "Finish setting up your profile to start receiving campaign invitations",
        action: "Go to Profile",
        link: "/dashboard/influencer/profile",
      })
    } else {
      nextSteps.push({
        title: "Browse Available Campaigns",
        description: "Start applying to campaigns that match your niche",
        action: "View Campaigns",
        link: "/dashboard/influencer/campaigns",
      })

      if (!profile?.portfolio || profile.portfolio.length < 3) {
        nextSteps.push({
          title: "Build Your Portfolio",
          description: "Add more portfolio items to attract premium brands",
          action: "Add Portfolio",
          link: "/dashboard/influencer/profile#portfolio",
        })
      }
    }

    return NextResponse.json({
      progressPercentage,
      completedItems,
      totalItems,
      checklist,
      tips,
      isComplete,
      nextSteps,
    })
  } catch (error) {
    console.error("Get influencer onboarding error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
