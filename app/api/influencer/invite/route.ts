import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { User } from "@/lib/models/user"
import { sendEmail } from "@/lib/email"

export async function POST(request: NextRequest) {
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

    const { email, message } = await request.json()

    if (!email || !message) {
      return NextResponse.json({ error: "Email and message are required" }, { status: 400 })
    }

    // Get user's referral code
    const user = await User.findById(decoded.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Generate referral code if not exists
    if (!user.referralCode) {
      user.referralCode = `REF${user._id.toString().slice(-8).toUpperCase()}`
      await user.save()
    }

    // Check if email is already registered
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 400 })
    }

    // Create referral link
    const referralLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/register?ref=${user.referralCode}`

    // Send invitation email
    const emailContent = `
      <h2>You're Invited to Join Our Influencer Platform!</h2>
      <p>Hi there!</p>
      <p>${user.name} has invited you to join our amazing influencer marketing platform.</p>
      <p><strong>Personal message from ${user.name}:</strong></p>
      <blockquote style="border-left: 4px solid #3b82f6; padding-left: 16px; margin: 16px 0; font-style: italic;">
        ${message}
      </blockquote>
      <p>Join thousands of influencers who are already earning money through brand partnerships!</p>
      <div style="margin: 24px 0;">
        <a href="${referralLink}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Join Now & Start Earning
        </a>
      </div>
      <p><strong>What you'll get:</strong></p>
      <ul>
        <li>Access to exclusive brand campaigns</li>
        <li>Competitive rates and fast payments</li>
        <li>Professional support and guidance</li>
        <li>Analytics and performance tracking</li>
      </ul>
      <p>Best regards,<br>The Sponza Team</p>
    `

    await sendEmail({
      to: email,
      subject: `${user.name} invited you to join our influencer platform!`,
      html: emailContent,
    })

    return NextResponse.json({
      message: "Invitation sent successfully",
      referralLink,
    })
  } catch (error) {
    console.error("Error sending invite:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
