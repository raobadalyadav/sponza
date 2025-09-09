import Razorpay from "razorpay"
import crypto from "crypto"
import axios from "axios"

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID!
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET!

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
  throw new Error("Razorpay credentials are not set in environment variables")
}

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET,
})

export function validateWebhookSignature(body: string, signature: string): boolean {
  try {
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(body)
      .digest("hex")

    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  } catch (error) {
    console.error("Webhook signature validation error:", error)
    return false
  }
}

export async function verifyPayment(orderId: string, paymentId: string, signature: string): Promise<boolean> {
  try {
    const body = orderId + "|" + paymentId
    const expectedSignature = crypto.createHmac("sha256", RAZORPAY_KEY_SECRET).update(body).digest("hex")

    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  } catch (error) {
    console.error("Payment verification error:", error)
    return false
  }
}

// Create Razorpay X Payout
export async function createPayout(amount: number, accountNumber: string, ifscCode: string, purpose = "payout") {
  try {
    const payoutData = {
      account_number: process.env.RAZORPAYX_ACCOUNT_NUMBER!,
      fund_account: {
        account_type: "bank_account",
        bank_account: {
          name: "Beneficiary Name",
          ifsc: ifscCode,
          account_number: accountNumber,
        },
      },
      amount: amount * 100, // Convert to paise
      currency: "INR",
      mode: "IMPS",
      purpose: purpose,
      queue_if_low_balance: true,
      reference_id: `payout_${Date.now()}`,
      narration: "Sponza Platform Payout",
    }

    const response = await axios.post("https://api.razorpay.com/v1/payouts", payoutData, {
      auth: {
        username: RAZORPAY_KEY_ID,
        password: RAZORPAY_KEY_SECRET,
      },
      headers: {
        "Content-Type": "application/json",
        "X-Payout-Idempotency": crypto.randomUUID(),
      },
    })

    return response.data
  } catch (error: any) {
    console.error("Payout creation error:", error.response?.data || error.message)
    throw new Error(error.response?.data?.error?.description || "Failed to create payout")
  }
}

// Create UPI Payout
export async function createUPIPayout(amount: number, upiId: string, purpose = "payout") {
  try {
    const payoutData = {
      account_number: process.env.RAZORPAYX_ACCOUNT_NUMBER!,
      fund_account: {
        account_type: "vpa",
        vpa: {
          address: upiId,
        },
      },
      amount: amount * 100, // Convert to paise
      currency: "INR",
      mode: "UPI",
      purpose: purpose,
      queue_if_low_balance: true,
      reference_id: `upi_payout_${Date.now()}`,
      narration: "Sponza Platform UPI Payout",
    }

    const response = await axios.post("https://api.razorpay.com/v1/payouts", payoutData, {
      auth: {
        username: RAZORPAY_KEY_ID,
        password: RAZORPAY_KEY_SECRET,
      },
      headers: {
        "Content-Type": "application/json",
        "X-Payout-Idempotency": crypto.randomUUID(),
      },
    })

    return response.data
  } catch (error: any) {
    console.error("UPI Payout creation error:", error.response?.data || error.message)
    throw new Error(error.response?.data?.error?.description || "Failed to create UPI payout")
  }
}

// Create Razorpay Subscription
export async function createRazorpaySubscription(planType: string, customerDetails: any) {
  try {
    const plan = SUBSCRIPTION_PLANS[planType as keyof typeof SUBSCRIPTION_PLANS]
    if (!plan) {
      throw new Error("Invalid plan type")
    }

    // Create customer first
    const customer = await razorpay.customers.create({
      name: customerDetails.customer_name,
      email: customerDetails.customer_email,
      contact: customerDetails.customer_contact,
    })

    // Create subscription
    const subscription = razorpay.subscriptions.create({
      plan_id: plan.id,
      notify_info: {
        notify_phone: customerDetails.customer_contact,
        notify_email: customerDetails.customer_email
      },
      total_count: customerDetails.total_count || 12,
      quantity: 1,
      start_at: Math.floor(Date.now() / 1000) + 300, // Start 5 minutes from now
      expire_by: Math.floor(Date.now() / 1000) + 86400, // Expire in 24 hours
      addons: [],
      notes: {
        plan_type: planType,
        customer_email: customerDetails.customer_email,
      },
    })

    return subscription
  } catch (error: any) {
    console.error("Subscription creation error:", error)
    throw new Error(error.error?.description || "Failed to create subscription")
  }
}

// Cancel Razorpay Subscription
export async function cancelRazorpaySubscription(subscriptionId: string) {
  try {
    const subscription = razorpay.subscriptions.cancel(subscriptionId, false) // Cancel immediately
    return subscription
  } catch (error: any) {
    console.error("Subscription cancellation error:", error)
    throw new Error(error.error?.description || "Failed to cancel subscription")
  }
}

export const SUBSCRIPTION_PLANS = {
  free: {
    id: "plan_free",
    name: "Free",
    amount: 0,
    currency: "INR",
    interval: 0,
    period: "free",
    features: ["Up to 3 campaigns per month", "Basic analytics", "Community support", "Standard verification"],
  },
  premium_monthly: {
    id: "plan_premium_monthly",
    name: "Premium Monthly",
    amount: 99900, // ₹999 in paise
    currency: "INR",
    interval: 1,
    period: "monthly",
    features: ["Unlimited campaigns", "Advanced analytics", "Priority support", "Premium verification"],
  },
  premium_annual: {
    id: "plan_premium_annual",
    name: "Premium Annual",
    amount: 999900, // ₹9,999 in paise
    currency: "INR",
    interval: 1,
    period: "yearly",
    features: [
      "Unlimited campaigns",
      "Advanced analytics",
      "Priority support",
      "Premium verification",
      "2 months free",
    ],
  },
  starter_monthly: {
    id: "plan_starter_monthly",
    name: "Starter Monthly",
    amount: 49900, // ₹499 in paise
    currency: "INR",
    interval: 1,
    period: "monthly",
    features: ["Up to 5 campaigns", "Basic analytics", "Email support", "Standard influencer discovery"],
  },
  starter_yearly: {
    id: "plan_starter_yearly",
    name: "Starter Yearly",
    amount: 499900, // ₹4,999 in paise
    currency: "INR",
    interval: 1,
    period: "yearly",
    features: [
      "Up to 5 campaigns",
      "Basic analytics",
      "Email support",
      "Standard influencer discovery",
      "2 months free",
    ],
  },
}

// Export the razorpay instance for use in API routes
export { razorpay }
