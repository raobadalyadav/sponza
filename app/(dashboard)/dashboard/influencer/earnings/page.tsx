"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DollarSign,
  TrendingUp,
  Calendar,
  Download,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

interface EarningsData {
  totalEarnings: number
  thisMonthEarnings: number
  pendingPayments: number
  completedCampaigns: number
  averageEarningPerCampaign: number
  monthlyEarnings: Array<{
    month: string
    earnings: number
    campaigns: number
  }>
  recentTransactions: Array<{
    _id: string
    type: string
    amount: number
    description: string
    status: string
    createdAt: string
    campaign?: {
      title: string
      brand: {
        name: string
      }
    }
  }>
  topEarningCampaigns: Array<{
    _id: string
    title: string
    brand: {
      name: string
    }
    earnings: number
    completedAt: string
  }>
}

export default function InfluencerEarningsPage() {
  const [earningsData, setEarningsData] = useState<EarningsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState("12")
  const [transactionFilter, setTransactionFilter] = useState("all")

  useEffect(() => {
    fetchEarningsData()
  }, [period])

  const fetchEarningsData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/influencer/earnings?period=${period}`, {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        setEarningsData(data)
      } else {
        toast.error("Failed to fetch earnings data")
      }
    } catch (error) {
      console.error("Error fetching earnings:", error)
      toast.error("Failed to fetch earnings data")
    } finally {
      setLoading(false)
    }
  }

  const exportEarnings = async () => {
    try {
      const response = await fetch("/api/influencer/earnings/export", {
        credentials: "include",
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `earnings-${new Date().toISOString().split("T")[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        toast.success("Earnings report downloaded successfully")
      } else {
        toast.error("Failed to export earnings")
      }
    } catch (error) {
      console.error("Error exporting earnings:", error)
      toast.error("Failed to export earnings")
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "campaign_payment":
        return <ArrowUpRight className="h-4 w-4 text-green-600" />
      case "bonus":
        return <ArrowUpRight className="h-4 w-4 text-blue-600" />
      case "referral_bonus":
        return <ArrowUpRight className="h-4 w-4 text-purple-600" />
      case "withdrawal":
        return <ArrowDownLeft className="h-4 w-4 text-red-600" />
      default:
        return <DollarSign className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "processing":
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "processing":
        return "bg-blue-100 text-blue-700"
      case "failed":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const filteredTransactions = earningsData?.recentTransactions.filter((transaction) => {
    if (transactionFilter === "all") return true
    return transaction.type === transactionFilter
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!earningsData) {
    return (
      <div className="text-center py-12">
        <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Earnings Data Not Found</h3>
        <p className="text-gray-500">Unable to load earnings data</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Earnings</h1>
          <p className="text-gray-600">Track your income and payment history</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">Last 3 months</SelectItem>
              <SelectItem value="6">Last 6 months</SelectItem>
              <SelectItem value="12">Last 12 months</SelectItem>
              <SelectItem value="24">Last 2 years</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportEarnings}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Earnings Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{formatCurrency(earningsData.totalEarnings)}</div>
            <p className="text-xs text-gray-600 mt-1">All time earnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(earningsData.thisMonthEarnings)}</div>
            <p className="text-xs text-gray-600">Current month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCurrency(earningsData.pendingPayments)}</div>
            <p className="text-xs text-gray-600">Processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg per Campaign</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {formatCurrency(earningsData.averageEarningPerCampaign)}
            </div>
            <p className="text-xs text-gray-600">{earningsData.completedCampaigns} campaigns</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="campaigns">Top Campaigns</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Monthly Earnings Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Earnings Trend</CardTitle>
              <CardDescription>Your earnings over the last {period} months</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {earningsData.monthlyEarnings.map((month, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Calendar className="h-8 w-8 text-blue-600" />
                      <div>
                        <div className="font-medium">{month.month}</div>
                        <div className="text-sm text-gray-600">{month.campaigns} campaigns completed</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">{formatCurrency(month.earnings)}</div>
                      <div className="text-sm text-gray-600">
                        {month.campaigns > 0 ? formatCurrency(month.earnings / month.campaigns) : "₹0"} avg
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Transaction History</CardTitle>
                  <CardDescription>All your payment transactions</CardDescription>
                </div>
                <Select value={transactionFilter} onValueChange={setTransactionFilter}>
                  <SelectTrigger className="w-48">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Transactions</SelectItem>
                    <SelectItem value="campaign_payment">Campaign Payments</SelectItem>
                    <SelectItem value="bonus">Bonuses</SelectItem>
                    <SelectItem value="referral_bonus">Referral Bonuses</SelectItem>
                    <SelectItem value="withdrawal">Withdrawals</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredTransactions?.length === 0 ? (
                  <div className="text-center py-8">
                    <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No transactions found</p>
                  </div>
                ) : (
                  filteredTransactions?.map((transaction) => (
                    <div key={transaction._id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getTransactionIcon(transaction.type)}
                        <div>
                          <div className="font-medium">{transaction.description}</div>
                          {transaction.campaign && (
                            <div className="text-sm text-gray-600">
                              {transaction.campaign.title} by {transaction.campaign.brand.name}
                            </div>
                          )}
                          <div className="text-xs text-gray-500">{formatDate(transaction.createdAt)}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-bold ${
                            transaction.type === "withdrawal" ? "text-red-600" : "text-green-600"
                          }`}
                        >
                          {transaction.type === "withdrawal" ? "-" : "+"}
                          {formatCurrency(Math.abs(transaction.amount))}
                        </div>
                        <div className="flex items-center mt-1">
                          {getStatusIcon(transaction.status)}
                          <Badge className={`${getStatusColor(transaction.status)} ml-2`} variant="outline">
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Earning Campaigns</CardTitle>
              <CardDescription>Your highest paying campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {earningsData.topEarningCampaigns.length === 0 ? (
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No completed campaigns yet</p>
                  </div>
                ) : (
                  earningsData.topEarningCampaigns.map((campaign, index) => (
                    <div key={campaign._id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">#{index + 1}</span>
                        </div>
                        <div>
                          <div className="font-medium">{campaign.title}</div>
                          <div className="text-sm text-gray-600">by {campaign.brand.name}</div>
                          <div className="text-xs text-gray-500">Completed {formatDate(campaign.completedAt)}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{formatCurrency(campaign.earnings)}</div>
                        <Badge variant="outline" className="bg-green-100 text-green-700">
                          Completed
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
