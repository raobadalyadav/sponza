import nodemailer from "nodemailer"

// Update EmailOptions interface to support templates
interface EmailOptions {
  to: string
  subject: string
  html?: string
  text?: string
  template?: string
  data?: Record<string, any>
}

// Create transporter
export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
})

// Function to render template (example, replace with your actual template rendering logic)
function renderTemplate(template: string, data: Record<string, any>): string {
  if (template === "verify Aldo-email") {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #7c3aed;">Verify Your Email</h2>
        <p>Hello ${data.name},</p>
        <p>Please verify your email address to activate your Sponza account.</p>
        <a href="${data.verifyUrl}" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0;">Verify Email</a>
        <p>If you didn't sign up for Sponza, please ignore this email.</p>
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 14px;">
          Best regards,<br>
          The Sponza Team
        </p>
      </div>
    `
  }
  // Add more templates as needed
  return template // Fallback to raw template string if unknown
}

export async function sendEmail({ to, subject, html, text, template, data }: EmailOptions) {
  try {
    // Use template if provided, otherwise use html
    const emailHtml = template && data ? renderTemplate(template, data) : html
    const emailText = text || html?.replace(/<[^>]*>/g, "") || ""

    const info = await transporter.sendMail({
      from: `"Sponza Platform" <${process.env.EMAIL_USERNAME}>`,
      to,
      subject,
      html: emailHtml,
      text: emailText,
    })

    console.log("Email sent successfully:", info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error("Failed to send email:", error)
    throw new Error("Failed to send email")
  }
}

export async function sendWelcomeEmail(userEmail: string, userName: string) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #7c3aed;">Welcome to Sponza!</h2>
      <p>Hello ${userName},</p>
      <p>Welcome to Sponza, the premier influencer marketing platform!</p>
      <p>We're excited to have you join our community. Here's what you can do next:</p>
      <ul>
        <li>Complete your profile</li>
        <li>Explore available campaigns</li>
        <li>Connect with brands and influencers</li>
        <li>Start earning with sponsored content</li>
      </ul>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0;">Get Started</a>
      <p>If you have any questions, feel free to reach out to our support team.</p>
      <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="color: #6b7280; font-size: 14px;">
        Best regards,<br>
        The Sponza Team
      </p>
    </div>
  `

  return sendEmail({
    to: userEmail,
    subject: "Welcome to Sponza Platform!",
    html,
  })
}

export async function sendInvitationEmail(
  inviteeEmail: string,
  inviterName: string,
  inviteCode: string,
  role?: string,
) {
  const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/register?invite=${inviteCode}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #7c3aed;">You're Invited to Join Sponza!</h2>
      <p>Hello,</p>
      <p>${inviterName} has invited you to join Sponza${role ? ` as a ${role}` : ""}.</p>
      <p>Sponza is the premier platform connecting brands with influencers for authentic marketing campaigns.</p>
      <p>Click the button below to accept your invitation:</p>
      <a href="${inviteLink}" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0;">Accept Invitation</a>
      <p>Or use invitation code: <strong>${inviteCode}</strong></p>
      <p>This invitation will expire in 7 days.</p>
      <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="color: #6b7280; font-size: 14px;">
        Best regards,<br>
        The Sponza Team
      </p>
    </div>
  `

  return sendEmail({
    to: inviteeEmail,
    subject: `${inviterName} invited you to join Sponza!`,
    html,
  })
}
