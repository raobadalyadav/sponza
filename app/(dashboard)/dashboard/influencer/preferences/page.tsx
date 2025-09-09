"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, Bell, DollarSign, Target, Globe, Save, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface PreferencesData {
  campaignPreferences: {
    minBudget: number
    maxBudget: number
    preferredCampaignTypes: string[]
    preferredIndustries: string[]
    preferredContentTypes: string[]
    workingDays: string[]
    maxCampaignsPerMonth: number
  }
  notificationSettings: {
    emailNotifications: boolean
    pushNotifications: boolean
    campaignInvitations: boolean
    paymentUpdates: boolean
    messageNotifications: boolean
    weeklyReports: boolean
    marketingEmails: boolean
  }
  privacySettings: {
    profileVisibility: string
    showEarnings: boolean
    showCompletedCampaigns: boolean
    allowDirectMessages: boolean
    showContactInfo: boolean
  }
  workingPreferences: {
    timezone: string
    preferredLanguages: string[]
    availabilityStatus: string
    responseTime: string
    workingHours: {
      start: string
      end: string
    }
  }
}

const campaignTypes = [
  "Product Review",
  "Sponsored Post",
  "Story Mention",
  "Video Content",
  "Live Stream",
  "Event Coverage",
  "Brand Ambassador",
  "Giveaway",
]

const industries = [
  "Fashion",
  "Beauty",
  "Technology",
  "Food & Beverage",
  "Travel",
  "Fitness",
  "Gaming",
  "Lifestyle",
  "Education",
  "Finance",
  "Health",
  "Entertainment",
]

const contentTypes = [
  "Instagram Post",
  "Instagram Story",
  "Instagram Reel",
  "YouTube Video",
  "YouTube Short",
  "TikTok Video",
  "Blog Post",
  "Podcast",
  "Live Stream",
]

