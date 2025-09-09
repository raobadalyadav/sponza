import mongoose from "mongoose"

const chatSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    type: {
      type: String,
      enum: ["direct", "group", "support"],
      default: "direct",
    },
    title: String,
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metadata: {
      campaignId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Campaign",
      },
      applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application",
      },
    },
  },
  {
    timestamps: true,
  },
)

chatSchema.index({ participants: 1 })
chatSchema.index({ updatedAt: -1 })

export const Chat = mongoose.models.Chat || mongoose.model("Chat", chatSchema)
