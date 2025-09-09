"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Search, Send, Clock, CheckCircle, XCircle, Eye, Calendar, Target } from "lucide-react"
import { toast } from "sonner"

interface Campaign {
  _id: string
  title: string
  description: string
  brand: {
    _id: string
    name: string
    logo?: string
  }
  category: string
  budget: number
  startDate: string
  endDate: string
  deliverables: Array<{
    type: string
    count: number
    budget: number
  }>
  requirements: {
    minFollowers: number
    categories: string[]
    location?: string
  }
  status: string
  createdAt: string
}

interface Application {
  _id: string
  campaign: Campaign
  status: "pending" | "accepted" | "rejected" | "completed"
  proposedRate: number
  message: string
  submittedAt: string
  updatedAt: string
}

export default function InfluencerApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [availableCampaigns, setAvailableCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null)
  const [applicationData, setApplicationData] = useState({
    proposedRate: "",
    message: "",
  })
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  useEffect(() => {
    fetchApplications()
    fetchAvailableCampaigns()
  }, [])

  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/influencer/applications")
      if (response.ok) {
        const data = await response.json()
        setApplications(data.applications)
      }
    } catch (error) {
      console.error("Failed to fetch applications:", error)
      toast.error("An error occurred while fetching your applications")
    }
  }

  const fetchAvailableCampaigns = async () => {
    try {
      const response = await fetch("/api/influencer/campaigns/discover")
      if (response.ok) {
        const data = await response.json()
        setAvailableCampaigns(data.campaigns)
      }
    } catch (error) {
      console.error("Failed to fetch campaigns:", error)
    } finally {
      setLoading(false)
    }
  }

  const submitApplication = async () => {
    if (!selectedCampaign || !applicationData.proposedRate || !applicationData.message) {
      toast.error("Please fill all fields before submitting")
      return
    }

    try {
      const response = await fetch("/api/campaigns/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          campaignId: selectedCampaign._id,
          proposedRate: Number.parseFloat(applicationData.proposedRate),
          message: applicationData.message,
        }),
      })

      if (response.ok) {
        toast.success("Application submitted successfully")
        setSelectedCampaign(null)
        setApplicationData({ proposedRate: "", message: "" })
        fetchApplications()
        fetchAvailableCampaigns()
      } else {
        const error = await response.json()
        toast.error("failed to submit application: " + error.message)
      }
    } catch (error) {
      console.error("Failed to submit application:", error)
      toast.error("An error occurred while submitting your application")
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "accepted":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "completed":
        return <CheckCircle className="h-4 w-4 text-blue-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "rejected":
        return "bg-red-100 text-red-700"
      case "completed":
        return "bg-blue-100 text-blue-700"
      default:
        return "bg-gray-100 text-gray-700"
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

  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.campaign.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.campaign.brand.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || application.status === statusFilter
    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">My Applications</h1>
              <p className="text-gray-600">Track your campaign applications and discover new opportunities</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Send className="h-4 w-4 mr-2" />
                  Apply to Campaign
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Apply to Campaign</DialogTitle>
                  <DialogDescription>Choose a campaign and submit your application</DialogDescription>
                </DialogHeader>
                <div className="space-y-6">
                  <div>
                    <Label>Select Campaign</Label>
                    <Select
                      onValueChange={(value) => {
                        const campaign = availableCampaigns.find((c) => c._id === value)
                        setSelectedCampaign(campaign || null)
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a campaign" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableCampaigns.map((campaign) => (
                          <SelectItem key={campaign._id} value={campaign._id}>
                            {campaign.title} - {campaign.brand.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedCampaign && (
                    <div className="p-4 border rounded-lg bg-gray-50">
                      <h3 className="font-medium mb-2">{selectedCampaign.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{selectedCampaign.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Budget: {formatCurrency(selectedCampaign.budget)}</span>
                        <span>Category: {selectedCampaign.category}</span>
                        <span>Deadline: {formatDate(selectedCampaign.endDate)}</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="proposedRate">Proposed Rate (₹)</Label>
                    <Input
                      id="proposedRate"
                      type="number"
                      value={applicationData.proposedRate}
                      onChange={(e) =>
                        setApplicationData({
                          ...applicationData,
                          proposedRate: e.target.value,
                        })
                      }
                      placeholder="Enter your proposed rate"
                    />
                  </div>

                  <div>
                    <Label htmlFor="message">Application Message</Label>
                    <Textarea
                      id="message"
                      value={applicationData.message}
                      onChange={(e) =>
                        setApplicationData({
                          ...applicationData,
                          message: e.target.value,
                        })
                      }
                      placeholder="Tell the brand why you're perfect for this campaign..."
                      className="min-h-[100px]"
                    />
                  </div>

                  <Button onClick={submitApplication} className="w-full">
                    Submit Application
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
                <Send className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{applications.length}</div>
                <p className="text-xs text-gray-600">All time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {applications.filter((app) => app.status === "pending").length}
                </div>
                <p className="text-xs text-gray-600">Awaiting response</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Accepted</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {applications.filter((app) => app.status === "accepted").length}
                </div>
                <p className="text-xs text-green-600">
                  Success rate:{" "}
                  {applications.length > 0
                    ? Math.round(
                        (applications.filter((app) => app.status === "accepted").length / applications.length) * 100,
                      )
                    : 0}
                  %
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <Target className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {applications.filter((app) => app.status === "completed").length}
                </div>
                <p className="text-xs text-gray-600">Finished campaigns</p>
              </CardContent>
            </Card>
          </div>

          {/* Applications List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>My Applications</CardTitle>
                  <CardDescription>Track your campaign applications</CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                      type="text"
                      placeholder="Search applications..."
                      className="pl-8"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="accepted">Accepted</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredApplications.map((application) => (
                  <div key={application._id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{application.campaign.title}</h3>
                          <Badge className={getStatusColor(application.status)}>
                            {getStatusIcon(application.status)}
                            <span className="ml-1 capitalize">{application.status}</span>
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          {application.campaign.brand.name} • Applied {formatDate(application.submittedAt)}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>Proposed Rate: {formatCurrency(application.proposedRate)}</span>
                          <span>Campaign Budget: {formatCurrency(application.campaign.budget)}</span>
                          <span>Category: {application.campaign.category}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>
                            Campaign: {formatDate(application.campaign.startDate)} -{" "}
                            {formatDate(application.campaign.endDate)}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredApplications.length === 0 && (
                  <div className="text-center py-12">
                    <Send className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
                    <p className="text-gray-500 mb-4">
                      {searchTerm || statusFilter !== "all"
                        ? "Try adjusting your search or filters"
                        : "Start applying to campaigns to see them here"}
                    </p>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button>Apply to Your First Campaign</Button>
                      </DialogTrigger>
                    </Dialog>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
