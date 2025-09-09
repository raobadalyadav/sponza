import mongoose from "mongoose"

export interface IBlog {
  _id?: string
  title: string
  slug: string
  content: string
  excerpt: string
  featuredImage?: string
  author: {
    id: string
    name: string
    avatar?: string
  }
  category: string
  tags: string[]
  status: "draft" | "published" | "archived"
  publishedAt?: Date
  readTime: number
  views: number
  likes: number
  seo: {
    metaTitle?: string
    metaDescription?: string
    keywords?: string[]
  }
  createdAt: Date
  updatedAt: Date
}

const blogSchema = new mongoose.Schema<IBlog>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    excerpt: {
      type: String,
      required: true,
      maxlength: 300,
    },
    featuredImage: {
      type: String,
      default: null,
    },
    author: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      name: {
        type: String,
        required: true,
      },
      avatar: String,
    },
    category: {
      type: String,
      required: true,
      enum: ["Marketing", "Influencer Tips", "Brand Stories", "Industry News", "Platform Updates", "Case Studies"],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    readTime: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    seo: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
    },
  },
  {
    timestamps: true,
  },
)

// Indexes
blogSchema.index({ slug: 1 })
blogSchema.index({ status: 1, publishedAt: -1 })
blogSchema.index({ category: 1 })
blogSchema.index({ tags: 1 })
blogSchema.index({ "author.id": 1 })

// Pre-save middleware to generate slug and calculate read time
blogSchema.pre("save", function (next) {
  if (this.isModified("title") && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  if (this.isModified("content")) {
    // Calculate read time (average 200 words per minute)
    const wordCount = this.content.split(/\s+/).length
    this.readTime = Math.ceil(wordCount / 200)
  }

  if (this.isModified("status") && this.status === "published" && !this.publishedAt) {
    this.publishedAt = new Date()
  }

  next()
})

export const Blog = mongoose.models.Blog || mongoose.model<IBlog>("Blog", blogSchema)
