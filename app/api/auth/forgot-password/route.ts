import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db"
import { User } from "@/lib/models/user"
import { generateToken } from "@/lib/auth"
import { sendEmail } from "@/lib/email"

const forgotPasswordSchema = z.object({
  email: z.string().email(),
})

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const { email } = forgotPasswordSchema.parse(body)

    const user = await User.findOne({ email })
    if (!user) {
      return NextResponse.json({ error: "No account found with this email" }, { status: 404 })
    }

    // Generate reset token (expires in 1 hour)
    const resetToken = generateToken({
      userId: user._id,
      email: user.email,
      type: "password_reset",
    })

    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${resetToken}`

    // Update user with reset token and expiry
    user.passwordResetToken = resetToken
    user.passwordResetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    await user.save()

    // Send reset email
    try {
      await sendEmail({
        to: email,
        subject: "Reset Your Password - Sponza",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #7c3aed;">Reset Your Password</h2>
            <p>Hello ${user.name},</p>
            <p>You requested to reset your password for your Sponza account.</p>
            <p>Click the button below to reset your password:</p>
            <a href="${resetLink}" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0;">Reset Password</a>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #6b7280;">${resetLink}</p>
            <p>This link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request this password reset, please ignore this email.</p>
            <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
              Best regards,<br>
              The Sponza Team
            </p>
          </div>
        `,
      })
    } catch (emailError) {
      console.error("Failed to send reset email:", emailError)
      return NextResponse.json({ error: "Failed to send reset email. Please try again." }, { status: 500 })
    }

    return NextResponse.json({
      message: "Password reset email sent successfully",
      success: true,
    })
  } catch (error) {
    console.error("Forgot password error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid email format", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Failed to process request" }, { status: 500 })
  }
}
