"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  History,
  Loader2,
  AlertCircle,
  CheckCircle,
} from "lucide-react"
import { toast } from "sonner"

interface WalletData {
  balance: number
  pendingBalance: number
  totalEarnings: number
  totalWithdrawals: number
  bankAccount?: {
    accountNumber: string
    ifscCode: string
    accountHolderName: string
    bankName: string
  }
  transactions: Array<{
    _id: string
    type: string
    amount: number
    description: string
    status: string
    createdAt: string
    transactionId?: string
  }>
  withdrawalRequests: Array<{
    _id: string
    amount: number
    status: string
    requestedAt: string
    processedAt?: string
    bankAccount: {
      accountNumber: string
      bankName: string
    }
  }>
}

export default function InfluencerWalletPage() {
  const [walletData, setWalletData] = useState<WalletData | null>(null)
  const [loading, setLoading] = useState(true)
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [withdrawing, setWithdrawing] = useState(false)
  const [showBankForm, setShowBankForm] = useState(false)
  const [bankDetails, setBankDetails] = useState({
    accountNumber: "",
    ifscCode: "",
    accountHolderName: "",
    bankName: "",
  })
  const [savingBank, setSavingBank] = useState(false)

  useEffect(() => {
    fetchWalletData()
  }, [])

  const fetchWalletData = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/influencer/wallet", {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        setWalletData(data)
        if (data.bankAccount) {
          setBankDetails(data.bankAccount)
        }
      } else {
        toast.error("Failed to fetch wallet data")
      }
    } catch (error) {
      console.error("Error fetching wallet:", error)
      toast.error("Failed to fetch wallet data")
    } finally {
      setLoading(false)
    }
  }

  const saveBankAccount = async () => {
    if (
      !bankDetails.accountNumber ||
      !bankDetails.ifscCode ||
      !bankDetails.accountHolderName ||
      !bankDetails.bankName
    ) {
      toast.error("Please fill in all bank details")
      return
    }

    try {
      setSavingBank(true)
      const response = await fetch("/api/influencer/wallet/bank-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bankDetails),
        credentials: "include",
      })

      if (response.ok) {
        toast.success("Bank account details saved successfully")
        setShowBankForm(false)
        fetchWalletData()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to save bank details")
      }
    } catch (error) {
      console.error("Error saving bank account:", error)
      toast.error("Failed to save bank details")
    } finally {
      setSavingBank(false)
    }
  }

  const requestWithdrawal = async () => {
    const amount = Number.parseFloat(withdrawAmount)
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount")
      return
    }

    if (!walletData?.bankAccount) {
      toast.error("Please add your bank account details first")
      return
    }

    if (amount > (walletData?.balance || 0)) {
      toast.error("Insufficient balance")
      return
    }

    if (amount < 1000) {
      toast.error("Minimum withdrawal amount is ₹1,000")
      return
    }

    try {
      setWithdrawing(true)
      const response = await fetch("/api/influencer/wallet/withdraw", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount }),
        credentials: "include",
      })

      if (response.ok) {
        toast.success("Withdrawal request submitted successfully")
        setWithdrawAmount("")
        fetchWalletData()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to request withdrawal")
      }
    } catch (error) {
      console.error("Error requesting withdrawal:", error)
      toast.error("Failed to request withdrawal")
    } finally {
      setWithdrawing(false)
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
      case "credit":
      case "campaign_payment":
      case "bonus":
        return <ArrowUpRight className="h-4 w-4 text-green-600" />
      case "debit":
      case "withdrawal":
        return <ArrowDownLeft className="h-4 w-4 text-red-600" />
      default:
        return <Wallet className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
      case "success":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "processing":
        return "bg-blue-100 text-blue-700"
      case "failed":
      case "rejected":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
      case "processing":
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
      case "failed":
      case "rejected":
        return <AlertCircle className="h-4 w-4 text-red-600" />
      default:
        return <Loader2 className="h-4 w-4 text-gray-600" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!walletData) {
    return (
      <div className="text-center py-12">
        <Wallet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Wallet Data Not Found</h3>
        <p className="text-gray-500">Unable to load wallet data</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wallet</h1>
          <p className="text-gray-600">Manage your earnings and withdrawals</p>
        </div>
        <div className="flex items-center gap-4">
          {!walletData.bankAccount && (
            <Button variant="outline" onClick={() => setShowBankForm(true)}>
              <CreditCard className="h-4 w-4 mr-2" />
              Add Bank Account
            </Button>
          )}
          <Dialog>
            <DialogTrigger asChild>
              <Button disabled={!walletData.bankAccount || walletData.balance < 1000}>
                <ArrowDownLeft className="h-4 w-4 mr-2" />
                Withdraw
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Withdrawal</DialogTitle>
                <DialogDescription>
                  Withdraw your earnings to your bank account. Minimum withdrawal amount is ₹1,000.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount">Withdrawal Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    max={walletData.balance}
                    min={1000}
                  />
                  <p className="text-sm text-gray-600 mt-1">Available balance: {formatCurrency(walletData.balance)}</p>
                </div>
                {walletData.bankAccount && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium">Withdrawal to:</p>
                    <p className="text-sm text-gray-600">
                      {walletData.bankAccount.bankName} - ****{walletData.bankAccount.accountNumber.slice(-4)}
                    </p>
                  </div>
                )}
                <Button onClick={requestWithdrawal} disabled={withdrawing} className="w-full">
                  {withdrawing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <ArrowDownLeft className="h-4 w-4 mr-2" />
                      Request Withdrawal
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Wallet Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <Wallet className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{formatCurrency(walletData.balance)}</div>
            <p className="text-xs text-gray-600 mt-1">Ready for withdrawal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Loader2 className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCurrency(walletData.pendingBalance)}</div>
            <p className="text-xs text-gray-600">Processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(walletData.totalEarnings)}</div>
            <p className="text-xs text-gray-600">All time</p>
          </CardContent>
        </Card>
      </div>

      {/* Bank Account Section */}
      {walletData.bankAccount ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Bank Account
            </CardTitle>
            <CardDescription>Your registered bank account for withdrawals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">Account Holder</Label>
                <p className="text-sm text-gray-600">{walletData.bankAccount.accountHolderName}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Bank Name</Label>
                <p className="text-sm text-gray-600">{walletData.bankAccount.bankName}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Account Number</Label>
                <p className="text-sm text-gray-600">****{walletData.bankAccount.accountNumber.slice(-4)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">IFSC Code</Label>
                <p className="text-sm text-gray-600">{walletData.bankAccount.ifscCode}</p>
              </div>
            </div>
            <Button variant="outline" className="mt-4 bg-transparent" onClick={() => setShowBankForm(true)}>
              Update Bank Details
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="h-5 w-5 mr-2 text-yellow-600" />
              Bank Account Required
            </CardTitle>
            <CardDescription>Add your bank account details to withdraw earnings</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              You need to add your bank account details before you can withdraw your earnings.
            </p>
            <Button onClick={() => setShowBankForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Bank Account
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Bank Account Form Dialog */}
      <Dialog open={showBankForm} onOpenChange={setShowBankForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bank Account Details</DialogTitle>
            <DialogDescription>Add or update your bank account for withdrawals</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="accountHolderName">Account Holder Name</Label>
              <Input
                id="accountHolderName"
                value={bankDetails.accountHolderName}
                onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                placeholder="Full name as per bank account"
              />
            </div>
            <div>
              <Label htmlFor="bankName">Bank Name</Label>
              <Input
                id="bankName"
                value={bankDetails.bankName}
                onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                placeholder="e.g., State Bank of India"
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
                onChange={(e) => setBankDetails({ ...bankDetails, ifscCode: e.target.value.toUpperCase() })}
                placeholder="e.g., SBIN0001234"
              />
            </div>
            <Button onClick={saveBankAccount} disabled={savingBank} className="w-full">
              {savingBank ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Bank Details"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="transactions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
          <TabsTrigger value="withdrawals">Withdrawal Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <History className="h-5 w-5 mr-2" />
                Transaction History
              </CardTitle>
              <CardDescription>All your wallet transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {walletData.transactions.length === 0 ? (
                  <div className="text-center py-8">
                    <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No transactions yet</p>
                  </div>
                ) : (
                  walletData.transactions.map((transaction) => (
                    <div key={transaction._id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getTransactionIcon(transaction.type)}
                        <div>
                          <div className="font-medium">{transaction.description}</div>
                          <div className="text-sm text-gray-600">{formatDate(transaction.createdAt)}</div>
                          {transaction.transactionId && (
                            <div className="text-xs text-gray-500">ID: {transaction.transactionId}</div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-bold ${
                            transaction.type === "withdrawal" || transaction.type === "debit"
                              ? "text-red-600"
                              : "text-green-600"
                          }`}
                        >
                          {transaction.type === "withdrawal" || transaction.type === "debit" ? "-" : "+"}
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

        <TabsContent value="withdrawals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ArrowDownLeft className="h-5 w-5 mr-2" />
                Withdrawal Requests
              </CardTitle>
              <CardDescription>Track your withdrawal requests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {walletData.withdrawalRequests.length === 0 ? (
                  <div className="text-center py-8">
                    <ArrowDownLeft className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No withdrawal requests yet</p>
                  </div>
                ) : (
                  walletData.withdrawalRequests.map((request) => (
                    <div key={request._id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <ArrowDownLeft className="h-8 w-8 text-blue-600" />
                        <div>
                          <div className="font-medium">Withdrawal Request</div>
                          <div className="text-sm text-gray-600">
                            To {request.bankAccount.bankName} - ****{request.bankAccount.accountNumber.slice(-4)}
                          </div>
                          <div className="text-xs text-gray-500">
                            Requested: {formatDate(request.requestedAt)}
                            {request.processedAt && ` • Processed: ${formatDate(request.processedAt)}`}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-red-600">{formatCurrency(request.amount)}</div>
                        <div className="flex items-center mt-1">
                          {getStatusIcon(request.status)}
                          <Badge className={`${getStatusColor(request.status)} ml-2`} variant="outline">
                            {request.status}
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
      </Tabs>
    </div>
  )
}
