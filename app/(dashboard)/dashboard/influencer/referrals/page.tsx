"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
  Users,
  Share2,
  DollarSign,
  Copy,
  Mail,
  Gift,
  TrendingUp,
  UserPlus,
  Calendar,
  Target,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

interface ReferralData {
  referralCode: string
  totalReferrals: number
  totalEarnings: number
  pendingEarnings: number
  conversionRate: number
  referrals: Array<{
    _id: string
    referredUser: {
      name: string
      email: string
      profilePicture?: string
    }
    status: string
    earnings: number
    joinedAt: string
  }>
  monthlyStats: Array<{
    month: string
    referrals: number
    earnings: number
  }>
}

export default function InfluencerReferralsPage() {
  const [referralData, setReferralData] = useState<ReferralData | null>(null)
  const [loading, setLoading] = useState(true)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteMessage, setInviteMessage] = useState("")
  const [sending, setSending] = useState(false)

  useEffect(() => {
    fetchReferralData()
  }, [])

  const fetchReferralData = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/influencer/referrals", {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        setReferralData(data)
      } else {
        toast.error("Failed to fetch referral data")
      }
    } catch (error) {
      console.error("Error fetching referrals:", error)
      toast.error("Failed to fetch referral data")
    } finally {
      setLoading(false)
    }
  }

  const copyReferralLink = () => {
    if (referralData) {
      const referralLink = `${window.location.origin}/auth/register?ref=${referralData.referralCode}`
      navigator.clipboard.writeText(referralLink)
      toast.success("Referral link copied to clipboard!")
    }
  }

  const sendInvite = async () => {
    if (!inviteEmail || !inviteMessage) {
      toast.error("Please fill in all fields")
      return
    }

    try {
      setSending(true)
      const response = await fetch("/api/influencer/invite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: inviteEmail,
          message: inviteMessage,
        }),
        credentials: "include",
      })

      if (response.ok) {
        toast.success("Invitation sent successfully!")
        setInviteEmail("")
        setInviteMessage("")
        fetchReferralData()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to send invitation")
      }
    } catch (error) {
      console.error("Error sending invite:", error)
      toast.error("Failed to send invitation")
    } finally {
      setSending(false)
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "inactive":
        return "bg-gray-100 text-gray-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!referralData) {
    return (
      <div className="text-center py-12">
        <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Referral Data Not Found</h3>
        <p className="text-gray-500">Unable to load referral data</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Referral Program</h1>
          <p className="text-gray-600">Earn money by referring other influencers to our platform</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Mail className="h-4 w-4 mr-2" />
              Send Invitation
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite an Influencer</DialogTitle>
              <DialogDescription>Send a personal invitation to join our platform</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="influencer@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="message">Personal Message</Label>
                <Textarea
                  id="message"
                  placeholder="Hi! I'd love to invite you to join this amazing influencer platform..."
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  rows={4}
                />
              </div>
              <Button onClick={sendInvite} disabled={sending} className="w-full">
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4 mr-2" />
                    Send Invitation
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referralData.totalReferrals}</div>
            <p className="text-xs text-gray-600">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(referralData.totalEarnings)}</div>
            <p className="text-xs text-gray-600">Lifetime earnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Earnings</CardTitle>
            <Gift className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCurrency(referralData.pendingEarnings)}</div>
            <p className="text-xs text-gray-600">Processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{referralData.conversionRate}%</div>
            <p className="text-xs text-gray-600">Success rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Referral Link */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Share2 className="h-5 w-5 mr-2" />
            Your Referral Link
          </CardTitle>
          <CardDescription>Share this link to earn commissions from new influencer signups</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Input
              value={`${window.location.origin}/auth/register?ref=${referralData.referralCode}`}
              readOnly
              className="flex-1"
            />
            <Button onClick={copyReferralLink} variant="outline">
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
          </div>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Share your referral link with other influencers</li>
              <li>• Earn ₹500 for each successful signup</li>
              <li>• Get 5% commission on their first campaign earnings</li>
              <li>• Payments are processed monthly</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="referrals" className="space-y-6">
        <TabsList>
          <TabsTrigger value="referrals">My Referrals</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="tips">Tips & Strategies</TabsTrigger>
        </TabsList>

        <TabsContent value="referrals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Referral History</CardTitle>
              <CardDescription>Track your referred influencers and earnings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {referralData.referrals.length === 0 ? (
                  <div className="text-center py-8">
                    <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-2">No referrals yet</p>
                    <p className="text-sm text-gray-400">Start sharing your referral link to earn commissions</p>
                  </div>
                ) : (
                  referralData.referrals.map((referral) => (
                    <div key={referral._id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">{referral.referredUser.name.charAt(0)}</span>
                        </div>
                        <div>
                          <div className="font-medium">{referral.referredUser.name}</div>
                          <div className="text-sm text-gray-600">{referral.referredUser.email}</div>
                          <div className="text-xs text-gray-500">Joined {formatDate(referral.joinedAt)}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{formatCurrency(referral.earnings)}</div>
                        <Badge className={getStatusColor(referral.status)}>{referral.status}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Performance</CardTitle>
              <CardDescription>Your referral performance over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {referralData.monthlyStats.map((stat, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Calendar className="h-8 w-8 text-blue-600" />
                      <div>
                        <div className="font-medium">{stat.month}</div>
                        <div className="text-sm text-gray-600">{stat.referrals} referrals</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">{formatCurrency(stat.earnings)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tips" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Referral Tips & Strategies</CardTitle>
              <CardDescription>Maximize your referral earnings with these proven strategies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2 flex items-center">
                    <Target className="h-4 w-4 mr-2" />
                    Target the Right Audience
                  </h4>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>• Focus on micro-influencers (1K-100K followers)</li>
                    <li>• Target creators in complementary niches</li>
                    <li>• Reach out to influencers struggling with brand partnerships</li>
                  </ul>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                    <Share2 className="h-4 w-4 mr-2" />
                    Effective Sharing Strategies
                  </h4>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Share your success stories and earnings</li>
                    <li>• Create content about the platform benefits</li>
                    <li>• Use Instagram Stories and posts to promote</li>
                    <li>• Join influencer communities and forums</li>
                  </ul>
                </div>

                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-medium text-purple-900 mb-2 flex items-center">
                    <Mail className="h-4 w-4 mr-2" />
                    Personal Outreach
                  </h4>
                  <ul className="text-sm text-purple-700 space-y-1">
                    <li>• Send personalized DMs to potential referrals</li>
                    <li>• Offer to help them get started</li>
                    <li>• Share specific campaign opportunities</li>
                    <li>• Follow up with new signups</li>
                  </ul>
                </div>

                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-medium text-yellow-900 mb-2 flex items-center">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Maximize Earnings
                  </h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Quality over quantity - focus on active creators</li>
                    <li>• Help referrals complete their profiles</li>
                    <li>• Guide them through their first campaign</li>
                    <li>• Stay engaged with your referral network</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
