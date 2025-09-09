"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Filter, MoreVertical } from "lucide-react"

interface Subscription {
  id: string
  userId: string
  userName: string
  plan: "Basic" | "Pro" | "Enterprise"
  status: "active" | "cancelled" | "expired"
  startDate: string
  endDate: string
  amount: number
}

export default function SubscriptionsPage() {
  const [subscriptions] = useState<Subscription[]>([
    {
      id: "sub_1",
      userId: "user_1",
      userName: "John Doe",
      plan: "Pro",
      status: "active",
      startDate: "2025-01-01",
      endDate: "2026-01-01",
      amount: 299,
    },
    {
      id: "sub_2",
      userId: "user_2",
      userName: "Jane Smith",
      plan: "Enterprise",
      status: "active",
      startDate: "2025-02-01",
      endDate: "2026-02-01",
      amount: 999,
    },
    // Add more mock data as needed
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "expired":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Subscriptions</h1>
        <p className="text-gray-500">Manage user subscriptions and billing</p>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search subscriptions..."
              className="pl-10 w-[300px]"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        <Button>Add Subscription</Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subscriptions.map((subscription) => (
              <TableRow key={subscription.id}>
                <TableCell>{subscription.userName}</TableCell>
                <TableCell>
                  <span className="font-medium">{subscription.plan}</span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={getStatusColor(subscription.status)}
                  >
                    {subscription.status}
                  </Badge>
                </TableCell>
                <TableCell>{subscription.startDate}</TableCell>
                <TableCell>{subscription.endDate}</TableCell>
                <TableCell>${subscription.amount}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
