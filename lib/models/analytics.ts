import { Schema, model, models } from "mongoose"

export interface IAnalytics {
  userId: string
  date: Date
  period: "daily" | "weekly" | "monthly" | "yearly"
  metrics: {
    impressions: number
    clicks: number
    engagementRate: number
    profileViews: number
    followerGrowth: number
  }
}

const analyticsSchema = new Schema<IAnalytics>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  period: {
    type: String,
    enum: ["daily", "weekly", "monthly", "yearly"],
    default: "monthly",
  },
  metrics: {
    impressions: {
      type: Number,
      default: 0,
    },
    clicks: {
      type: Number,
      default: 0,
    },
    engagementRate: {
      type: Number,
      default: 0,
    },
    profileViews: {
      type: Number,
      default: 0,
    },
    followerGrowth: {
      type: Number,
      default: 0,
    },
  },
})

const Analytics = models.Analytics || model<IAnalytics>("Analytics", analyticsSchema)
export default Analytics
