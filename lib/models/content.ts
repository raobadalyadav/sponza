import mongoose from "mongoose"

const contentSchema = new mongoose.Schema(
  {
    influencerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
    },
    type: {
      type: String,
      enum: ["post", "story", "reel", "video", "blog", "other"],
      required: true,
    },
    platform: {
      type: String,
      enum: ["instagram", "youtube", "tiktok", "twitter", "linkedin", "facebook", "other"],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: String,
    content: {
      text: String,
      media: [
        {
          type: String,
          url: String,
          thumbnail: String,
        },
      ],
      hashtags: [String],
    },
    status: {
      type: String,
      enum: ["draft", "submitted", "approved", "rejected", "published"],
      default: "draft",
    },
    submittedAt: Date,
    approvedAt: Date,
    rejectedAt: Date,
    publishedAt: Date,
    publishedUrl: String,
    metrics: {
      views: { type: Number, default: 0 },
      likes: { type: Number, default: 0 },
      comments: { type: Number, default: 0 },
      shares: { type: Number, default: 0 },
      saves: { type: Number, default: 0 },
      clickThroughs: { type: Number, default: 0 },
      engagementRate: { type: Number, default: 0 },
    },
    feedback: {
      brandFeedback: String,
      influencerResponse: String,
      revisionRequested: { type: Boolean, default: false },
      revisionCount: { type: Number, default: 0 },
    },
    payment: {
      amount: Number,
      status: {
        type: String,
        enum: ["pending", "paid", "disputed"],
        default: "pending",
      },
      paidAt: Date,
    },
  },
  {
    timestamps: true,
  },
)

contentSchema.index({ influencerId: 1, campaignId: 1 })
contentSchema.index({ status: 1 })
contentSchema.index({ platform: 1 })

export const Content = mongoose.models.Content || mongoose.model("Content", contentSchema)
