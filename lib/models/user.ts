import { Schema, model, models } from "mongoose"

export interface IUser {
  _id: string
  name: string
  email: string
  password?: string
  profilePicture?: string
  role: "brand" | "influencer" | "admin"
  emailVerified: boolean
  verificationToken?: string
  verificationTokenExpiry?: Date
  passwordResetToken?: string
  passwordResetTokenExpiry?: Date
  isActive: boolean
  isSuspended: boolean
  createdAt: Date
  updatedAt: Date
  referredBy?: string
  verificationStatus: "pending" | "verified" | "rejected"
  suspensionReason?: string
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      trim: true,
      minlength: 6,
      select: false, // Don't include password in queries by default
    },
    profilePicture: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ["brand", "influencer", "admin"],
      default: "influencer",
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: {
      type: String,
      trim: true,
    },
    verificationTokenExpiry: {
      type: Date,
    },
    passwordResetToken: {
      type: String,
      trim: true,
    },
    passwordResetTokenExpiry: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    referredBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    suspensionReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
)

// Index for better query performance
userSchema.index({ email: 1 })
userSchema.index({ role: 1 })
userSchema.index({ isActive: 1 })
userSchema.index({ verificationStatus: 1 })

export const User = models.User || model<IUser>("User", userSchema)
