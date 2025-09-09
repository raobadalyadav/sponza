import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { BrandProfile } from "@/lib/models/brand-profile"
import { z } from "zod"

const brandProfileSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  website: z.string().url().optional().or(z.literal("")),
  industry: z.string().min(1, "Industry is required"),
  description: z.string().optional(),
  contactInfo: z.object({
    phone: z.string().optional(),
    address: z.string().optional(),
    contactEmail: z.string().email().optional().or(z.literal("")),
  }),
  socialMedia: z.object({
    instagram: z.string().optional(),
    twitter: z.string().optional(),
    linkedin: z.string().optional(),
    facebook: z.string().optional(),
  }),
  brandValues: z.array(z.string()),
  targetAudience: z.string().optional(),
  campaignPreferences: z.object({
    preferredPlatforms: z.array(z.string()),
    budgetRange: z.object({
      min: z.number().min(0),
      max: z.number().min(0),
    }),
    campaignTypes: z.array(z.string()),
  }),
})

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const profile = await BrandProfile.findOne({ userId: decoded.userId })

    return NextResponse.json({ profile })
  } catch (error) {
    console.error("Error fetching brand profile:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = brandProfileSchema.parse(body)

    const profile = new BrandProfile({
      ...validatedData,
      userId: decoded.userId,
    })

    await profile.save()

    return NextResponse.json({
      message: "Profile created successfully",
      profile,
    })
  } catch (error) {
    console.error("Error creating brand profile:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = brandProfileSchema.parse(body)

    const profile = await BrandProfile.findOneAndUpdate(
      { userId: decoded.userId },
      { ...validatedData, updatedAt: new Date() },
      { new: true, upsert: true },
    )

    return NextResponse.json({
      message: "Profile updated successfully",
      profile,
    })
  } catch (error) {
    console.error("Error updating brand profile:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
