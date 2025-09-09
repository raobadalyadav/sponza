"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  AlertCircle,
  CreditCard,
  Users,
  Building2,
} from "lucide-react"
import { toast } from "sonner"

interface WalletData {
  balance: number
  pendingPayments: number
  totalSpent: number
  activeCampaigns: number
  transactions: Transaction[]
  paymentMethods: PaymentMethod[]
}

interface Transaction {
  _id: string
  type: string
  amount: number
  status: string
  description: string
  createdAt: string
}

interface PaymentMethod {
  _id: string
  type: string
  details: any
  isDefault: boolean
}

export default function BrandWalletPage() {
  const [walletData, setWalletData] = useState<WalletData | null>(null)
  const [loading, setLoading] = useState(true)
  const [addingFunds, setAddingFunds] = useState(false)
  const [amount, setAmount] = useState("")

  useEffect(() => {
    fetchWalletData()
  }, [])

  const fetchWalletData = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/brand/wallet")
      if (response.ok) {
        const data = await response.json()
        setWalletData(data)
      } else {
        toast.error("Failed to fetch wallet data")
      }
    } catch (error) {
      console.error("Failed to fetch wallet data:", error)
      toast.error("An error occurred while fetching wallet data")
    } finally {
      setLoading(false)
    }
  }

  const handleAddFunds = async () => {
    const fundAmount = Number.parseFloat(amount)
    if (!fundAmount || fundAmount < 100) {
      toast.error("Please enter a valid amount")
      return
    }

    try {
      setAddingFunds(true)

      const response = await fetch("/api/brand/wallet/add-funds", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: fundAmount }),
      })

      if (response.ok) {
        const data = await response.json()

        // Initialize Razorpay
        const options = {
          key: data.key,
          amount: data.amount,
          currency: data.currency,
          order_id: data.orderId,
          name: "Sponza",
          description: `Add ₹${fundAmount} to wallet`,
          handler: async (response: any) => {
            // Verify payment
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })

            if (verifyResponse.ok) {
              toast.success("Payment verified successfully")
              setAmount("")
              fetchWalletData()
            } else {
              toast.error("Payment verification failed")
            }
          },
          prefill: {
            name: "Brand User",
            email: "brand@example.com",
          },
          theme: {
            color: "#7c3aed",
          },
        }

        const razorpay = new (window as any).Razorpay(options)
        razorpay.open()
      } else {
        const error = await response.json()
        toast.error(`Failed to initiate payment: ${error.message || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Add funds error:", error)
      toast.error("An error occurred while adding funds")
    } finally {
      setAddingFunds(false)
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
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "wallet_topup":
        return <ArrowUpRight className="h-5 w-5 text-green-600" />
      case "campaign_payment":
        return <Users className="h-5 w-5 text-blue-600" />
      case "platform_fee":
        return <Building2 className="h-5 w-5 text-purple-600" />
      default:
        return <CreditCard className="h-5 w-5 text-gray-600" />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
      case "processing":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Wallet & Payments</h1>
          <p className="text-gray-600">Manage your campaign budget and payments</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="mt-4 md:mt-0">Add Funds</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Funds to Wallet</DialogTitle>
              <DialogDescription>
                Add money to your wallet to fund campaigns and pay influencers. Minimum amount is ₹100.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  min="100"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount (minimum ₹100)"
                />
                {walletData && (
                  <p className="text-sm text-gray-500 mt-1">Current balance: {formatCurrency(walletData.balance)}</p>
                )}
              </div>
              <Button onClick={handleAddFunds} className="w-full" disabled={addingFunds}>
                {addingFunds ? "Processing..." : "Add Funds"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Wallet className="h-6 w-6 text-purple-600" />
              </div>
              <Badge className="bg-green-100 text-green-700">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                Available
              </Badge>
            </div>
            <h3 className="text-2xl font-bold mb-1">{walletData ? formatCurrency(walletData.balance) : "₹0"}</h3>
            <p className="text-sm text-gray-600">Wallet Balance</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <Badge className="bg-orange-100 text-orange-700">
                <Clock className="h-3 w-3 mr-1" />
                Pending
              </Badge>
            </div>
            <h3 className="text-2xl font-bold mb-1">
              {walletData ? formatCurrency(walletData.pendingPayments) : "₹0"}
            </h3>
            <p className="text-sm text-gray-600">Pending Payments</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <Badge className="bg-blue-100 text-blue-700">
                <ArrowDownRight className="h-3 w-3 mr-1" />
                Total
              </Badge>
            </div>
            <h3 className="text-2xl font-bold mb-1">{walletData ? formatCurrency(walletData.totalSpent) : "₹0"}</h3>
            <p className="text-sm text-gray-600">Total Spent</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <Badge className="bg-green-100 text-green-700">
                <Users className="h-3 w-3 mr-1" />
                Active
              </Badge>
            </div>
            <h3 className="text-2xl font-bold mb-1">{walletData ? walletData.activeCampaigns : 0}</h3>
            <p className="text-sm text-gray-600">Active Campaigns</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>Your recent wallet transactions and payments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {walletData?.transactions && walletData.transactions.length > 0 ? (
              walletData.transactions.map((transaction) => (
                <div key={transaction._id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-gray-100">{getTransactionIcon(transaction.type)}</div>
                    <div>
                      <h4 className="font-medium">{transaction.description}</h4>
                      <p className="text-sm text-gray-600">{formatDate(transaction.createdAt)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${transaction.amount > 0 ? "text-green-600" : "text-red-600"}`}>
                      {transaction.amount > 0 ? "+" : ""}
                      {formatCurrency(Math.abs(transaction.amount))}
                    </p>
                    <div className="flex items-center gap-2 justify-end">
                      {getStatusIcon(transaction.status)}
                      <Badge
                        className={
                          transaction.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : transaction.status === "pending" || transaction.status === "processing"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                        }
                      >
                        {transaction.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">No transaction history found</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Load Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    </div>
  )
}
