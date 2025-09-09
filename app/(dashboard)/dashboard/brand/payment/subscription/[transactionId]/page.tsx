"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, CreditCard, Shield, Star } from "lucide-react"
import { toast } from "sonner"

interface SubscriptionData {
  subscription: {
    _id: string
    planType: string
    status: string
    billingCycle: string
  }
  razorpaySubscription: {
    id: string
    plan_id: string
    status: string
    short_url: string
  }
  transaction: string
  planDetails: {
    name: string
    amount: number
    currency: string
    features: string[]
  }
}

export default function SubscriptionPaymentPage() {
  const params = useParams()
  const router = useRouter()
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    fetchSubscriptionData()
  }, [params.transactionId])

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/subscription/payment/${params.transactionId}`)
      if (response.ok) {
        const data = await response.json()
        setSubscriptionData(data)
      } else {
        toast.error("Subscription not found or invalid transaction ID")
        router.push("/dashboard")
      }
    } catch (error) {
      console.error("Failed to fetch subscription data:", error)
      toast.error("An error occurred while fetching subscription data")
      router.push("/dashboard")
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    if (!subscriptionData) return

    try {
      setProcessing(true)

      // Create Razorpay order for subscription
      const response = await fetch("/api/subscription/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subscriptionId: subscriptionData.subscription._id,
          planType: subscriptionData.subscription.planType,
        }),
      })

      if (response.ok) {
        const orderData = await response.json()

        const options = {
          key: orderData.key,
          amount: orderData.amount,
          currency: orderData.currency,
          order_id: orderData.orderId,
          name: "Sponza",
          description: `${subscriptionData.planDetails.name} Subscription`,
          handler: async (response: any) => {
            // Verify payment
            const verifyResponse = await fetch("/api/subscription/verify-payment", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                subscriptionId: subscriptionData.subscription._id,
              }),
            })

            if (verifyResponse.ok) {
              toast.success("Payment verified successfully")
              router.push("/dashboard/brand/subscription")
            } else {
              toast.error("Payment verification failed")
            }
          },
          prefill: {
            name: "User",
            email: "user@example.com",
          },
          theme: {
            color: "#7c3aed",
          },
          modal: {
            ondismiss: () => {
              setProcessing(false)
            },
          },
        }

        const razorpay = new (window as any).Razorpay(options)
        razorpay.open()
      } else {
        const error = await response.json()
        toast.error(`Failed to create payment order: ${error.message || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Payment error:", error)
      toast.error("An error occurred while processing the payment. Please try again later.")
    } finally {
      setProcessing(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount / 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  if (!subscriptionData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Subscription Not Found</h1>
          <Button onClick={() => router.push("/dashboard")}>Go to Dashboard</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Complete Your Subscription</h1>
          <p className="text-gray-600">Secure payment powered by Razorpay</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Plan Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500" />
                {subscriptionData.planDetails.name}
              </CardTitle>
              <CardDescription>
                {subscriptionData.subscription.billingCycle === "monthly" ? "Monthly" : "Annual"} billing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-3xl font-bold">
                {formatCurrency(subscriptionData.planDetails.amount)}
                <span className="text-sm font-normal text-gray-500">
                  /{subscriptionData.subscription.billingCycle === "monthly" ? "month" : "year"}
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Features included:</h4>
                <ul className="space-y-1">
                  {subscriptionData.planDetails.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <Badge className="bg-green-100 text-green-700">
                <Shield className="h-3 w-3 mr-1" />
                Secure Payment
              </Badge>
            </CardContent>
          </Card>

          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Details
              </CardTitle>
              <CardDescription>Review and complete your payment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Plan</span>
                  <span className="font-medium">{subscriptionData.planDetails.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Billing Cycle</span>
                  <span className="font-medium capitalize">{subscriptionData.subscription.billingCycle}</span>
                </div>
                <div className="flex justify-between">
                  <span>Amount</span>
                  <span className="font-medium">{formatCurrency(subscriptionData.planDetails.amount)}</span>
                </div>
                <hr />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(subscriptionData.planDetails.amount)}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  Status: {subscriptionData.subscription.status}
                </div>

                <Button onClick={handlePayment} className="w-full" disabled={processing}>
                  {processing ? "Processing..." : "Pay Now"}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  By proceeding, you agree to our Terms of Service and Privacy Policy. Your subscription will auto-renew
                  unless cancelled.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Load Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    </div>
  )
}
