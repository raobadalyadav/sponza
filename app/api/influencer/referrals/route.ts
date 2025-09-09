import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { Transaction } from "@/lib/models/transaction"

// GET /api/influencer/referrals - Get referral data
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

    // Get user to get referral code
    const user = await User.findById(decoded.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Generate referral code if not exists
    let referralCode = user.referralCode
    if (!referralCode) {
      referralCode = `${user.name.replace(/\s+/g, "").toUpperCase().slice(0, 3)}${Math.random().toString(36).substr(2, 6).toUpperCase()}`
      await User.findByIdAndUpdate(decoded.userId, { referralCode })
    }

    // Get referred users
    const referredUsers = await User.find({ referredBy: referralCode })
      .select("name email createdAt")
      .sort({ createdAt: -1 })

    // Get referral earnings
    const referralTransactions = await Transaction.find({
      userId: decoded.userId,
      type: "referral_bonus",
    }).sort({ createdAt: -1 })

    const totalReferrals = referredUsers.length
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const thisMonthReferrals = referredUsers.filter((user) => {
      const userDate = new Date(user.createdAt)
      return userDate.getMonth() === currentMonth && userDate.getFullYear() === currentYear
    }).length

    const totalEarnings = referralTransactions
      .filter((t) => t.status === "completed")
      .reduce((sum, t) => sum + t.amount, 0)

    const pendingEarnings = referralTransactions
      .filter((t) => t.status === "pending")
      .reduce((sum, t) => sum + t.amount, 0)

    const recentReferrals = referredUsers.slice(0, 10).map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      joinedAt: user.createdAt,
      status: "active", // You can add more logic here
      earnings: 500, // Default referral bonus
    }))

    const tips = [
      "Share your referral code on social media to reach more people",
      "Explain the benefits of joining Sponza when sharing your code",
      "Engage with your network and mention how Sponza has helped you",
      "Create content about your experience with Sponza",
      "Join influencer communities and share your referral code",
    ]

    return NextResponse.json({
      referralCode,
      totalReferrals,
      thisMonthReferrals,
      totalEarnings,
      pendingEarnings,
      recentReferrals,
      tips,
    })
  } catch (error) {
    console.error("Get influencer referrals error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
