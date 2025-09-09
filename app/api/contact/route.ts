import { NextResponse, type NextRequest } from "next/server"
import { connectDB } from "@/lib/db"
import { Contact } from "@/lib/models/contact"
import { z } from "zod"

const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.enum(["general", "technical", "billing", "partnership", "feedback"]),
  message: z.string().min(10, "Message must be at least 10 characters long"),
})

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const validatedData = contactSchema.parse(body)

    const contact = await Contact.create(validatedData)

    //TODO Here you could add email notification logic
    // await sendNotificationEmail(contact)

    return NextResponse.json({
      message: "Message sent successfully",
      contact
    }, { status: 201 })

  } catch (error) {
    console.error("Contact form submission error:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: "Invalid input",
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      }, { status: 400 })
    }
    return NextResponse.json({
      error: "Internal server error"
    }, { status: 500 })
  }
}
