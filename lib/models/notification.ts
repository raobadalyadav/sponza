import { Schema, model, models } from "mongoose"

export interface INotification {
  _id: string
  userId: string
  type: string
  title: string
  message: string
  data?: any
  read: boolean
  readAt?: Date
  createdAt: Date
  updatedAt: Date
}

const notificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        "application_received",
        "application_accepted",
        "application_rejected",
        "campaign_completed",
        "payment_received",
        "withdrawal_processed",
        "message_received",
        "system_update",
      ],
    },
    title: {
      type: String,
      required: true,
      maxlength: 100,
    },
    message: {
      type: String,
      required: true,
      maxlength: 500,
    },
    data: {
      type: Schema.Types.Mixed,
    },
    read: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
)

// Index for efficient querying
notificationSchema.index({ userId: 1, createdAt: -1 })
notificationSchema.index({ userId: 1, read: 1 })

export const Notification = models.Notification || model<INotification>("Notification", notificationSchema)
