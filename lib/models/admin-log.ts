import mongoose from "mongoose"

const adminLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
      maxlength: 500,
    },
    category: {
      type: String,
      enum: ["user_management", "campaign_moderation", "payment_processing", "system_settings", "security"],
      default: "system_settings",
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    affectedEntities: [
      {
        type: mongoose.Schema.Types.ObjectId,
      },
    ],
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  },
)


export const AdminLog = mongoose.models.AdminLog || mongoose.model("AdminLog", adminLogSchema)
