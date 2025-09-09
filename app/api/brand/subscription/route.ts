import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Subscription } from "@/lib/models/subscription"
import { Transaction } from "@/lib/models/transaction"

const subscriptionPlans = {
  free: {
    name: "Free",
    amount: 0,
    period: "monthly",
    features: ["1 active campaign", "Basic analytics", "Email support", "Up to 10 applications", "Standard matching"],
  },
  "starter-monthly": {
    name: "Starter",
    amount: 299900, // ₹2,999 in paise
    period: "monthly",
    features: [
      "5 active campaigns",
      "Advanced analytics",
      "Priority support",
      "Up to 50 applications",
      "AI-powered matching",
      "Campaign templates",
    ],
  },
  "starter-yearly": {
    name: "Starter",
    amount: 2999000, // ₹29,990 in paise (save 17%)
    period: "yearly",
    features: [
      "5 active campaigns",
      "Advanced analytics",
      "Priority support",
      "Up to 50 applications",
      "AI-powered matching",
      "Campaign templates",
    ],
  },
  "growth-monthly": {
    name: "Growth",
    amount: 599900, // ₹5,999 in paise
    period: "monthly",
    features: [
      "15 active campaigns",
      "Premium analytics",
      "24/7 support",
      "Unlimited applications",
      "Advanced AI matching",
      "Custom campaign templates",
      "Brand verification",
      "Dedicated account manager",
    ],
  },
  "growth-yearly": {
    name: "Growth",
    amount: 5999000, // ₹59,990 in paise (save 17%)
    period: "yearly",
    features: [
      "15 active campaigns",
      "Premium analytics",
      "24/7 support",
      "Unlimited applications",
      "Advanced AI matching",
      "Custom campaign templates",
      "Brand verification",
      "Dedicated account manager",
    ],
  },
  "pro-monthly": {
    name: "Pro",
    amount: 999900, // ₹9,999 in paise
    period: "monthly",
    features: [
      "Unlimited campaigns",
      "Enterprise analytics",
      "White-label solution",
      "API access",
      "Custom integrations",
      "Advanced reporting",
      "Multi-user accounts",
      "Priority matching",
    ],
  },
  "pro-yearly": {
    name: "Pro",
    amount: 9999000, // ₹99,990 in paise (save 17%)
    period: "yearly",
    features: [
      "Unlimited campaigns",
      "Enterprise analytics",
      "White-label solution",
      "API access",
      "Custom integrations",
      "Advanced reporting",
      "Multi-user accounts",
      "Priority matching",
    ],
  },
  "enterprise-monthly": {
    name: "Enterprise",
    amount: 1999900, // ₹19,999 in paise
    period: "monthly",
    features: [
      "Everything in Pro",
      "Custom features",
      "Dedicated infrastructure",
      "SLA guarantee",
      "Custom contracts",
      "Advanced security",
      "Training & onboarding",
      "24/7 phone support",
    ],
  },
  "enterprise-yearly": {
    name: "Enterprise",
    amount: 19999000, // ₹199,990 in paise (save 17%)
    period: "yearly",
    features: [
      "Everything in Pro",
      "Custom features",
      "Dedicated infrastructure",
      "SLA guarantee",
      "Custom contracts",
      "Advanced security",
      "Training & onboarding",
      "24/7 phone support",
    ],
  },
}

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const subscription = await Subscription.findOne({ userId: decoded.userId })

    return NextResponse.json({
      subscription,
      availablePlans: subscriptionPlans,
    })
  } catch (error) {
    console.error("Error fetching subscription:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { planType, addOns } = await request.json()

    if (!subscriptionPlans[planType as keyof typeof subscriptionPlans]) {
      return NextResponse.json({ error: "Invalid plan type" }, { status: 400 })
    }

    const plan = subscriptionPlans[planType as keyof typeof subscriptionPlans]

    // Create subscription record
    const subscription = new Subscription({
      userId: decoded.userId,
      planType,
      status: "pending",
      billingCycle: plan.period === "yearly" ? "annual" : "monthly",
      features: {
        maxCampaigns:
          planType.includes("pro") || planType.includes("enterprise")
            ? -1
            : planType.includes("growth")
              ? 15
              : planType.includes("starter")
                ? 5
                : 1,
        maxBudget: planType.includes("enterprise")
          ? -1
          : planType.includes("pro")
            ? 1000000
            : planType.includes("growth")
              ? 500000
              : planType.includes("starter")
                ? 100000
                : 50000,
        analytics: planType.includes("enterprise")
          ? "enterprise"
          : planType.includes("pro")
            ? "premium"
            : planType.includes("growth")
              ? "advanced"
              : planType.includes("starter")
                ? "standard"
                : "basic",
        support: planType.includes("enterprise")
          ? "24/7 phone"
          : planType.includes("pro") || planType.includes("growth")
            ? "24/7 chat"
            : planType.includes("starter")
              ? "priority"
              : "email",
      },
      addOns: addOns || [],
    })

    await subscription.save()

    // Create transaction record
    const transaction = new Transaction({
      userId: decoded.userId,
      type: "subscription",
      amount: plan.amount,
      status: "pending",
      description: `${plan.name} subscription - ${plan.period}`,
      metadata: {
        subscriptionId: subscription._id,
        planType,
      },
    })

    await transaction.save()

    return NextResponse.json({
      message: "Subscription created successfully",
      subscription,
      transaction: transaction._id,
    })
  } catch (error) {
    console.error("Error creating subscription:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
