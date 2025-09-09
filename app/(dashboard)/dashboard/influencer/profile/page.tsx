"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  User,
  Camera,
  Instagram,
  Youtube,
  Twitter,
  Globe,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Star,
  Upload,
  LinkIcon,
  Target,
} from "lucide-react"
import { toast } from "sonner"

interface SocialMedia {
  platform: string
  username: string
  followers: number
  engagementRate: number
  verified: boolean
  url: string
}

interface Portfolio {
  _id: string
  title: string
  description: string
  imageUrl: string
  campaignType: string
  metrics: {
    views: number
    likes: number
    comments: number
    shares: number
  }
}

interface ProfileData {
  _id: string
  name: string
  email: string
  bio: string
  location: string
  categories: string[]
  profilePicture?: string
  socialMedia: SocialMedia[]
  portfolio: Portfolio[]
  pricing: {
    instagramPost: number
    instagramReel: number
    youtubeVideo: number
    tiktokVideo: number
    instagramStory: number
  }
  verificationStatus: string
  rating: number
  completedCampaigns: number
}

export default function InfluencerProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newSocialMedia, setNewSocialMedia] = useState({
    platform: "",
    username: "",
    url: "",
  })
  const [newPortfolio, setNewPortfolio] = useState({
    title: "",
    description: "",
    campaignType: "",
    imageUrl: "",
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/influencer/profile")
      if (response.ok) {
        const data = await response.json()
        setProfile(data.profile)
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error)
      toast.error("Failed to fetch profile data")
    } finally {
      setLoading(false)
    }
  }

  const saveProfile = async () => {
    if (!profile) return

    try {
      setSaving(true)
      const response = await fetch("/api/influencer/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      })

      if (response.ok) {
        toast.success("Profile updated successfully")
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to update profile")
      }
    } catch (error) {
      console.error("Failed to save profile:", error)
      toast.error("Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const addSocialMedia = async () => {
    if (!newSocialMedia.platform || !newSocialMedia.username || !newSocialMedia.url) {
      toast.error("Please fill all social media fields")
      return
    }

    try {
      const response = await fetch("/api/influencer/profile/social-media", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newSocialMedia),
      })

      if (response.ok) {
        const data = await response.json()
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                socialMedia: [...prev.socialMedia, data.socialMedia],
              }
            : null,
        )
        setNewSocialMedia({ platform: "", username: "", url: "" })
        toast.success("Social media account added successfully")
      }
    } catch (error) {
      console.error("Failed to add social media:", error)
      toast.error("Failed to add social media account")
    } 
  }

  const verifySocialMedia = async (platform: string) => {
    try {
      const response = await fetch("/api/influencer/profile/verify-social", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ platform }),
      })

      if (response.ok) {
        fetchProfile() // Refresh to get updated verification status
        toast.success("Social media verification initiated")
      }
    } catch (error) {
      console.error("Failed to verify social media:", error)
      toast.error("Failed to verify social media account")
    }
  }

  const addPortfolioItem = async () => {
    if (!newPortfolio.title || !newPortfolio.description || !newPortfolio.campaignType) {
      toast.error("Please fill all portfolio fields")
      return
    }

    try {
      const response = await fetch("/api/influencer/profile/portfolio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newPortfolio),
      })

      if (response.ok) {
        const data = await response.json()
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                portfolio: [...prev.portfolio, data.portfolioItem],
              }
            : null,
        )
        setNewPortfolio({ title: "", description: "", campaignType: "", imageUrl: "" })
        toast.success("Portfolio item added successfully")
      }
    } catch (error) {
      console.error("Failed to add portfolio item:", error)
      toast.error("Failed to add portfolio item")
    }
  }

  const removePortfolioItem = async (itemId: string) => {
    try {
      const response = await fetch(`/api/influencer/profile/portfolio/${itemId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                portfolio: prev.portfolio.filter((item) => item._id !== itemId),
              }
            : null,
        )
        toast.success("Portfolio item removed successfully")
      }
    } catch (error) {
      console.error("Failed to remove portfolio item:", error)
      toast.error("Failed to remove portfolio item")
    }
  }

const formatNumber = (num: number | undefined | null): string => {
  if (num == null) return "0"; // Default to "0" for undefined or null
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
};

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "instagram":
        return <Instagram className="h-4 w-4" />
      case "youtube":
        return <Youtube className="h-4 w-4" />
      case "twitter":
        return <Twitter className="h-4 w-4" />
      default:
        return <Globe className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Profile not found</h3>
        <p className="text-gray-500">Unable to load profile data</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">My Profile</h1>
              <p className="text-gray-600">Manage your influencer profile and showcase your work</p>
            </div>
            <Button onClick={saveProfile} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>

          <Tabs defaultValue="basic" className="space-y-8">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="social">Social Media</TabsTrigger>
              <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="verification">Verification</TabsTrigger>
            </TabsList>

            {/* Basic Information */}
            <TabsContent value="basic">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>Update your personal details and bio</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
                        {profile.profilePicture ? (
                          <img
                            src={profile.profilePicture || "/placeholder.svg"}
                            alt="Profile"
                            className="w-24 h-24 rounded-full object-cover"
                          />
                        ) : (
                          <User className="h-12 w-12 text-gray-400" />
                        )}
                      </div>
                      <Button size="sm" className="absolute -bottom-2 -right-2">
                        <Camera className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium mb-2">Profile Picture</h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Upload a professional photo that represents your brand
                      </p>
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Photo
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={profile.name}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            name: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" value={profile.email} disabled />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={profile.bio}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          bio: e.target.value,
                        })
                      }
                      placeholder="Tell brands about yourself and your content style..."
                      className="min-h-[100px]"
                    />
                  </div>

                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={profile.location}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          location: e.target.value,
                        })
                      }
                      placeholder="City, Country"
                    />
                  </div>

                  <div>
                    <Label>Content Categories</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {["Fashion", "Beauty", "Lifestyle", "Tech", "Food", "Fitness", "Travel", "Gaming"].map(
                        (category) => (
                          <Badge
                            key={category}
                            variant={profile.categories.includes(category) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => {
                              const updatedCategories = profile.categories.includes(category)
                                ? profile.categories.filter((c) => c !== category)
                                : [...profile.categories, category]
                              setProfile({
                                ...profile,
                                categories: updatedCategories,
                              })
                            }}
                          >
                            {category}
                          </Badge>
                        ),
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Social Media */}
            <TabsContent value="social">
              <Card>
                <CardHeader>
                  <CardTitle>Social Media Accounts</CardTitle>
                  <CardDescription>Connect and verify your social media accounts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Existing Social Media */}
                  <div className="space-y-4">
                    {profile.socialMedia.map((social, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          {getPlatformIcon(social.platform)}
                          <div>
                            <h4 className="font-medium">{social.platform}</h4>
                            <p className="text-sm text-gray-600">@{social.username}</p>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>{formatNumber(social.followers)} followers</span>
                            <span>{social.engagementRate}% engagement</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {social.verified ? (
                            <Badge className="bg-green-100 text-green-700">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => verifySocialMedia(social.platform)}>
                              Verify
                            </Button>
                          )}
                          <Button variant="ghost" size="sm">
                            <LinkIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add New Social Media */}
                  <div className="border-t pt-6">
                    <h4 className="font-medium mb-4">Add Social Media Account</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Select
                        value={newSocialMedia.platform}
                        onValueChange={(value) =>
                          setNewSocialMedia({
                            ...newSocialMedia,
                            platform: value,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Platform" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Instagram">Instagram</SelectItem>
                          <SelectItem value="YouTube">YouTube</SelectItem>
                          <SelectItem value="TikTok">TikTok</SelectItem>
                          <SelectItem value="Twitter">Twitter</SelectItem>
                          <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Username"
                        value={newSocialMedia.username}
                        onChange={(e) =>
                          setNewSocialMedia({
                            ...newSocialMedia,
                            username: e.target.value,
                          })
                        }
                      />
                      <Input
                        placeholder="Profile URL"
                        value={newSocialMedia.url}
                        onChange={(e) =>
                          setNewSocialMedia({
                            ...newSocialMedia,
                            url: e.target.value,
                          })
                        }
                      />
                    </div>
                    <Button onClick={addSocialMedia} className="mt-4">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Portfolio */}
            <TabsContent value="portfolio">
              <Card>
                <CardHeader>
                  <CardTitle>Portfolio</CardTitle>
                  <CardDescription>Showcase your best work and campaign results</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Existing Portfolio Items */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {profile.portfolio.map((item) => (
                      <div key={item._id} className="border rounded-lg overflow-hidden">
                        <div className="aspect-video bg-gray-200 flex items-center justify-center">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl || "/placeholder.svg"}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Camera className="h-12 w-12 text-gray-400" />
                          )}
                        </div>
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium">{item.title}</h4>
                            <Button variant="ghost" size="sm" onClick={() => removePortfolioItem(item._id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                          <Badge variant="outline" className="mb-3">
                            {item.campaignType}
                          </Badge>
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                            <span>Views: {formatNumber(item.metrics?.views)}</span>
                            <span>Likes: {formatNumber(item.metrics?.likes)}</span>
                            <span>Comments: {formatNumber(item.metrics?.comments)}</span>
                            <span>Shares: {formatNumber(item.metrics?.shares)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add New Portfolio Item */}
                  <div className="border-t pt-6">
                    <h4 className="font-medium mb-4">Add Portfolio Item</h4>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          placeholder="Project Title"
                          value={newPortfolio.title}
                          onChange={(e) =>
                            setNewPortfolio({
                              ...newPortfolio,
                              title: e.target.value,
                            })
                          }
                        />
                        <Select
                          value={newPortfolio.campaignType}
                          onValueChange={(value) =>
                            setNewPortfolio({
                              ...newPortfolio,
                              campaignType: value,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Campaign Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Brand Partnership">Brand Partnership</SelectItem>
                            <SelectItem value="Product Review">Product Review</SelectItem>
                            <SelectItem value="Sponsored Content">Sponsored Content</SelectItem>
                            <SelectItem value="Event Coverage">Event Coverage</SelectItem>
                            <SelectItem value="Unboxing">Unboxing</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Textarea
                        placeholder="Project Description"
                        value={newPortfolio.description}
                        onChange={(e) =>
                          setNewPortfolio({
                            ...newPortfolio,
                            description: e.target.value,
                          })
                        }
                      />
                      <Input
                        placeholder="Image URL"
                        value={newPortfolio.imageUrl}
                        onChange={(e) =>
                          setNewPortfolio({
                            ...newPortfolio,
                            imageUrl: e.target.value,
                          })
                        }
                      />
                    </div>
                    <Button onClick={addPortfolioItem} className="mt-4">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Portfolio Item
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Pricing */}
            <TabsContent value="pricing">
              <Card>
                <CardHeader>
                  <CardTitle>Content Pricing</CardTitle>
                  <CardDescription>Set your rates for different types of content</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="instagramPost">Instagram Post (₹)</Label>
                      <Input
                        id="instagramPost"
                        type="number"
                        value={profile.pricing.instagramPost}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            pricing: {
                              ...profile.pricing,
                              instagramPost: Number.parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="instagramReel">Instagram Reel (₹)</Label>
                      <Input
                        id="instagramReel"
                        type="number"
                        value={profile.pricing.instagramReel}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            pricing: {
                              ...profile.pricing,
                              instagramReel: Number.parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="youtubeVideo">YouTube Video (₹)</Label>
                      <Input
                        id="youtubeVideo"
                        type="number"
                        value={profile.pricing.youtubeVideo}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            pricing: {
                              ...profile.pricing,
                              youtubeVideo: Number.parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="tiktokVideo">TikTok Video (₹)</Label>
                      <Input
                        id="tiktokVideo"
                        type="number"
                        value={profile.pricing.tiktokVideo}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            pricing: {
                              ...profile.pricing,
                              tiktokVideo: Number.parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="instagramStory">Instagram Story (₹)</Label>
                      <Input
                        id="instagramStory"
                        type="number"
                        value={profile.pricing.instagramStory}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            pricing: {
                              ...profile.pricing,
                              instagramStory: Number.parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Verification */}
            <TabsContent value="verification">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Verification</CardTitle>
                  <CardDescription>Verify your profile to gain trust and access premium features</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">Profile Status</h4>
                      <p className="text-sm text-gray-600">Current verification level</p>
                    </div>
                    <Badge
                      className={
                        profile.verificationStatus === "verified"
                          ? "bg-green-100 text-green-700"
                          : profile.verificationStatus === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-700"
                      }
                    >
                      {profile.verificationStatus === "verified" && <CheckCircle className="h-3 w-3 mr-1" />}
                      {profile.verificationStatus === "pending" && <AlertCircle className="h-3 w-3 mr-1" />}
                      {profile.verificationStatus.charAt(0).toUpperCase() + profile.verificationStatus.slice(1)}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="h-5 w-5 text-yellow-500" />
                        <h4 className="font-medium">Rating</h4>
                      </div>
                      <div className="text-2xl font-bold">{profile.rating.toFixed(1)}</div>
                      <p className="text-sm text-gray-600">Based on {profile.completedCampaigns} campaigns</p>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="h-5 w-5 text-purple-500" />
                        <h4 className="font-medium">Completed Campaigns</h4>
                      </div>
                      <div className="text-2xl font-bold">{profile.completedCampaigns}</div>
                      <p className="text-sm text-gray-600">Successful collaborations</p>
                    </div>
                  </div>

                  {profile.verificationStatus !== "verified" && (
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium mb-2">Complete Your Verification</h4>
                      <ul className="text-sm text-gray-600 space-y-1 mb-4">
                        <li>• Verify at least one social media account</li>
                        <li>• Complete your profile information</li>
                        <li>• Add portfolio items</li>
                        <li>• Set your content pricing</li>
                      </ul>
                      <Button>Request Verification</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
