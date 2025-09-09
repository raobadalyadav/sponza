import { Schema, model, models } from "mongoose"

export interface IApplication {
  _id: string
  campaignId: string
  influencerId: string
  proposal: string
  pricing: number
  status: "applied" | "accepted" | "rejected" | "completed"
  submittedAt: Date
  reviewedAt?: Date
  completedAt?: Date
  feedback?: string
  deliverables?: Array<{
    type: string
    url: string
    submittedAt: Date
    approved: boolean
  }>
  createdAt: Date
  updatedAt: Date
}

const applicationSchema = new Schema<IApplication>(
  {
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
    },
    influencerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    proposal: {
      type: String,
      required: true,
      minlength: 50,
      maxlength: 1000,
    },
    pricing: {
      type: Number,
      required: true,
      min: 100,
      max: 1000000,
    },
    status: {
      type: String,
      enum: ["applied", "accepted", "rejected", "completed"],
      default: "applied",
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
    feedback: {
      type: String,
      maxlength: 500,
    },
    deliverables: [
      {
        type: {
          type: String,
          required: true,
        },
        url: {
          type: String,
          required: true,
        },
        submittedAt: {
          type: Date,
          default: Date.now,
        },
        approved: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
)

// Compound index to prevent duplicate applications
applicationSchema.index({ campaignId: 1, influencerId: 1 }, { unique: true })

export const Application = models.Application || model<IApplication>("Application", applicationSchema)
