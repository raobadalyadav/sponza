"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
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
import {
  Filter,
  Sparkles,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Star,
  AlertCircle,
  CheckCircle,
  Clock,
  Send,
} from "lucide-react"
import { toast } from "sonner"

interface Feedback {
  _id: string
  userId: {
    _id: string
    name: string
    email: string
    role: string
  }
  type: "campaign" | "platform" | "feature" | "bug"
  category: string
  subject: string
  message: string
  rating: number
  status: "pending" | "reviewed" | "resolved" | "dismissed"
  priority: "low" | "medium" | "high" | "urgent"
  aiAnalysis: {
    sentiment: "positive" | "negative" | "neutral"
    keywords: string[]
    category: string
    priority: string
    actionRequired: boolean
  }
  adminResponse?: string
  createdAt: string
  updatedAt: string
}

export default function AIFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null)
  const [adminResponse, setAdminResponse] = useState("")
  const [filters, setFilters] = useState({
    status: "all",
    type: "all",
    priority: "all",
    sentiment: "all",
  })

  useEffect(() => {
    fetchFeedbacks()
  }, [filters])

  const fetchFeedbacks = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "all") params.append(key, value)
      })

      const response = await fetch(`/api/admin/feedback?${params}`)
      if (response.ok) {
        const data = await response.json()
        setFeedbacks(data.feedbacks)
      }
    } catch (error) {
      console.error("Failed to fetch feedbacks:", error)
      toast.error("Failed to fetch feedbacks")
    } finally {
      setLoading(false)
    }
  }

  const updateFeedbackStatus = async (feedbackId: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/feedback/${feedbackId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        toast.success("Feedback status updated successfully")
        fetchFeedbacks()
      }
    } catch (error) {
      console.error("Failed to update feedback:", error)
      toast.error("Failed to update feedback status")
    }
  }

  const respondToFeedback = async () => {
    if (!selectedFeedback || !adminResponse.trim()) {
      toast.error("Please enter a response")
      return
    }

    try {
      const response = await fetch(`/api/admin/feedback/${selectedFeedback._id}/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ response: adminResponse }),
      })

      if (response.ok) {
        toast.success("Response sent successfully")
        setSelectedFeedback(null)
        setAdminResponse("")
        fetchFeedbacks()
      }
    } catch (error) {
      console.error("Failed to send response:", error)
      toast.error("Failed to send response")
    }
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return <ThumbsUp className="h-4 w-4 text-green-600" />
      case "negative":
        return <ThumbsDown className="h-4 w-4 text-red-600" />
      default:
        return <MessageSquare className="h-4 w-4 text-gray-600" />
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "bg-green-100 text-green-700"
      case "negative":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-700"
      case "high":
        return "bg-orange-100 text-orange-700"
      case "medium":
        return "bg-yellow-100 text-yellow-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "resolved":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "reviewed":
        return <Clock className="h-4 w-4 text-blue-600" />
      case "dismissed":
        return <AlertCircle className="h-4 w-4 text-gray-600" />
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />
    }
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
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <Sparkles className="h-8 w-8 text-purple-600" />
                AI Feedback Analysis
              </h1>
              <p className="text-gray-600">AI-powered feedback analysis and management</p>
            </div>
            <div className="flex gap-4 mt-4 md:mt-0">
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Feedback</CardTitle>
                <MessageSquare className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{feedbacks.length}</div>
                <p className="text-xs text-gray-600">All time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{feedbacks.filter((f) => f.status === "pending").length}</div>
                <p className="text-xs text-gray-600">Requires attention</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Positive Sentiment</CardTitle>
                <ThumbsUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {feedbacks.filter((f) => f.aiAnalysis?.sentiment === "positive").length}
                </div>
                <p className="text-xs text-gray-600">AI analyzed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Action Required</CardTitle>
                <AlertCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{feedbacks.filter((f) => f.aiAnalysis?.actionRequired).length}</div>
                <p className="text-xs text-gray-600">High priority</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="reviewed">Reviewed</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="dismissed">Dismissed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="type">Type</Label>
                  <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="campaign">Campaign</SelectItem>
                      <SelectItem value="platform">Platform</SelectItem>
                      <SelectItem value="feature">Feature</SelectItem>
                      <SelectItem value="bug">Bug Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={filters.priority}
                    onValueChange={(value) => setFilters({ ...filters, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Priorities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priorities</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="sentiment">Sentiment</Label>
                  <Select
                    value={filters.sentiment}
                    onValueChange={(value) => setFilters({ ...filters, sentiment: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Sentiments" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sentiments</SelectItem>
                      <SelectItem value="positive">Positive</SelectItem>
                      <SelectItem value="negative">Negative</SelectItem>
                      <SelectItem value="neutral">Neutral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feedback List */}
          <Card>
            <CardHeader>
              <CardTitle>Feedback Management</CardTitle>
              <CardDescription>Review and respond to user feedback with AI insights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {feedbacks.map((feedback) => (
                  <div key={feedback._id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-medium">{feedback.subject}</h3>
                          <Badge className={getSentimentColor(feedback.aiAnalysis?.sentiment || "neutral")}>
                            {getSentimentIcon(feedback.aiAnalysis?.sentiment || "neutral")}
                            <span className="ml-1 capitalize">{feedback.aiAnalysis?.sentiment || "neutral"}</span>
                          </Badge>
                          <Badge className={getPriorityColor(feedback.priority)}>
                            {feedback.priority.toUpperCase()}
                          </Badge>
                          <Badge variant="outline">{feedback.type.toUpperCase()}</Badge>
                          {feedback.aiAnalysis?.actionRequired && (
                            <Badge className="bg-red-100 text-red-700">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Action Required
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm text-gray-600">
                          {feedback.userId.name} ({feedback.userId.role}) • {formatDate(feedback.createdAt)}
                        </p>

                        <p className="text-sm">{feedback.message}</p>

                        {feedback.rating && (
                          <div className="flex items-center gap-1">
                            <span className="text-sm text-gray-600">Rating:</span>
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < feedback.rating ? "text-yellow-400 fill-current" : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                        )}

                        {feedback.aiAnalysis?.keywords && feedback.aiAnalysis.keywords.length > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">AI Keywords:</span>
                            <div className="flex gap-1 flex-wrap">
                              {feedback.aiAnalysis.keywords.map((keyword, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {keyword}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {feedback.adminResponse && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm font-medium text-blue-800">Admin Response:</p>
                            <p className="text-sm text-blue-700">{feedback.adminResponse}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 ml-4">
                        <Select
                          value={feedback.status}
                          onValueChange={(value) => updateFeedbackStatus(feedback._id, value)}
                        >
                          <SelectTrigger className="w-[120px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="reviewed">Reviewed</SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                            <SelectItem value="dismissed">Dismissed</SelectItem>
                          </SelectContent>
                        </Select>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedFeedback(feedback)}>
                              <MessageSquare className="h-4 w-4 mr-2" />
                              Respond
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Respond to Feedback</DialogTitle>
                              <DialogDescription>
                                Send a response to {feedback.userId.name} regarding their feedback
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="p-4 bg-gray-50 rounded-lg">
                                <h4 className="font-medium mb-2">{feedback.subject}</h4>
                                <p className="text-sm text-gray-600">{feedback.message}</p>
                              </div>
                              <div>
                                <Label htmlFor="response">Your Response</Label>
                                <Textarea
                                  id="response"
                                  value={adminResponse}
                                  onChange={(e) => setAdminResponse(e.target.value)}
                                  placeholder="Enter your response..."
                                  rows={4}
                                />
                              </div>
                              <Button onClick={respondToFeedback} className="w-full">
                                <Send className="h-4 w-4 mr-2" />
                                Send Response
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
