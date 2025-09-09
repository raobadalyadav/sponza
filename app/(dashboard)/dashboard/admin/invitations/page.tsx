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
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { UserPlus, Copy, Clock, CheckCircle, XCircle, Search, Plus, Calendar, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface Invitation {
  _id: string
  code: string
  inviterId: {
    _id: string
    name: string
    email: string
  }
  inviteeEmail?: string
  inviteeId?: {
    _id: string
    name: string
    email: string
  }
  type: "referral" | "admin_invite" | "brand_invite"
  status: "pending" | "used" | "expired"
  expiresAt: string
  usedAt?: string
  metadata?: {
    role?: string
  }
  createdAt: string
}

export default function AdminInvitationsPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    status: "all",
    type: "all",
    search: "",
  })
  const [newInvitation, setNewInvitation] = useState({
    email: "",
    type: "admin_invite" as const,
    role: "influencer" as const,
    expiresInDays: 30,
  })

  useEffect(() => {
    fetchInvitations()
  }, [filters])

  const fetchInvitations = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("auth-token")
      const params = new URLSearchParams()

      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value.toString())
      })

      const response = await fetch(`/api/admin/invitations?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setInvitations(data.invitations)
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to fetch invitations")
      }
    } catch (error) {
      console.error("Failed to fetch invitations:", error)
      toast.error("Failed to fetch invitations")
    } finally {
      setLoading(false)
    }
  }

  const createInvitation = async () => {
    try {
      setActionLoading(true)
      const token = localStorage.getItem("auth-token")

      const response = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newInvitation),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success("Invitation created successfully")
        setCreateDialogOpen(false)
        setNewInvitation({
          email: "",
          type: "admin_invite",
          role: "influencer",
          expiresInDays: 30,
        })
        fetchInvitations()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to create invitation")
      }
    } catch (error) {
      console.error("Failed to create invitation:", error)
      toast.error("Failed to create invitation")
    } finally {
      setActionLoading(false)
    }
  }

  const copyInvitationLink = (code: string) => {
    const link = `${window.location.origin}/auth/register?invite=${code}`
    navigator.clipboard.writeText(link)
    toast.success("Invitation link copied to clipboard")
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "used":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "expired":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "used":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "expired":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "admin_invite":
        return "bg-purple-100 text-purple-700"
      case "brand_invite":
        return "bg-blue-100 text-blue-700"
      case "referral":
        return "bg-green-100 text-green-700"
      default:
        return "bg-gray-100 text-gray-700"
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

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date()
  }

  // Calculate stats
  const stats = {
    total: invitations.length,
    pending: invitations.filter((i) => i.status === "pending").length,
    used: invitations.filter((i) => i.status === "used").length,
    expired: invitations.filter((i) => i.status === "expired" || isExpired(i.expiresAt)).length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Invitation Management</h1>
          <p className="text-gray-600">Create and manage platform invitations</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Invitation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Invitation</DialogTitle>
              <DialogDescription>Generate an invitation code for new users</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={newInvitation.email}
                  onChange={(e) => setNewInvitation({ ...newInvitation, email: e.target.value })}
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <Label htmlFor="type">Invitation Type</Label>
                <Select
                  value={newInvitation.type}
                  onValueChange={(value: any) => setNewInvitation({ ...newInvitation, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin_invite">Admin Invite</SelectItem>
                    <SelectItem value="brand_invite">Brand Invite</SelectItem>
                    <SelectItem value="referral">Referral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="role">Default Role</Label>
                <Select
                  value={newInvitation.role}
                  onValueChange={(value: any) => setNewInvitation({ ...newInvitation, role: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="influencer">Influencer</SelectItem>
                    <SelectItem value="brand">Brand</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="expiresInDays">Expires In (Days)</Label>
                <Input
                  id="expiresInDays"
                  type="number"
                  min="1"
                  max="365"
                  value={newInvitation.expiresInDays}
                  onChange={(e) =>
                    setNewInvitation({ ...newInvitation, expiresInDays: Number.parseInt(e.target.value) || 30 })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={createInvitation} disabled={actionLoading}>
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Create Invitation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Invitations</CardTitle>
            <UserPlus className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-gray-600">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
            <p className="text-xs text-yellow-600">Awaiting use</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Used</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.used}</div>
            <p className="text-xs text-green-600">Successfully used</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.expired}</div>
            <p className="text-xs text-red-600">No longer valid</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="text"
                placeholder="Search invitations..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                className="pl-8"
              />
            </div>
            <Select
              value={filters.status}
              onValueChange={(value) => setFilters({ ...filters, status: value, page: 1 })}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="used">Used</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value, page: 1 })}>
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="admin_invite">Admin Invites</SelectItem>
                <SelectItem value="brand_invite">Brand Invites</SelectItem>
                <SelectItem value="referral">Referrals</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Invitations List */}
      <Card>
        <CardHeader>
          <CardTitle>All Invitations</CardTitle>
          <CardDescription>Manage platform invitations and track usage</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : invitations.length === 0 ? (
            <div className="text-center py-8">
              <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No invitations found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {invitations.map((invitation) => (
                <div key={invitation._id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <UserPlus className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium font-mono text-lg">{invitation.code}</h3>
                          <Badge className={getStatusColor(invitation.status)}>
                            {getStatusIcon(invitation.status)}
                            <span className="ml-1 capitalize">{invitation.status}</span>
                          </Badge>
                          <Badge className={getTypeColor(invitation.type)} variant="outline">
                            {invitation.type.replace("_", " ")}
                          </Badge>
                          {invitation.metadata?.role && (
                            <Badge variant="outline" className="capitalize">
                              {invitation.metadata.role}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          Created by: {invitation.inviterId.name} ({invitation.inviterId.email})
                        </p>
                        {invitation.inviteeEmail && (
                          <p className="text-sm text-gray-600">Invited: {invitation.inviteeEmail}</p>
                        )}
                        {invitation.inviteeId && (
                          <p className="text-sm text-green-600">
                            Used by: {invitation.inviteeId.name} ({invitation.inviteeId.email})
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Created: {formatDate(invitation.createdAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Expires: {formatDate(invitation.expiresAt)}
                          </span>
                          {invitation.usedAt && (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle className="h-3 w-3" />
                              Used: {formatDate(invitation.usedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {invitation.status === "pending" && !isExpired(invitation.expiresAt) && (
                        <Button variant="outline" size="sm" onClick={() => copyInvitationLink(invitation.code)}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Link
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
        </CardContent>
      </Card>
    </div>
  )
}