const languages = [
  "English",
  "Hindi",
  "Bengali",
  "Telugu",
  "Marathi",
  "Tamil",
  "Gujarati",
  "Urdu",
  "Kannada",
  "Malayalam",
]

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export default function InfluencerPreferencesPage() {
  const [preferences, setPreferences] = useState<PreferencesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchPreferences()
  }, [])

  const fetchPreferences = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/influencer/preferences", {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        setPreferences(data)
      } else {
        toast.error("Failed to fetch preferences")
      }
    } catch (error) {
      console.error("Error fetching preferences:", error)
      toast.error("Failed to fetch preferences")
    } finally {
      setLoading(false)
    }
  }

  const savePreferences = async () => {
    if (!preferences) return

    try {
      setSaving(true)
      const response = await fetch("/api/influencer/preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preferences),
        credentials: "include",
      })

      if (response.ok) {
        toast.success("Preferences saved successfully")
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to save preferences")
      }
    } catch (error) {
      console.error("Error saving preferences:", error)
      toast.error("Failed to save preferences")
    } finally {
      setSaving(false)
    }
  }

  const updateCampaignPreference = (key: string, value: any) => {
    if (!preferences) return
    setPreferences({
      ...preferences,
      campaignPreferences: {
        ...preferences.campaignPreferences,
        [key]: value,
      },
    })
  }

  const updateNotificationSetting = (key: string, value: boolean) => {
    if (!preferences) return
    setPreferences({
      ...preferences,
      notificationSettings: {
        ...preferences.notificationSettings,
        [key]: value,
      },
    })
  }

  const updatePrivacySetting = (key: string, value: any) => {
    if (!preferences) return
    setPreferences({
      ...preferences,
      privacySettings: {
        ...preferences.privacySettings,
        [key]: value,
      },
    })
  }

  const updateWorkingPreference = (key: string, value: any) => {
    if (!preferences) return
    setPreferences({
      ...preferences,
      workingPreferences: {
        ...preferences.workingPreferences,
        [key]: value,
      },
    })
  }

  const toggleArrayItem = (array: string[], item: string) => {
    return array.includes(item) ? array.filter((i) => i !== item) : [...array, item]
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!preferences) {
    return (
      <div className="text-center py-12">
        <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Preferences Not Found</h3>
        <p className="text-gray-500">Unable to load preferences</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Preferences</h1>
          <p className="text-gray-600">Customize your campaign and notification preferences</p>
        </div>
        <Button onClick={savePreferences} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <Tabs defaultValue="campaigns" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="campaigns">Campaign Preferences</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="working">Working Preferences</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Budget Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Budget Preferences
                </CardTitle>
                <CardDescription>Set your preferred campaign budget range</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label>Minimum Budget (₹)</Label>
                  <Input
                    type="number"
                    value={preferences.campaignPreferences.minBudget}
                    onChange={(e) => updateCampaignPreference("minBudget", Number.parseInt(e.target.value) || 0)}
                    placeholder="5000"
                  />
                </div>
                <div>
                  <Label>Maximum Budget (₹)</Label>
                  <Input
                    type="number"
                    value={preferences.campaignPreferences.maxBudget}
                    onChange={(e) => updateCampaignPreference("maxBudget", Number.parseInt(e.target.value) || 0)}
                    placeholder="50000"
                  />
                </div>
                <div>
                  <Label>Max Campaigns per Month</Label>
                  <div className="mt-2">
                    <Slider
                      value={[preferences.campaignPreferences.maxCampaignsPerMonth]}
                      onValueChange={(value) => updateCampaignPreference("maxCampaignsPerMonth", value[0])}
                      max={20}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-gray-500 mt-1">
                      <span>1</span>
                      <span>{preferences.campaignPreferences.maxCampaignsPerMonth}</span>
                      <span>20</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Campaign Types */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Preferred Campaign Types
                </CardTitle>
                <CardDescription>Select the types of campaigns you're interested in</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {campaignTypes.map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={type}
                        checked={preferences.campaignPreferences.preferredCampaignTypes.includes(type)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            updateCampaignPreference(
                              "preferredCampaignTypes",
                              toggleArrayItem(preferences.campaignPreferences.preferredCampaignTypes, type),
                            )
                          }
                        }}
                      />
                      <Label htmlFor={type} className="text-sm">
                        {type}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Industries */}
            <Card>
              <CardHeader>
                <CardTitle>Preferred Industries</CardTitle>
                <CardDescription>Choose industries you want to work with</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {industries.map((industry) => (
                    <Badge
                      key={industry}
                      variant={
                        preferences.campaignPreferences.preferredIndustries.includes(industry) ? "default" : "outline"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        updateCampaignPreference(
                          "preferredIndustries",
                          toggleArrayItem(preferences.campaignPreferences.preferredIndustries, industry),
                        )
                      }
                    >
                      {industry}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Content Types */}
            <Card>
              <CardHeader>
                <CardTitle>Content Types</CardTitle>
                <CardDescription>Select content types you create</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {contentTypes.map((type) => (
                    <Badge
                      key={type}
                      variant={
                        preferences.campaignPreferences.preferredContentTypes.includes(type) ? "default" : "outline"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        updateCampaignPreference(
                          "preferredContentTypes",
                          toggleArrayItem(preferences.campaignPreferences.preferredContentTypes, type),
                        )
                      }
                    >
                      {type}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Working Days */}
          <Card>
            <CardHeader>
              <CardTitle>Working Days</CardTitle>
              <CardDescription>Select days you're available for campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-3">
                {weekDays.map((day) => (
                  <div key={day} className="flex flex-col items-center space-y-2">
                    <Checkbox
                      id={day}
                      checked={preferences.campaignPreferences.workingDays.includes(day)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          updateCampaignPreference(
                            "workingDays",
                            toggleArrayItem(preferences.campaignPreferences.workingDays, day),
                          )
                        }
                      }}
                    />
                    <Label htmlFor={day} className="text-sm">
                      {day.slice(0, 3)}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Notification Settings
              </CardTitle>
              <CardDescription>Choose how you want to be notified</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">General Notifications</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email-notifications">Email Notifications</Label>
                      <Switch
                        id="email-notifications"
                        checked={preferences.notificationSettings.emailNotifications}
                        onCheckedChange={(checked) => updateNotificationSetting("emailNotifications", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="push-notifications">Push Notifications</Label>
                      <Switch
                        id="push-notifications"
                        checked={preferences.notificationSettings.pushNotifications}
                        onCheckedChange={(checked) => updateNotificationSetting("pushNotifications", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="weekly-reports">Weekly Reports</Label>
                      <Switch
                        id="weekly-reports"
                        checked={preferences.notificationSettings.weeklyReports}
                        onCheckedChange={(checked) => updateNotificationSetting("weeklyReports", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="marketing-emails">Marketing Emails</Label>
                      <Switch
                        id="marketing-emails"
                        checked={preferences.notificationSettings.marketingEmails}
                        onCheckedChange={(checked) => updateNotificationSetting("marketingEmails", checked)}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Campaign & Business</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="campaign-invitations">Campaign Invitations</Label>
                      <Switch
                        id="campaign-invitations"
                        checked={preferences.notificationSettings.campaignInvitations}
                        onCheckedChange={(checked) => updateNotificationSetting("campaignInvitations", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="payment-updates">Payment Updates</Label>
                      <Switch
                        id="payment-updates"
                        checked={preferences.notificationSettings.paymentUpdates}
                        onCheckedChange={(checked) => updateNotificationSetting("paymentUpdates", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="message-notifications">Message Notifications</Label>
                      <Switch
                        id="message-notifications"
                        checked={preferences.notificationSettings.messageNotifications}
                        onCheckedChange={(checked) => updateNotificationSetting("messageNotifications", checked)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="h-5 w-5 mr-2" />
                Privacy Settings
              </CardTitle>
              <CardDescription>Control your profile visibility and data sharing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="profile-visibility">Profile Visibility</Label>
                <Select
                  value={preferences.privacySettings.profileVisibility}
                  onValueChange={(value) => updatePrivacySetting("profileVisibility", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public - Visible to everyone</SelectItem>
                    <SelectItem value="brands_only">Brands Only - Visible to verified brands</SelectItem>
                    <SelectItem value="private">Private - Only visible when invited</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="show-earnings">Show Earnings</Label>
                    <p className="text-sm text-gray-600">Display your earnings on your profile</p>
                  </div>
                  <Switch
                    id="show-earnings"
                    checked={preferences.privacySettings.showEarnings}
                    onCheckedChange={(checked) => updatePrivacySetting("showEarnings", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="show-campaigns">Show Completed Campaigns</Label>
                    <p className="text-sm text-gray-600">Display your campaign history</p>
                  </div>
                  <Switch
                    id="show-campaigns"
                    checked={preferences.privacySettings.showCompletedCampaigns}
                    onCheckedChange={(checked) => updatePrivacySetting("showCompletedCampaigns", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="allow-messages">Allow Direct Messages</Label>
                    <p className="text-sm text-gray-600">Let brands message you directly</p>
                  </div>
                  <Switch
                    id="allow-messages"
                    checked={preferences.privacySettings.allowDirectMessages}
                    onCheckedChange={(checked) => updatePrivacySetting("allowDirectMessages", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="show-contact">Show Contact Information</Label>
                    <p className="text-sm text-gray-600">Display your contact details to brands</p>
                  </div>
                  <Switch
                    id="show-contact"
                    checked={preferences.privacySettings.showContactInfo}
                    onCheckedChange={(checked) => updatePrivacySetting("showContactInfo", checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="working" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Working Hours & Availability</CardTitle>
                <CardDescription>Set your working schedule and availability</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select
                    value={preferences.workingPreferences.timezone}
                    onValueChange={(value) => updateWorkingPreference("timezone", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Kolkata">India Standard Time (IST)</SelectItem>
                      <SelectItem value="Asia/Dubai">Gulf Standard Time (GST)</SelectItem>
                      <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                      <SelectItem value="Europe/London">Greenwich Mean Time (GMT)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="availability">Availability Status</Label>
                  <Select
                    value={preferences.workingPreferences.availabilityStatus}
                    onValueChange={(value) => updateWorkingPreference("availabilityStatus", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available for new campaigns</SelectItem>
                      <SelectItem value="busy">Busy - Limited availability</SelectItem>
                      <SelectItem value="unavailable">Unavailable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="response-time">Expected Response Time</Label>
                  <Select
                    value={preferences.workingPreferences.responseTime}
                    onValueChange={(value) => updateWorkingPreference("responseTime", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="within_hour">Within 1 hour</SelectItem>
                      <SelectItem value="within_day">Within 24 hours</SelectItem>
                      <SelectItem value="within_2_days">Within 2 days</SelectItem>
                      <SelectItem value="within_week">Within a week</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="start-time">Working Hours Start</Label>
                    <Input
                      id="start-time"
                      type="time"
                      value={preferences.workingPreferences.workingHours.start}
                      onChange={(e) =>
                        updateWorkingPreference("workingHours", {
                          ...preferences.workingPreferences.workingHours,
                          start: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="end-time">Working Hours End</Label>
                    <Input
                      id="end-time"
                      type="time"
                      value={preferences.workingPreferences.workingHours.end}
                      onChange={(e) =>
                        updateWorkingPreference("workingHours", {
                          ...preferences.workingPreferences.workingHours,
                          end: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Languages</CardTitle>
                <CardDescription>Select languages you can work in</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {languages.map((language) => (
                    <Badge
                      key={language}
                      variant={
                        preferences.workingPreferences.preferredLanguages.includes(language) ? "default" : "outline"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        updateWorkingPreference(
                          "preferredLanguages",
                          toggleArrayItem(preferences.workingPreferences.preferredLanguages, language),
                        )
                      }
                    >
                      {language}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
