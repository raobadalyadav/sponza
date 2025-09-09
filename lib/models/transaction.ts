import { Schema, model, models } from "mongoose"

export interface ITransaction {
  userId: string
  type: "campaign_payment" | "referral_reward" | "withdrawal" | "subscription" | "add_funds"
  amount: number
  status: "pending" | "completed" | "failed"
  description?: string
  relatedId?: string
  createdAt: Date
}

const transactionSchema = new Schema<ITransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["campaign_payment", "referral_reward", "withdrawal", "subscription", "add_funds"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    description: {
      type: String,
      trim: true,
    },
    relatedId: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
)

export const Transaction = models.Transaction || model<ITransaction>("Transaction", transactionSchema)
