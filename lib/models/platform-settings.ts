import mongoose from "mongoose"

const platformSettingsSchema = new mongoose.Schema(
  {
    general: {
      platformName: {
        type: String,
        required: true,
        default: "Sponza",
      },
      platformDescription: {
        type: String,
        default: "The ultimate influencer marketing platform",
      },
      supportEmail: {
        type: String,
        required: true,
        default: "support@sponza.in",
      },
      maintenanceMode: {
        type: Boolean,
        default: false,
      },
      registrationEnabled: {
        type: Boolean,
        default: true,
      },
      emailVerificationRequired: {
        type: Boolean,
        default: true,
      },
    },
    payments: {
      razorpayEnabled: {
        type: Boolean,
        default: false,
      },
      razorpayKeyId: String,
      razorpayKeySecret: String,
      platformFeePercentage: {
        type: Number,
        default: 10,
        min: 0,
        max: 100,
      },
      minimumWithdrawal: {
        type: Number,
        default: 1000,
        min: 0,
      },
      withdrawalProcessingDays: {
        type: Number,
        default: 3,
        min: 1,
        max: 30,
      },
    },
    security: {
      passwordMinLength: {
        type: Number,
        default: 8,
        min: 6,
        max: 50,
      },
      sessionTimeout: {
        type: Number,
        default: 24,
        min: 1,
        max: 168,
      },
      maxLoginAttempts: {
        type: Number,
        default: 5,
        min: 3,
        max: 10,
      },
      twoFactorRequired: {
        type: Boolean,
        default: false,
      },
      ipWhitelistEnabled: {
        type: Boolean,
        default: false,
      },
      allowedIPs: [String],
    },
    notifications: {
      emailNotificationsEnabled: {
        type: Boolean,
        default: true,
      },
      smsNotificationsEnabled: {
        type: Boolean,
        default: false,
      },
      pushNotificationsEnabled: {
        type: Boolean,
        default: true,
      },
      adminAlertEmail: {
        type: String,
        default: "admin@sponza.in",
      },
    },
    ai: {
      moderationEnabled: {
        type: Boolean,
        default: true,
      },
      sentimentAnalysisEnabled: {
        type: Boolean,
        default: true,
      },
      autoApprovalThreshold: {
        type: Number,
        default: 80,
        min: 0,
        max: 100,
      },
      flaggingKeywords: {
        type: [String],
        default: ["spam", "fake", "scam", "inappropriate"],
      },
    },
  },
  {
    timestamps: true,
  },
)

export const PlatformSettings =
  mongoose.models.PlatformSettings || mongoose.model("PlatformSettings", platformSettingsSchema)
