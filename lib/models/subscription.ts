import { Schema, model, models } from "mongoose"

export interface ISubscription {
  _id: string
  userId: string
  planType:
    | "free"
    | "starter_monthly"
    | "starter_yearly"
    | "growth_monthly"
    | "growth_yearly"
    | "pro_monthly"
    | "pro_yearly"
    | "enterprise_monthly"
    | "enterprise_yearly"
  status: "pending" | "active" | "cancelled" | "expired"
  billingCycle: "monthly" | "yearly" | "free"
  razorpaySubscriptionId?: string
  startDate?: Date
  endDate?: Date
  metadata?: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    planType: {
      type: String,
      enum: [
        "free",
        "starter_monthly",
        "starter_yearly",
        "growth_monthly",
        "growth_yearly",
        "pro_monthly",
        "pro_yearly",
        "enterprise_monthly",
        "enterprise_yearly",
      ],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "active", "cancelled", "expired"],
      default: "pending",
      index: true,
    },
    billingCycle: {
      type: String,
      enum: ["monthly", "yearly", "free"],
      required: true,
    },
    razorpaySubscriptionId: {
      type: String,
      sparse: true,
      index: true,
    },
    startDate: {
      type: Date,
      index: true,
    },
    endDate: {
      type: Date,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
)

// Compound indexes for efficient queries
subscriptionSchema.index({ userId: 1, status: 1 })
subscriptionSchema.index({ userId: 1, createdAt: -1 })
subscriptionSchema.index({ endDate: 1, status: 1 })

export const Subscription = models.Subscription || model<ISubscription>("Subscription", subscriptionSchema)
