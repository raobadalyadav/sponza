import { Schema, model, models } from "mongoose"

export interface INewsletter {
  email: string
  status: "active" | "unsubscribed"
  subscribedAt: Date
  unsubscribedAt?: Date
  preferences?: string[]
}

const newsletterSchema = new Schema<INewsletter>({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  status: {
    type: String,
    enum: ["active", "unsubscribed"],
    default: "active",
  },
  subscribedAt: {
    type: Date,
    default: Date.now,
  },
  unsubscribedAt: {
    type: Date,
  },
  preferences: [{
    type: String,
    enum: ["marketing", "product", "company", "industry"],
  }],
}, {
  timestamps: true,
})

export const Newsletter = models.Newsletter || model<INewsletter>("Newsletter", newsletterSchema)
