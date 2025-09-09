"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, Shield, CreditCard, Globe, Bell, Database, Save, RefreshCw } from "lucide-react"
import { toast } from "sonner"

interface PlatformSettings {
  general: {
    platformName: string
    platformDescription: string
    supportEmail: string
    maintenanceMode: boolean
    registrationEnabled: boolean
    emailVerificationRequired: boolean
  }
  payments: {
    razorpayEnabled: boolean
    razorpayKeyId: string
    razorpayKeySecret: string
    platformFeePercentage: number
    minimumWithdrawal: number
    withdrawalProcessingDays: number
  }
  security: {
    passwordMinLength: number
    sessionTimeout: number
    maxLoginAttempts: number
    twoFactorRequired: boolean
    ipWhitelistEnabled: boolean
    allowedIPs: string[]
  }
  notifications: {
    emailNotificationsEnabled: boolean
    smsNotificationsEnabled: boolean
    pushNotificationsEnabled: boolean
    adminAlertEmail: string
  }
  ai: {
    moderationEnabled: boolean
    sentimentAnalysisEnabled: boolean
    autoApprovalThreshold: number
    flaggingKeywords: string[]
  }
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/platform-settings")
      if (response.ok) {
        const data = await response.json()
        setSettings(data.settings)
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error)
      toast.error("Failed to load platform settings")
    } finally {
      setLoading(false)
    }
  }

  const saveSettings = async () => {
    if (!settings) return

    try {
      setSaving(true)
      const response = await fetch("/api/admin/platform-settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      })

      if (response.ok) {
        toast.success("Settings saved successfully!")
      } else {
        throw new Error("Failed to save settings")
      }
    } catch (error) {
      console.error("Failed to save settings:", error)
      toast.error("Failed to save platform settings");
    } finally {
      setSaving(false)
    }
  }

  const updateSettings = (section: keyof PlatformSettings, field: string, value: any) => {
    if (!settings) return
    setSettings({
      ...settings,
      [section]: {
        ...settings[section],
        [field]: value,
      },
    })
  }

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <Settings className="h-8 w-8 text-purple-600" />
                Platform Settings
              </h1>
              <p className="text-gray-600">Configure platform-wide settings and preferences</p>
            </div>
            <div className="flex gap-4 mt-4 md:mt-0">
              <Button variant="outline" onClick={fetchSettings}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button onClick={saveSettings} disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>

          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="ai">AI Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    General Settings
                  </CardTitle>
                  <CardDescription>Basic platform configuration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="platformName">Platform Name</Label>
                      <Input
                        id="platformName"
                        value={settings.general.platformName}
                        onChange={(e) => updateSettings("general", "platformName", e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="supportEmail">Support Email</Label>
                      <Input
                        id="supportEmail"
                        type="email"
                        value={settings.general.supportEmail}
                        onChange={(e) => updateSettings("general", "supportEmail", e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="platformDescription">Platform Description</Label>
                    <Textarea
                      id="platformDescription"
                      value={settings.general.platformDescription}
                      onChange={(e) => updateSettings("general", "platformDescription", e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="maintenanceMode">Maintenance Mode</Label>
                        <p className="text-sm text-gray-600">Enable to put the platform in maintenance mode</p>
                      </div>
                      <Switch
                        id="maintenanceMode"
                        checked={settings.general.maintenanceMode}
                        onCheckedChange={(checked) => updateSettings("general", "maintenanceMode", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="registrationEnabled">Registration Enabled</Label>
                        <p className="text-sm text-gray-600">Allow new user registrations</p>
                      </div>
                      <Switch
                        id="registrationEnabled"
                        checked={settings.general.registrationEnabled}
                        onCheckedChange={(checked) => updateSettings("general", "registrationEnabled", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="emailVerificationRequired">Email Verification Required</Label>
                        <p className="text-sm text-gray-600">Require email verification for new accounts</p>
                      </div>
                      <Switch
                        id="emailVerificationRequired"
                        checked={settings.general.emailVerificationRequired}
                        onCheckedChange={(checked) => updateSettings("general", "emailVerificationRequired", checked)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Settings
                  </CardTitle>
                  <CardDescription>Configure payment processing and fees</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="razorpayEnabled">Razorpay Integration</Label>
                      <p className="text-sm text-gray-600">Enable Razorpay payment processing</p>
                    </div>
                    <Switch
                      id="razorpayEnabled"
                      checked={settings.payments.razorpayEnabled}
                      onCheckedChange={(checked) => updateSettings("payments", "razorpayEnabled", checked)}
                    />
                  </div>

                  {settings.payments.razorpayEnabled && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="razorpayKeyId">Razorpay Key ID</Label>
                        <Input
                          id="razorpayKeyId"
                          value={settings.payments.razorpayKeyId}
                          onChange={(e) => updateSettings("payments", "razorpayKeyId", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="razorpayKeySecret">Razorpay Key Secret</Label>
                        <Input
                          id="razorpayKeySecret"
                          type="password"
                          value={settings.payments.razorpayKeySecret}
                          onChange={(e) => updateSettings("payments", "razorpayKeySecret", e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="platformFeePercentage">Platform Fee (%)</Label>
                      <Input
                        id="platformFeePercentage"
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        value={settings.payments.platformFeePercentage}
                        onChange={(e) =>
                          updateSettings("payments", "platformFeePercentage", Number.parseFloat(e.target.value))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="minimumWithdrawal">Minimum Withdrawal (₹)</Label>
                      <Input
                        id="minimumWithdrawal"
                        type="number"
                        min="0"
                        value={settings.payments.minimumWithdrawal}
                        onChange={(e) =>
                          updateSettings("payments", "minimumWithdrawal", Number.parseInt(e.target.value))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="withdrawalProcessingDays">Withdrawal Processing (Days)</Label>
                      <Input
                        id="withdrawalProcessingDays"
                        type="number"
                        min="1"
                        max="30"
                        value={settings.payments.withdrawalProcessingDays}
                        onChange={(e) =>
                          updateSettings("payments", "withdrawalProcessingDays", Number.parseInt(e.target.value))
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Security Settings
                  </CardTitle>
                  <CardDescription>Configure security policies and restrictions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="passwordMinLength">Minimum Password Length</Label>
                      <Input
                        id="passwordMinLength"
                        type="number"
                        min="6"
                        max="50"
                        value={settings.security.passwordMinLength}
                        onChange={(e) =>
                          updateSettings("security", "passwordMinLength", Number.parseInt(e.target.value))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="sessionTimeout">Session Timeout (Hours)</Label>
                      <Input
                        id="sessionTimeout"
                        type="number"
                        min="1"
                        max="168"
                        value={settings.security.sessionTimeout}
                        onChange={(e) => updateSettings("security", "sessionTimeout", Number.parseInt(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
                      <Input
                        id="maxLoginAttempts"
                        type="number"
                        min="3"
                        max="10"
                        value={settings.security.maxLoginAttempts}
                        onChange={(e) =>
                          updateSettings("security", "maxLoginAttempts", Number.parseInt(e.target.value))
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="twoFactorRequired">Two-Factor Authentication Required</Label>
                        <p className="text-sm text-gray-600">Require 2FA for all admin accounts</p>
                      </div>
                      <Switch
                        id="twoFactorRequired"
                        checked={settings.security.twoFactorRequired}
                        onCheckedChange={(checked) => updateSettings("security", "twoFactorRequired", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="ipWhitelistEnabled">IP Whitelist Enabled</Label>
                        <p className="text-sm text-gray-600">Restrict admin access to specific IP addresses</p>
                      </div>
                      <Switch
                        id="ipWhitelistEnabled"
                        checked={settings.security.ipWhitelistEnabled}
                        onCheckedChange={(checked) => updateSettings("security", "ipWhitelistEnabled", checked)}
                      />
                    </div>
                  </div>

                  {settings.security.ipWhitelistEnabled && (
                    <div>
                      <Label htmlFor="allowedIPs">Allowed IP Addresses</Label>
                      <Textarea
                        id="allowedIPs"
                        value={settings.security.allowedIPs.join("\n")}
                        onChange={(e) =>
                          updateSettings(
                            "security",
                            "allowedIPs",
                            e.target.value.split("\n").filter((ip) => ip.trim()),
                          )
                        }
                        placeholder="Enter one IP address per line"
                        rows={4}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notification Settings
                  </CardTitle>
                  <CardDescription>Configure notification preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="emailNotificationsEnabled">Email Notifications</Label>
                        <p className="text-sm text-gray-600">Enable email notifications for users</p>
                      </div>
                      <Switch
                        id="emailNotificationsEnabled"
                        checked={settings.notifications.emailNotificationsEnabled}
                        onCheckedChange={(checked) =>
                          updateSettings("notifications", "emailNotificationsEnabled", checked)
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="smsNotificationsEnabled">SMS Notifications</Label>
                        <p className="text-sm text-gray-600">Enable SMS notifications for users</p>
                      </div>
                      <Switch
                        id="smsNotificationsEnabled"
                        checked={settings.notifications.smsNotificationsEnabled}
                        onCheckedChange={(checked) =>
                          updateSettings("notifications", "smsNotificationsEnabled", checked)
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="pushNotificationsEnabled">Push Notifications</Label>
                        <p className="text-sm text-gray-600">Enable push notifications for mobile apps</p>
                      </div>
                      <Switch
                        id="pushNotificationsEnabled"
                        checked={settings.notifications.pushNotificationsEnabled}
                        onCheckedChange={(checked) =>
                          updateSettings("notifications", "pushNotificationsEnabled", checked)
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="adminAlertEmail">Admin Alert Email</Label>
                    <Input
                      id="adminAlertEmail"
                      type="email"
                      value={settings.notifications.adminAlertEmail}
                      onChange={(e) => updateSettings("notifications", "adminAlertEmail", e.target.value)}
                      placeholder="admin@example.com"
                    />
                    <p className="text-sm text-gray-600 mt-1">Email address for critical system alerts</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ai" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    AI & Moderation Settings
                  </CardTitle>
                  <CardDescription>Configure AI-powered features and content moderation</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="moderationEnabled">AI Content Moderation</Label>
                        <p className="text-sm text-gray-600">Enable AI-powered content moderation</p>
                      </div>
                      <Switch
                        id="moderationEnabled"
                        checked={settings.ai.moderationEnabled}
                        onCheckedChange={(checked) => updateSettings("ai", "moderationEnabled", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="sentimentAnalysisEnabled">Sentiment Analysis</Label>
                        <p className="text-sm text-gray-600">Enable sentiment analysis for feedback and reviews</p>
                      </div>
                      <Switch
                        id="sentimentAnalysisEnabled"
                        checked={settings.ai.sentimentAnalysisEnabled}
                        onCheckedChange={(checked) => updateSettings("ai", "sentimentAnalysisEnabled", checked)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="autoApprovalThreshold">Auto-Approval Threshold (%)</Label>
                    <Input
                      id="autoApprovalThreshold"
                      type="number"
                      min="0"
                      max="100"
                      value={settings.ai.autoApprovalThreshold}
                      onChange={(e) => updateSettings("ai", "autoApprovalThreshold", Number.parseInt(e.target.value))}
                    />
                    <p className="text-sm text-gray-600 mt-1">AI confidence threshold for auto-approving content</p>
                  </div>

                  <div>
                    <Label htmlFor="flaggingKeywords">Flagging Keywords</Label>
                    <Textarea
                      id="flaggingKeywords"
                      value={settings.ai.flaggingKeywords.join(", ")}
                      onChange={(e) =>
                        updateSettings(
                          "ai",
                          "flaggingKeywords",
                          e.target.value
                            .split(",")
                            .map((k) => k.trim())
                            .filter((k) => k),
                        )
                      }
                      placeholder="Enter keywords separated by commas"
                      rows={3}
                    />
                    <p className="text-sm text-gray-600 mt-1">
                      Keywords that will automatically flag content for review
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
