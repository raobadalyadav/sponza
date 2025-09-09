import { Schema, model, models } from "mongoose"

export interface IContact {
  firstName: string
  lastName: string
  email: string
  subject: string
  message: string
  status: "new" | "read" | "replied" | "resolved"
  submittedAt: Date
  updatedAt: Date
}

const contactSchema = new Schema<IContact>({
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  subject: {
    type: String,
    required: true,
    enum: ["general", "technical", "billing", "partnership", "feedback"],
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ["new", "read", "replied", "resolved"],
    default: "new",
  },
}, {
  timestamps: true,
})

export const Contact = models.Contact || model<IContact>("Contact", contactSchema)
