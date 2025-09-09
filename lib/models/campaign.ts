import { Schema, model, models } from "mongoose"

export interface ICampaign {
  _id: string
  brandId: string
  title: string
  description: string
  category: string
  targetPlatforms: string[]
  targetAudience: {
    age: string
    gender: string
    location: string[]
    interests: string[]
  }
  budget: number
  pricingDetails: {
    platform: string
    rate: number
  }[]
  timeline: {
    startDate: Date
    endDate: Date
  }
  deliverables: string[]
  status: "draft" | "published" | "in-progress" | "completed" | "cancelled"
  metrics: {
    reach: number
    impressions: number
    engagementRate: number
    clicks: number
    conversions: number
    likes: number
    comments: number
    shares: number
    saves: number
    views: number
    websiteVisits: number
    sales: number
  }
  estimatedReach: number
  contentExamples: string[]
  additionalNotes: string
  createdAt: Date
  updatedAt: Date
}

const campaignSchema = new Schema<ICampaign>(
  {
    brandId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    targetPlatforms: [
      {
        type: String,
        required: true,
        enum: ["Instagram", "YouTube", "TikTok", "Twitter", "LinkedIn", "Facebook"],
      },
    ],
    targetAudience: {
      age: {
        type: String,
        required: true,
        enum: ["13-17", "18-24", "25-34", "35-44", "45-54", "55+"],
      },
      gender: {
        type: String,
        required: true,
        enum: ["Male", "Female", "Other"],
      },
      location: [
        {
          type: String,
          required: true,
          trim: true,
        },
      ],
      interests: [
        {
          type: String,
          required: true,
          trim: true,
        },
      ],
    },
    budget: {
      type: Number,
      required: true,
      min: 0,
    },
    pricingDetails: [
      {
        platform: {
          type: String,
          required: true,
          enum: ["Instagram", "YouTube", "TikTok", "Twitter", "LinkedIn", "Facebook"],
        },
        rate: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
    timeline: {
      startDate: {
        type: Date,
        required: true,
      },
      endDate: {
        type: Date,
        required: true,
      },
    },
    deliverables: [
      {
        type: String,
        required: true,
        trim: true,
      },
    ],
    status: {
      type: String,
      enum: ["draft", "published", "in-progress", "completed", "cancelled"],
      default: "draft",
    },
    metrics: {
      reach: {
        type: Number,
        default: 0,
      },
      impressions: {
        type: Number,
        default: 0,
      },
      engagementRate: {
        type: Number,
        default: 0,
      },
      clicks: {
        type: Number,
        default: 0,
      },
      conversions: {
        type: Number,
        default: 0,
      },
      likes: {
        type: Number,
        default: 0,
      },
      comments: {
        type: Number,
        default: 0,
      },
      shares: {
        type: Number,
        default: 0,
      },
      saves: {
        type: Number,
        default: 0,
      },
      views: {
        type: Number,
        default: 0,
      },
      websiteVisits: {
        type: Number,
        default: 0,
      },
      sales: {
        type: Number,
        default: 0,
      },
    },
    estimatedReach: {
      type: Number,
      default: 0,
    },
    contentExamples: [
      {
        type: String,
        trim: true,
      },
    ],
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  },
)

export const Campaign = models.Campaign || model<ICampaign>("Campaign", campaignSchema)
