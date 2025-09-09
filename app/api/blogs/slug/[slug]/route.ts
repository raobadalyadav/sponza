import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Blog } from "@/lib/models/blog"

export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    await connectDB()

    const blog = await Blog.findOne({
      slug: params.slug,
      status: "published",
    }).lean()

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 })
    }

    // Increment views
    await Blog.findByIdAndUpdate(blog._id, { $inc: { views: 1 } })

    return NextResponse.json(blog)
  } catch (error) {
    console.error("Error fetching blog by slug:", error)
    return NextResponse.json({ error: "Failed to fetch blog" }, { status: 500 })
  }
}
