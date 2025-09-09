import mongoose from "mongoose"

const feedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["campaign", "platform", "feature", "bug"],
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "resolved", "dismissed"],
      default: "pending",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    aiAnalysis: {
      sentiment: {
        type: String,
        enum: ["positive", "negative", "neutral"],
      },
      keywords: [String],
      category: String,
      priority: String,
      actionRequired: {
        type: Boolean,
        default: false,
      },
    },
    adminResponse: String,
    attachments: [String],
  },
  {
    timestamps: true,
  },
)

export const Feedback = mongoose.models.Feedback || mongoose.model("Feedback", feedbackSchema)
