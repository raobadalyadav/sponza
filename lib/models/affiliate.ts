import { Schema, model, models } from "mongoose"

export interface IAffiliate {
  userId: string
  referrerId: string
  referralCode: string
  rewardAmount: number
  totalReferrals: number
  totalEarnings: number
  status: "pending" | "active" | "inactive"
}

const affiliateSchema = new Schema<IAffiliate>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  referrerId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  referralCode: {
    type: String,
    required: true,
    unique: true,
  },
  rewardAmount: {
    type: Number,
    required: true,
    default: 500,
  },
  totalReferrals: {
    type: Number,
    default: 0,
  },
  totalEarnings: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ["pending", "active", "inactive"],
    default: "pending",
  },
})

export const Affiliate = models.Affiliate || model<IAffiliate>("Affiliate", affiliateSchema)
