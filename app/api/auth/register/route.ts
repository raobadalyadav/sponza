import bcrypt from "bcryptjs"
import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { Invitation } from "@/lib/models/invitation"
import { Subscription } from "@/lib/models/subscription"
import { User } from "@/lib/models/user"
import { connectDB } from "@/lib/db"
import { sendEmail } from "@/lib/email"

const schema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["brand", "influencer", "admin"]).default("influencer"),
  inviteCode: z.string().optional(),
  plan: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const validatedData = schema.parse(body)
    let invitation: any = null

    // Check if invite code is valid
    if (validatedData.inviteCode) {
      invitation = await Invitation.findOne({
        code: validatedData.inviteCode,
        status: "pending",
      }).populate("inviterId", "name")

      if (!invitation) {
        return NextResponse.json({ error: "Invalid invitation code" }, { status: 400 })
      }

      // Check if email matches invite
      if (invitation.inviteeEmail && invitation.inviteeEmail !== validatedData.email) {
        return NextResponse.json({ error: "Email does not match invitation" }, { status: 400 })
      }

      // Check if invite has expired
      if (invitation.expiresAt && invitation.expiresAt < new Date()) {
        return NextResponse.json({ error: "Invitation code has expired" }, { status: 400 })
      }
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: validatedData.email })
    if (existingUser) {
      return NextResponse.json({ error: "Email already exists" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12)

    // Determine user role
    let userRole = validatedData.role
    if (invitation?.metadata?.role) {
      userRole = invitation.metadata.role
    }

    // Create user
    const user = new User({
      name: validatedData.name,
      email: validatedData.email,
      password: hashedPassword,
      role: userRole,
      emailVerified: false,
      isActive: true,
      verificationStatus: "pending",
    })

    await user.save()

    // Determine subscription plan
    let planType = "free"
    if (validatedData.plan) {
      switch (validatedData.plan.toLowerCase()) {
        case "starter":
          planType = "free"
          break
        case "professional":
          planType = "professional"
          break
        case "enterprise":
          planType = "enterprise"
          break
        default:
          planType = "free"
      }
    }

    // Create subscription
    const subscription = new Subscription({
      userId: user._id,
      planType: planType,
      billingCycle: planType === "free" ? "free" : "monthly",
      status: "active",
      startDate: new Date(),
    })

    await subscription.save()

    // Update invitation status
    if (validatedData.inviteCode && invitation) {
      await Invitation.findOneAndUpdate(
        { code: validatedData.inviteCode },
        {
          status: "accepted",
          acceptedBy: user._id,
          acceptedAt: new Date(),
        },
      )
    }

    // Send verification email
    try {
      await sendEmail({
        to: user.email,
        subject: "Verify Your Email - Sponza",
        template: "verify-email",
        data: {
          name: user.name,
          verifyUrl: `${process.env.NEXT_PUBLIC_APP_URL}/auth/verify-email?token=${user._id}`,
        },
      })
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError)
    }

    // Prepare response data
    const responseData: any = {
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      subscription: {
        plan: subscription.planType,
        status: subscription.status,
      },
    }

    // Add invitation info if applicable
    if (invitation) {
      responseData.invitation = {
        inviterName: invitation.inviterId?.name || "Unknown",
        code: invitation.code,
      }
    }

    return NextResponse.json(responseData, { status: 201 })
  } catch (error) {
    console.error("Registration error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid input data",
          details: error.errors.map((e) => ({ field: e.path.join("."), message: e.message })),
        },
        { status: 400 },
      )
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
