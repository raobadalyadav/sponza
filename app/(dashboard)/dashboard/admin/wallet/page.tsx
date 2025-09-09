"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Search,
  Filter,
  DollarSign,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

interface Transaction {
  _id: string
  userId: {
    _id: string
    name: string
    email: string
    role: string
  }
  type: string
  amount: number
  status: string
  description: string
  createdAt: string
  razorpayDetails: {
    orderId?: string
    paymentId?: string
    payoutId?: string
  }
  failureReason?: string
}

interface WalletStats {
  totalBalance: number
  totalTransactions: number
  pendingWithdrawals: number
  completedPayments: number
  failedTransactions: number
  monthlyVolume: number
  monthlyGrowth: number
}

export default function AdminWalletPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [stats, setStats] = useState<WalletStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false)
  const [bankDetails, setBankDetails] = useState({
    accountNumber: "",
    ifscCode: "",
    accountHolderName: "",
  })
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    status: "all",
    type: "all",
    search: "",
  })

  useEffect(() => {
    fetchTransactions()
    fetchWalletStats()
  }, [filters])

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("auth-token")
      const params = new URLSearchParams()

      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value.toString())
      })

      const response = await fetch(`/api/admin/wallet/transactions?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setTransactions(data.transactions)
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to fetch transactions")
      }
    } catch (error) {
      console.error("Failed to fetch transactions:", error)
      toast.error("Failed to fetch transactions")
    } finally {
      setLoading(false)
    }
  }

  const fetchWalletStats = async () => {
    try {
      const token = localStorage.getItem("auth-token")
      const response = await fetch("/api/admin/wallet/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error("Failed to fetch wallet stats:", error)
    }
  }

  const approveWithdrawal = async () => {
    if (!selectedTransaction || !bankDetails.accountNumber || !bankDetails.ifscCode || !bankDetails.accountHolderName) {
      toast.error("Please fill all bank details")
      return
    }

    try {
      setActionLoading(true)
      const token = localStorage.getItem("auth-token")

      const response = await fetch("/api/admin/wallet/approve-withdrawal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          transactionId: selectedTransaction._id,
          bankDetails,
        }),
      })

      if (response.ok) {
        toast.success("Withdrawal approved and processed successfully")
        setApprovalDialogOpen(false)
        setSelectedTransaction(null)
        setBankDetails({ accountNumber: "", ifscCode: "", accountHolderName: "" })
        fetchTransactions()
        fetchWalletStats()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to approve withdrawal")
      }
    } catch (error) {
      console.error("Failed to approve withdrawal:", error)
      toast.error("Failed to approve withdrawal")
    } finally {
      setActionLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "failed":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "topup":
        return <ArrowUpRight className="h-4 w-4 text-green-600" />
      case "withdrawal":
        return <ArrowDownRight className="h-4 w-4 text-red-600" />
      case "campaign_payment":
        return <CreditCard className="h-4 w-4 text-blue-600" />
      case "campaign_earning":
        return <DollarSign className="h-4 w-4 text-purple-600" />
      default:
        return <Wallet className="h-4 w-4 text-gray-600" />
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Math.abs(amount))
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wallet & Payment Management</h1>
          <p className="text-gray-600">Monitor transactions, approve withdrawals, and manage platform finances</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Advanced Filters
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Platform Balance</CardTitle>
              <Wallet className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalBalance)}</div>
              <p className="text-xs text-gray-600">Across all user wallets</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Withdrawals</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingWithdrawals}</div>
              <p className="text-xs text-yellow-600">Requires approval</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Volume</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.monthlyVolume)}</div>
              <div className="flex items-center text-xs">
                {stats.monthlyGrowth >= 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                )}
                <span className={stats.monthlyGrowth >= 0 ? "text-green-600" : "text-red-600"}>
                  {Math.abs(stats.monthlyGrowth).toFixed(1)}% from last month
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Failed Transactions</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.failedTransactions}</div>
              <p className="text-xs text-red-600">This month</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Transactions Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transaction Management</CardTitle>
              <CardDescription>Monitor and manage all platform transactions</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Search transactions..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                  className="pl-8"
                />
              </div>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters({ ...filters, status: value, page: 1 })}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value, page: 1 })}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="topup">Top-ups</SelectItem>
                  <SelectItem value="withdrawal">Withdrawals</SelectItem>
                  <SelectItem value="campaign_payment">Campaign Payments</SelectItem>
                  <SelectItem value="campaign_earning">Campaign Earnings</SelectItem>
                  <SelectItem value="refund">Refunds</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">All Transactions</TabsTrigger>
              <TabsTrigger value="pending">Pending Approval</TabsTrigger>
              <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8">
                  <Wallet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No transactions found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions.map((transaction) => (
                    <div key={transaction._id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="p-2 bg-gray-100 rounded-lg">{getTypeIcon(transaction.type)}</div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{transaction.description}</h3>
                              <Badge className={getStatusColor(transaction.status)}>
                                {getStatusIcon(transaction.status)}
                                <span className="ml-1 capitalize">{transaction.status}</span>
                              </Badge>
                              <Badge variant="outline" className="capitalize">
                                {transaction.type.replace("_", " ")}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              {transaction.userId.name} ({transaction.userId.role}) • {transaction.userId.email}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span
                                className={`font-semibold ${
                                  transaction.amount > 0 ? "text-green-600" : "text-red-600"
                                }`}
                              >
                                {transaction.amount > 0 ? "+" : ""}
                                {formatCurrency(transaction.amount)}
                              </span>
                              <span>Date: {formatDate(transaction.createdAt)}</span>
                              {transaction.razorpayDetails.orderId && (
                                <span>Order: {transaction.razorpayDetails.orderId}</span>
                              )}
                            </div>
                            {transaction.failureReason && (
                              <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                                Failure Reason: {transaction.failureReason}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {transaction.type === "withdrawal" && transaction.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedTransaction(transaction)
                                setApprovalDialogOpen(true)
                              }}
                            >
                              Approve Withdrawal
                            </Button>
                          )}
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="pending">
              <div className="space-y-4">
                {transactions
                  .filter((t) => t.status === "pending")
                  .map((transaction) => (
                    <div key={transaction._id} className="border rounded-lg p-6 bg-yellow-50">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="p-2 bg-yellow-100 rounded-lg">
                            <Clock className="h-4 w-4 text-yellow-600" />
                          </div>
                          <div className="space-y-1">
                            <h3 className="font-medium">{transaction.description}</h3>
                            <p className="text-sm text-gray-600">
                              {transaction.userId.name} • {formatCurrency(Math.abs(transaction.amount))}
                            </p>
                            <p className="text-xs text-gray-500">{formatDate(transaction.createdAt)}</p>
                          </div>
                        </div>
                        {transaction.type === "withdrawal" && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedTransaction(transaction)
                              setApprovalDialogOpen(true)
                            }}
                          >
                            Process Withdrawal
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Withdrawal Approval Dialog */}
      <Dialog open={approvalDialogOpen} onOpenChange={setApprovalDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Approve Withdrawal</DialogTitle>
            <DialogDescription>
              Enter bank details to process the withdrawal of{" "}
              {selectedTransaction && formatCurrency(Math.abs(selectedTransaction.amount))}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="accountHolderName">Account Holder Name</Label>
              <Input
                id="accountHolderName"
                value={bankDetails.accountHolderName}
                onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                placeholder="Enter account holder name"
              />
            </div>
            <div>
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                value={bankDetails.accountNumber}
                onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                placeholder="Enter account number"
              />
            </div>
            <div>
              <Label htmlFor="ifscCode">IFSC Code</Label>
              <Input
                id="ifscCode"
                value={bankDetails.ifscCode}
                onChange={(e) => setBankDetails({ ...bankDetails, ifscCode: e.target.value })}
                placeholder="Enter IFSC code"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApprovalDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={approveWithdrawal} disabled={actionLoading}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Process Withdrawal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
