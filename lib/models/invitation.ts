import { Schema, model, models } from "mongoose"

export interface IInvitation {
  _id: string
  code: string
  inviterId: string
  inviteeEmail?: string
  inviteeId?: string
  type: "referral" | "admin_invite" | "brand_invite"
  status: "pending" | "used" | "expired"
  expiresAt: Date
  usedAt?: Date
  metadata?: {
    role?: string
    permissions?: string[]
    campaignId?: string
  }
  createdAt: Date
  updatedAt: Date
}

const invitationSchema = new Schema<IInvitation>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    inviterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    inviteeEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    inviteeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    type: {
      type: String,
      enum: ["referral", "admin_invite", "brand_invite"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "used", "expired"],
      default: "pending",
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    usedAt: {
      type: Date,
    },
    metadata: {
      role: {
        type: String,
        enum: ["brand", "influencer", "admin"],
      },
      permissions: [String],
      campaignId: {
        type: Schema.Types.ObjectId,
        ref: "Campaign",
      },
    },
  },
  {
    timestamps: true,
  },
)

export const Invitation = models.Invitation || model<IInvitation>("Invitation", invitationSchema)
