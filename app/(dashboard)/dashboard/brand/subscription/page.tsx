"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Crown, Check, Zap, Shield, Users, BarChart3, Headphones, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface Subscription {
  _id: string
  planType: string
  status: string
  startDate: string
  endDate?: string
  features: any
  addOns: Array<{
    name: string
    price: number
    active: boolean
  }>
}

interface Plan {
  id: string
  name: string
  amount: number
  period: string
  features: string[]
}

const planIcons = {
  free: Shield,
  starter: Zap,
  growth: BarChart3,
  pro: Crown,
  enterprise: Users,
}

const planColors = {
  free: "bg-gray-100 text-gray-700",
  starter: "bg-blue-100 text-blue-700",
  growth: "bg-purple-100 text-purple-700",
  pro: "bg-yellow-100 text-yellow-700",
  enterprise: "bg-red-100 text-red-700",
}

export default function BrandSubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [availablePlans, setAvailablePlans] = useState<Record<string, Plan>>({})
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState<string | null>(null)
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([])

  useEffect(() => {
    fetchSubscription()
  }, [])

  const fetchSubscription = async () => {
    try {
      const response = await fetch("/api/brand/subscription")
      if (response.ok) {
        const data = await response.json()
        setSubscription(data.subscription)
        setAvailablePlans(data.availablePlans || {})
      }
    } catch (error) {
      console.error("Error fetching subscription:", error)
      toast.error("Failed to fetch subscription details")
    } finally {
      setLoading(false)
    }
  }

  const handleUpgrade = async (planType: string) => {
    try {
      setUpgrading(planType)

      const response = await fetch("/api/brand/subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planType,
          addOns: selectedAddOns,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success("Subscription upgrade initiated!")
        // Redirect to payment or handle Razorpay integration
        window.location.href = `/payment/subscription/${data.transaction}`
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to upgrade subscription")
      }
    } catch (error) {
      console.error("Upgrade error:", error)
      toast.error("Failed to upgrade subscription")
    } finally {
      setUpgrading(null)
    }
  }

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount / 100)
  }

  const getPlanType = (planKey: string) => {
    if (planKey.includes("starter")) return "starter"
    if (planKey.includes("growth")) return "growth"
    if (planKey.includes("pro")) return "pro"
    if (planKey.includes("enterprise")) return "enterprise"
    return "free"
  }

  const isCurrentPlan = (planKey: string) => {
    return subscription?.planType === planKey
  }

  const canUpgrade = (planKey: string) => {
    if (!subscription) return true
    const currentPlan = subscription.planType
    const planHierarchy = ["free", "starter", "growth", "pro", "enterprise"]

    const currentIndex = planHierarchy.findIndex((p) => currentPlan.includes(p))
    const targetIndex = planHierarchy.findIndex((p) => planKey.includes(p))

    return targetIndex > currentIndex
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Choose Your Plan</h1>
        <p className="text-xl text-gray-600">Scale your influencer marketing with the right plan for your business</p>
      </div>

      {/* Current Subscription */}
      {subscription && (
        <Card className="border-2 border-purple-200 bg-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-purple-600" />
              Current Plan: {availablePlans[subscription.planType]?.name || subscription.planType}
            </CardTitle>
            <CardDescription>
              Status: <Badge className={planColors[getPlanType(subscription.planType)]}>{subscription.status}</Badge>
              {subscription.endDate && (
                <span className="ml-2">Expires: {new Date(subscription.endDate).toLocaleDateString()}</span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{subscription.features.maxCampaigns}</div>
                <div className="text-sm text-gray-600">Max Campaigns</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{formatPrice(subscription.features.maxBudget * 100)}</div>
                <div className="text-sm text-gray-600">Max Budget</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold capitalize">{subscription.features.analytics}</div>
                <div className="text-sm text-gray-600">Analytics</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold capitalize">{subscription.features.support}</div>
                <div className="text-sm text-gray-600">Support</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="monthly" className="space-y-8">
        <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="yearly">
            Yearly
            <Badge className="ml-2 bg-green-100 text-green-700">Save 17%</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="monthly" className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(availablePlans)
              .filter(([key]) => key.includes("monthly") || key === "free")
              .map(([planKey, plan]) => {
                const planType = getPlanType(planKey)
                const Icon = planIcons[planType]
                const isCurrent = isCurrentPlan(planKey)
                const canUpgradeToThis = canUpgrade(planKey)

                return (
                  <Card key={planKey} className={`relative ${isCurrent ? "border-2 border-purple-500 shadow-lg" : ""}`}>
                    {isCurrent && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-purple-600 text-white">Current Plan</Badge>
                      </div>
                    )}

                    <CardHeader className="text-center">
                      <div
                        className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${planColors[planType]}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      <div className="space-y-1">
                        <div className="text-3xl font-bold">
                          {plan.amount === 0 ? "Free" : formatPrice(plan.amount)}
                        </div>
                        {plan.amount > 0 && <div className="text-sm text-gray-600">per month</div>}
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Button
                        className="w-full"
                        variant={isCurrent ? "outline" : "default"}
                        disabled={isCurrent || !canUpgradeToThis || upgrading === planKey}
                        onClick={() => handleUpgrade(planKey)}
                      >
                        {upgrading === planKey ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : isCurrent ? (
                          "Current Plan"
                        ) : canUpgradeToThis ? (
                          "Upgrade"
                        ) : (
                          "Downgrade"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
          </div>
        </TabsContent>

        <TabsContent value="yearly" className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(availablePlans)
              .filter(([key]) => key.includes("yearly") || key === "free")
              .map(([planKey, plan]) => {
                const planType = getPlanType(planKey)
                const Icon = planIcons[planType]
                const isCurrent = isCurrentPlan(planKey)
                const canUpgradeToThis = canUpgrade(planKey)

                return (
                  <Card key={planKey} className={`relative ${isCurrent ? "border-2 border-purple-500 shadow-lg" : ""}`}>
                    {isCurrent && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-purple-600 text-white">Current Plan</Badge>
                      </div>
                    )}

                    <CardHeader className="text-center">
                      <div
                        className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${planColors[planType]}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      <div className="space-y-1">
                        <div className="text-3xl font-bold">
                          {plan.amount === 0 ? "Free" : formatPrice(plan.amount)}
                        </div>
                        {plan.amount > 0 && <div className="text-sm text-gray-600">per year</div>}
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Button
                        className="w-full"
                        variant={isCurrent ? "outline" : "default"}
                        disabled={isCurrent || !canUpgradeToThis || upgrading === planKey}
                        onClick={() => handleUpgrade(planKey)}
                      >
                        {upgrading === planKey ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : isCurrent ? (
                          "Current Plan"
                        ) : canUpgradeToThis ? (
                          "Upgrade"
                        ) : (
                          "Downgrade"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add-ons Section */}
      <Card>
        <CardHeader>
          <CardTitle>Add-ons</CardTitle>
          <CardDescription>Enhance your plan with additional features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Extra Campaign Slots</h4>
                <p className="text-sm text-gray-600">Add 10 additional campaign slots per month</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold">₹500/month</span>
                <Switch
                  checked={selectedAddOns.includes("extra_campaigns")}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedAddOns([...selectedAddOns, "extra_campaigns"])
                    } else {
                      setSelectedAddOns(selectedAddOns.filter((addon) => addon !== "extra_campaigns"))
                    }
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Enhanced Analytics</h4>
                <p className="text-sm text-gray-600">Advanced reporting and insights</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold">₹1,000/month</span>
                <Switch
                  checked={selectedAddOns.includes("enhanced_analytics")}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedAddOns([...selectedAddOns, "enhanced_analytics"])
                    } else {
                      setSelectedAddOns(selectedAddOns.filter((addon) => addon !== "enhanced_analytics"))
                    }
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Extra API Calls</h4>
                <p className="text-sm text-gray-600">Additional 10,000 API calls per month</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold">₹300/month</span>
                <Switch
                  checked={selectedAddOns.includes("api_calls")}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedAddOns([...selectedAddOns, "api_calls"])
                    } else {
                      setSelectedAddOns(selectedAddOns.filter((addon) => addon !== "api_calls"))
                    }
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Priority Support</h4>
                <p className="text-sm text-gray-600">24/7 priority customer support</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold">₹2,000/month</span>
                <Switch
                  checked={selectedAddOns.includes("priority_support")}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedAddOns([...selectedAddOns, "priority_support"])
                    } else {
                      setSelectedAddOns(selectedAddOns.filter((addon) => addon !== "priority_support"))
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enterprise Contact */}
      <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <CardContent className="p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Need a Custom Solution?</h3>
          <p className="text-lg mb-6">
            Contact our enterprise team for custom pricing and features tailored to your organization.
          </p>
          <Button variant="secondary" size="lg">
            <Headphones className="h-5 w-5 mr-2" />
            Contact Sales
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
