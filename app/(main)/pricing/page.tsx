"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { CheckCircle, X, Users, Target, Headphones, Crown, ArrowRight, Calculator, TrendingUp } from "lucide-react"
import Link from "next/link"

interface PricingPlan {
  id: string
  name: string
  description: string
  monthlyPrice: number
  yearlyPrice: number
  features: string[]
  limitations: string[]
  popular?: boolean
  icon: any
  color: string
}

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)

  const plans: PricingPlan[] = [
    {
      id: "starter",
      name: "Starter",
      description: "Perfect for small businesses and individual creators",
      monthlyPrice: 0,
      yearlyPrice: 0,
      icon: Users,
      color: "gray",
      features: [
        "Up to 3 campaigns per month",
        "Basic influencer discovery",
        "Standard analytics",
        "Email support",
        "Basic profile verification",
        "Standard payment processing",
      ],
      limitations: ["Limited to 3 campaigns", "Basic search filters", "Standard support response time"],
    },
    {
      id: "professional",
      name: "Professional",
      description: "For growing brands and agencies",
      monthlyPrice: 2999,
      yearlyPrice: 29990,
      icon: Target,
      color: "purple",
      popular: true,
      features: [
        "Unlimited campaigns",
        "Advanced AI matching",
        "Comprehensive analytics",
        "Priority support",
        "Premium verification",
        "Custom branding",
        "Advanced search filters",
        "Campaign templates",
        "Bulk actions",
        "Export capabilities",
      ],
      limitations: [],
    },
    {
      id: "enterprise",
      name: "Enterprise",
      description: "For large organizations with custom needs",
      monthlyPrice: 9999,
      yearlyPrice: 99990,
      icon: Crown,
      color: "blue",
      features: [
        "Everything in Professional",
        "Dedicated account manager",
        "Custom integrations",
        "White-label options",
        "API access",
        "Advanced security",
        "Custom reporting",
        "SLA guarantee",
        "Training sessions",
        "Priority feature requests",
      ],
      limitations: [],
    },
  ]

  const calculateSavings = (monthly: number, yearly: number) => {
    if (monthly === 0) return 0
    const monthlyCost = monthly * 12
    const savings = monthlyCost - yearly
    return Math.round((savings / monthlyCost) * 100)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 md:mb-16">
            <Badge className="mb-4 bg-purple-100 text-purple-700 hover:bg-purple-200 shadow-sm">Simple Pricing</Badge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent leading-tight">
              Choose the Perfect Plan
              <br className="hidden sm:block" />
              <span className="sm:hidden"> </span>for Your Business
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-8 px-4">
              Start free and scale as you grow. All plans include our core features with transparent pricing and no
              hidden fees.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center space-x-4 mb-8">
              <span className={`text-sm md:text-base ${!isYearly ? "font-semibold" : "text-gray-500"}`}>Monthly</span>
              <Switch checked={isYearly} onCheckedChange={setIsYearly} className="data-[state=checked]:bg-purple-600" />
              <span className={`text-sm md:text-base ${isYearly ? "font-semibold" : "text-gray-500"}`}>
                Yearly
                <Badge className="ml-2 bg-green-100 text-green-700 text-xs">Save up to 17%</Badge>
              </span>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-12 md:mb-16">
            {plans.map((plan) => {
              const IconComponent = plan.icon
              const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice
              const savings = calculateSavings(plan.monthlyPrice, plan.yearlyPrice)

              return (
                <Card
                  key={plan.id}
                  className={`relative hover:shadow-xl transition-all duration-300 ${
                    plan.popular ? "border-purple-200 shadow-lg md:scale-105" : "border-gray-200"
                  } ${selectedPlan === plan.id ? "ring-2 ring-purple-500" : ""}`}
                >
                  {plan.popular && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-purple-600 text-white text-xs md:text-sm">
                      Most Popular
                    </Badge>
                  )}

                  <CardHeader className="text-center pb-6 md:pb-8 p-4 md:p-6">
                    <div className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-4 rounded-full bg-purple-100 flex items-center justify-center">
                      <IconComponent className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
                    </div>
                    <CardTitle className="text-xl md:text-2xl font-bold">{plan.name}</CardTitle>
                    <CardDescription className="text-sm md:text-base mt-2">{plan.description}</CardDescription>

                    <div className="mt-4 md:mt-6">
                      <div className="text-3xl md:text-4xl font-bold">{price === 0 ? "Free" : formatPrice(price)}</div>
                      {price > 0 && (
                        <div className="text-xs md:text-sm text-gray-500 mt-1">
                          per {isYearly ? "year" : "month"}
                          {isYearly && savings > 0 && (
                            <span className="text-green-600 font-medium ml-2">Save {savings}%</span>
                          )}
                        </div>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 md:space-y-6 p-4 md:p-6 pt-0">
                    {/* Features */}
                    <div>
                      <h4 className="font-semibold mb-3 text-green-700 text-sm md:text-base">What's included:</h4>
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                            <span className="text-xs md:text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Limitations */}
                    {plan.limitations.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3 text-gray-600">Limitations:</h4>
                        <ul className="space-y-2">
                          {plan.limitations.map((limitation, index) => (
                            <li key={index} className="flex items-start">
                              <X className="h-4 w-4 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                              <span className="text-sm text-gray-600">{limitation}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* CTA Button */}
                    <div className="pt-4">
                      <Link href={`/auth/register?plan=${plan.id}`}>
                        <Button
                          className={`w-full h-11 text-sm md:text-base ${
                            plan.popular ? "bg-purple-600 hover:bg-purple-700" : "bg-gray-900 hover:bg-gray-800"
                          }`}
                          onClick={() => setSelectedPlan(plan.id)}
                        >
                          {plan.id === "starter" ? "Get Started Free" : "Start Free Trial"}
                          <ArrowRight className="ml-2 h-3 md:h-4 w-3 md:w-4" />
                        </Button>
                      </Link>
                      {plan.id !== "starter" && (
                        <p className="text-xs text-gray-500 text-center mt-2">
                          14-day free trial • No credit card required
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Feature Comparison Table */}
          <div className="mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Detailed Feature Comparison</h2>
            <Card className="overflow-hidden shadow-lg border-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3 md:p-6 font-semibold text-gray-900 text-sm md:text-base">Features</th>
                      <th className="text-center p-3 md:p-6 font-semibold text-gray-900 text-sm md:text-base">Starter</th>
                      <th className="text-center p-3 md:p-6 font-semibold text-purple-600 bg-purple-50 text-sm md:text-base">Professional</th>
                      <th className="text-center p-3 md:p-6 font-semibold text-blue-600 text-sm md:text-base">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { feature: "Monthly Campaigns", starter: "3", pro: "Unlimited", enterprise: "Unlimited" },
                      { feature: "AI-Powered Matching", starter: true, pro: true, enterprise: true },
                      { feature: "Basic Analytics", starter: true, pro: true, enterprise: true },
                      { feature: "Advanced Analytics", starter: false, pro: true, enterprise: true },
                      { feature: "Priority Support", starter: false, pro: true, enterprise: true },
                      { feature: "Custom Branding", starter: false, pro: true, enterprise: true },
                      { feature: "API Access", starter: false, pro: false, enterprise: true },
                      { feature: "Dedicated Manager", starter: false, pro: false, enterprise: true },
                      { feature: "White-label Options", starter: false, pro: false, enterprise: true },
                      { feature: "SLA Guarantee", starter: false, pro: false, enterprise: true },
                    ].map((row, index) => (
                      <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="p-3 md:p-6 font-medium text-gray-900 text-sm md:text-base">{row.feature}</td>
                        <td className="text-center p-3 md:p-6">
                          {typeof row.starter === "boolean" ? (
                            row.starter ? (
                              <CheckCircle className="h-4 md:h-5 w-4 md:w-5 text-green-500 mx-auto" />
                            ) : (
                              <X className="h-4 md:h-5 w-4 md:w-5 text-gray-300 mx-auto" />
                            )
                          ) : (
                            <span className="text-gray-700 text-sm md:text-base">{row.starter}</span>
                          )}
                        </td>
                        <td className="text-center p-3 md:p-6 bg-purple-50">
                          {typeof row.pro === "boolean" ? (
                            row.pro ? (
                              <CheckCircle className="h-4 md:h-5 w-4 md:w-5 text-green-500 mx-auto" />
                            ) : (
                              <X className="h-4 md:h-5 w-4 md:w-5 text-gray-300 mx-auto" />
                            )
                          ) : (
                            <span className="text-purple-700 font-medium text-sm md:text-base">{row.pro}</span>
                          )}
                        </td>
                        <td className="text-center p-3 md:p-6">
                          {typeof row.enterprise === "boolean" ? (
                            row.enterprise ? (
                              <CheckCircle className="h-4 md:h-5 w-4 md:w-5 text-green-500 mx-auto" />
                            ) : (
                              <X className="h-4 md:h-5 w-4 md:w-5 text-gray-300 mx-auto" />
                            )
                          ) : (
                            <span className="text-blue-700 font-medium text-sm md:text-base">{row.enterprise}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* ROI Calculator */}
          <div className="mb-16">
            <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
              <CardHeader className="text-center">
                <Calculator className="h-12 w-12 mx-auto mb-4" />
                <CardTitle className="text-3xl">ROI Calculator</CardTitle>
                <CardDescription className="text-white/80 text-lg">
                  See how much you can save and earn with Sponza
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                  <div>
                    <div className="text-3xl font-bold mb-2">85%</div>
                    <div className="text-white/80">Time Saved</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold mb-2">3.2x</div>
                    <div className="text-white/80">Better ROI</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold mb-2">92%</div>
                    <div className="text-white/80">Success Rate</div>
                  </div>
                </div>
                <Link href="/contact">
                  <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
                    Calculate Your ROI
                    <TrendingUp className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* FAQ Section */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8">Frequently Asked Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  question: "Can I change my plan anytime?",
                  answer:
                    "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately and we'll prorate the billing.",
                },
                {
                  question: "Is there a free trial?",
                  answer: "Yes, all paid plans come with a 14-day free trial. No credit card required to start.",
                },
                {
                  question: "What payment methods do you accept?",
                  answer:
                    "We accept all major credit cards, debit cards, UPI, and net banking through our secure Razorpay integration.",
                },
                {
                  question: "Do you offer refunds?",
                  answer: "Yes, we offer a 30-day money-back guarantee for all paid plans if you're not satisfied.",
                },
                {
                  question: "Is there a setup fee?",
                  answer: "No, there are no setup fees or hidden charges. You only pay for your chosen plan.",
                },
                {
                  question: "Can I cancel anytime?",
                  answer:
                    "Yes, you can cancel your subscription at any time. Your account will remain active until the end of your billing period.",
                },
              ].map((faq, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg">{faq.question}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Final CTA */}
          <div className="text-center">
            <Card className="max-w-3xl mx-auto bg-gray-50 border-0">
              <CardHeader>
                <CardTitle className="text-3xl">Still Have Questions?</CardTitle>
                <CardDescription className="text-lg">
                  Our team is here to help you choose the right plan for your business
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/contact">
                    <Button size="lg" variant="outline">
                      <Headphones className="mr-2 h-4 w-4" />
                      Contact Sales
                    </Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button size="lg" className="bg-purple-600 hover:bg-purple-700">
                      Start Free Trial
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
