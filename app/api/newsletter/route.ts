import { NextResponse, type NextRequest } from "next/server"
import { connectDB } from "@/lib/db"
import { Newsletter } from "@/lib/models/newsletter"
import { z } from "zod"

const subscribeSchema = z.object({
  email: z.string().email("Invalid email address"),
  preferences: z.array(z.string()).optional(),
})

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const { email, preferences } = subscribeSchema.parse(body)

    // Check if already subscribed
    const existing = await Newsletter.findOne({ email })
    if (existing) {
      if (existing.status === "active") {
        return NextResponse.json({
          error: "Email already subscribed"
        }, { status: 400 })
      }
      // Reactivate subscription
      existing.status = "active"
      existing.unsubscribedAt = undefined
      existing.preferences = preferences
      await existing.save()
      
      return NextResponse.json({
        message: "Newsletter subscription reactivated"
      })
    }

    // Create new subscription
    const newsletter = await Newsletter.create({
      email,
      preferences,
      status: "active",
    })

    return NextResponse.json({
      message: "Successfully subscribed to newsletter",
      newsletter
    }, { status: 201 })

  } catch (error) {
    console.error("Newsletter subscription error:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: "Invalid input",
        details: error.errors
      }, { status: 400 })
    }
    return NextResponse.json({
      error: "Internal server error"
    }, { status: 500 })
  }
}
