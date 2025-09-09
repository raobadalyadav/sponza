import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Blog } from "@/lib/models/blog"
import { verifyToken } from "@/lib/auth"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const blog = await Blog.findById(params.id).lean()

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 })
    }

    // Increment views
    await Blog.findByIdAndUpdate(params.id, { $inc: { views: 1 } })

    return NextResponse.json(blog)
  } catch (error) {
    console.error("Error fetching blog:", error)
    return NextResponse.json({ error: "Failed to fetch blog" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await verifyToken(token)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    await connectDB()

    const body = await request.json()
    const { title, content, excerpt, featuredImage, category, tags, status, seo } = body

    const blog = await Blog.findById(params.id)
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 })
    }

    // Update fields
    blog.title = title
    blog.content = content
    blog.excerpt = excerpt
    blog.featuredImage = featuredImage
    blog.category = category
    blog.tags = tags || []
    blog.status = status
    blog.seo = seo || {}

    // Update slug if title changed
    if (blog.isModified("title")) {
      const newSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")

      // Check if new slug already exists
      const existingBlog = await Blog.findOne({
        slug: newSlug,
        _id: { $ne: params.id },
      })

      if (existingBlog) {
        return NextResponse.json({ error: "A blog with this title already exists" }, { status: 400 })
      }

      blog.slug = newSlug
    }

    await blog.save()

    return NextResponse.json(blog)
  } catch (error) {
    console.error("Error updating blog:", error)
    return NextResponse.json({ error: "Failed to update blog" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await verifyToken(token)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    await connectDB()

    const blog = await Blog.findByIdAndDelete(params.id)

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Blog deleted successfully" })
  } catch (error) {
    console.error("Error deleting blog:", error)
    return NextResponse.json({ error: "Failed to delete blog" }, { status: 500 })
  }
}
