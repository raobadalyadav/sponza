"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { Sparkles, Plus, Trash2, Calendar, DollarSign, Users, Target, Eye } from "lucide-react"
import { toast } from "sonner"

interface Deliverable {
  type: string
  count: number
  budget: number
  description: string
}

interface CampaignData {
  title: string
  description: string
  category: string
  startDate: string
  endDate: string
  budget: number
  deliverables: Deliverable[]
  requirements: {
    minFollowers: number
    categories: string[]
    location: string
    ageRange: string
    gender: string
  }
  guidelines: string
  hashtags: string[]
}

export default function CreateCampaignPage() {
  const [campaignData, setCampaignData] = useState<CampaignData>({
    title: "",
    description: "",
    category: "",
    startDate: "",
    endDate: "",
    budget: 0,
    deliverables: [{ type: "Instagram Post", count: 1, budget: 5000, description: "" }],
    requirements: {
      minFollowers: 10000,
      categories: [],
      location: "",
      ageRange: "",
      gender: "",
    },
    guidelines: "",
    hashtags: [],
  })

  const [loading, setLoading] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const [newHashtag, setNewHashtag] = useState("")
  const router = useRouter()

  const addDeliverable = () => {
    setCampaignData({
      ...campaignData,
      deliverables: [...campaignData.deliverables, { type: "Instagram Post", count: 1, budget: 5000, description: "" }],
    })
  }

  const removeDeliverable = (index: number) => {
    setCampaignData({
      ...campaignData,
      deliverables: campaignData.deliverables.filter((_, i) => i !== index),
    })
  }

  const updateDeliverable = (index: number, field: keyof Deliverable, value: any) => {
    const updatedDeliverables = campaignData.deliverables.map((deliverable, i) =>
      i === index ? { ...deliverable, [field]: value } : deliverable,
    )
    setCampaignData({
      ...campaignData,
      deliverables: updatedDeliverables,
    })
  }

  const addHashtag = () => {
    if (newHashtag && !campaignData.hashtags.includes(newHashtag)) {
      setCampaignData({
        ...campaignData,
        hashtags: [...campaignData.hashtags, newHashtag],
      })
      setNewHashtag("")
    }
  }

  const removeHashtag = (hashtag: string) => {
    setCampaignData({
      ...campaignData,
      hashtags: campaignData.hashtags.filter((h) => h !== hashtag),
    })
  }

  const calculateTotalBudget = () => {
    return campaignData.deliverables.reduce((total, deliverable) => total + deliverable.budget * deliverable.count, 0)
  }

  const saveDraft = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/brand/campaigns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...campaignData,
          status: "draft",
          budget: calculateTotalBudget(),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success("Campaign saved as draft successfully")
        router.push(`/dashboard/brand/campaigns/${data.campaign._id}`)
      } else {
        const error = await response.json()
        toast.error("Failed to save campaign: " + (error.message || "Unknown error"))
      }
    } catch (error) {
      console.error("Failed to save campaign:", error)
      toast.error("Failed to save campaign: " + (error instanceof Error ? error.message : "Unknown error"))
    } finally {
      setLoading(false)
    }
  }

  const createCampaign = async () => {
    if (!campaignData.title || !campaignData.description || !campaignData.category) {
      toast.error("Please fill in all required fields")
      return
    }

    try {
      setLoading(true)
      const response = await fetch("/api/brand/campaigns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...campaignData,
          status: "active",
          budget: calculateTotalBudget(),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success("Campaign created successfully")
        router.push(`/dashboard/brand/campaigns/${data.campaign._id}`)
      } else {
        const error = await response.json()
        toast.error("Failed to create campaign: " + (error.message || "Unknown error"))
      }
    } catch (error) {
      console.error("Failed to create campaign:", error)
      toast.error("Failed to create campaign: " + (error instanceof Error ? error.message : "Unknown error"))
    } finally {
      setLoading(false)
    }
  }

  if (previewMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold">Campaign Preview</h1>
              <Button onClick={() => setPreviewMode(false)} variant="outline">
                Back to Edit
              </Button>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{campaignData.title}</CardTitle>
                    <CardDescription className="mt-2">{campaignData.description}</CardDescription>
                  </div>
                  <Badge className="bg-purple-100 text-purple-700">{campaignData.category}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="h-5 w-5 text-green-600" />
                      <h4 className="font-medium">Total Budget</h4>
                    </div>
                    <div className="text-2xl font-bold">₹{calculateTotalBudget().toLocaleString()}</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-5 w-5 text-blue-600" />
                      <h4 className="font-medium">Duration</h4>
                    </div>
                    <div className="text-sm">
                      {campaignData.startDate} to {campaignData.endDate}
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-5 w-5 text-purple-600" />
                      <h4 className="font-medium">Min Followers</h4>
                    </div>
                    <div className="text-2xl font-bold">{campaignData.requirements.minFollowers.toLocaleString()}</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Deliverables</h4>
                  <div className="space-y-3">
                    {campaignData.deliverables.map((deliverable, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="font-medium">{deliverable.type}</h5>
                            <p className="text-sm text-gray-600">{deliverable.description}</p>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">₹{deliverable.budget.toLocaleString()}</div>
                            <div className="text-sm text-gray-600">{deliverable.count} piece(s)</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {campaignData.hashtags.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Required Hashtags</h4>
                    <div className="flex flex-wrap gap-2">
                      {campaignData.hashtags.map((hashtag, index) => (
                        <Badge key={index} variant="outline">
                          #{hashtag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {campaignData.guidelines && (
                  <div>
                    <h4 className="font-medium mb-2">Campaign Guidelines</h4>
                    <p className="text-gray-600">{campaignData.guidelines}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4 mt-8">
              <Button onClick={saveDraft} variant="outline" disabled={loading}>
                Save as Draft
              </Button>
              <Button onClick={createCampaign} disabled={loading}>
                {loading ? "Creating..." : "Create Campaign"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Create New Campaign</h1>
            <p className="text-gray-600">Set up your influencer marketing campaign</p>
          </div>

          <div className="space-y-8">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Enter your campaign details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Campaign Title *</Label>
                    <Input
                      id="title"
                      value={campaignData.title}
                      onChange={(e) =>
                        setCampaignData({
                          ...campaignData,
                          title: e.target.value,
                        })
                      }
                      placeholder="Summer Collection Launch"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Campaign Description *</Label>
                    <Textarea
                      id="description"
                      value={campaignData.description}
                      onChange={(e) =>
                        setCampaignData({
                          ...campaignData,
                          description: e.target.value,
                        })
                      }
                      placeholder="Describe your campaign goals and requirements..."
                      className="min-h-[100px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={campaignData.category}
                        onValueChange={(value) =>
                          setCampaignData({
                            ...campaignData,
                            category: value,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fashion">Fashion</SelectItem>
                          <SelectItem value="beauty">Beauty</SelectItem>
                          <SelectItem value="lifestyle">Lifestyle</SelectItem>
                          <SelectItem value="tech">Technology</SelectItem>
                          <SelectItem value="food">Food & Beverage</SelectItem>
                          <SelectItem value="fitness">Fitness & Health</SelectItem>
                          <SelectItem value="travel">Travel</SelectItem>
                          <SelectItem value="gaming">Gaming</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="startDate">Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={campaignData.startDate}
                        onChange={(e) =>
                          setCampaignData({
                            ...campaignData,
                            startDate: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="endDate">End Date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={campaignData.endDate}
                        onChange={(e) =>
                          setCampaignData({
                            ...campaignData,
                            endDate: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Deliverables */}
            <Card>
              <CardHeader>
                <CardTitle>Deliverables</CardTitle>
                <CardDescription>Specify content requirements and budget</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {campaignData.deliverables.map((deliverable, index) => (
                    <div key={index} className="p-4 border rounded-lg space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Deliverable {index + 1}</h4>
                        {campaignData.deliverables.length > 1 && (
                          <Button variant="ghost" size="sm" onClick={() => removeDeliverable(index)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Content Type</Label>
                          <Select
                            value={deliverable.type}
                            onValueChange={(value) => updateDeliverable(index, "type", value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Instagram Post">Instagram Post</SelectItem>
                              <SelectItem value="Instagram Reel">Instagram Reel</SelectItem>
                              <SelectItem value="Instagram Story">Instagram Story</SelectItem>
                              <SelectItem value="YouTube Video">YouTube Video</SelectItem>
                              <SelectItem value="YouTube Short">YouTube Short</SelectItem>
                              <SelectItem value="TikTok Video">TikTok Video</SelectItem>
                              <SelectItem value="Twitter Post">Twitter Post</SelectItem>
                              <SelectItem value="LinkedIn Post">LinkedIn Post</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label>Count</Label>
                          <Input
                            type="number"
                            min="1"
                            value={deliverable.count}
                            onChange={(e) => updateDeliverable(index, "count", Number.parseInt(e.target.value) || 1)}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Budget per piece (₹)</Label>
                          <Input
                            type="number"
                            min="0"
                            value={deliverable.budget}
                            onChange={(e) => updateDeliverable(index, "budget", Number.parseInt(e.target.value) || 0)}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          value={deliverable.description}
                          onChange={(e) => updateDeliverable(index, "description", e.target.value)}
                          placeholder="Specific requirements for this deliverable..."
                          className="min-h-[80px]"
                        />
                      </div>
                    </div>
                  ))}

                  <Button onClick={addDeliverable} variant="outline" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Deliverable
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Requirements */}
            <Card>
              <CardHeader>
                <CardTitle>Influencer Requirements</CardTitle>
                <CardDescription>Set criteria for influencer selection</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="minFollowers">Minimum Followers</Label>
                      <Input
                        id="minFollowers"
                        type="number"
                        value={campaignData.requirements.minFollowers}
                        onChange={(e) =>
                          setCampaignData({
                            ...campaignData,
                            requirements: {
                              ...campaignData.requirements,
                              minFollowers: Number.parseInt(e.target.value) || 0,
                            },
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={campaignData.requirements.location}
                        onChange={(e) =>
                          setCampaignData({
                            ...campaignData,
                            requirements: {
                              ...campaignData.requirements,
                              location: e.target.value,
                            },
                          })
                        }
                        placeholder="City, State, Country"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ageRange">Age Range</Label>
                      <Select
                        value={campaignData.requirements.ageRange}
                        onValueChange={(value) =>
                          setCampaignData({
                            ...campaignData,
                            requirements: {
                              ...campaignData.requirements,
                              ageRange: value,
                            },
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select age range" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="18-24">18-24</SelectItem>
                          <SelectItem value="25-34">25-34</SelectItem>
                          <SelectItem value="35-44">35-44</SelectItem>
                          <SelectItem value="45+">45+</SelectItem>
                          <SelectItem value="any">Any Age</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gender">Gender</Label>
                      <Select
                        value={campaignData.requirements.gender}
                        onValueChange={(value) =>
                          setCampaignData({
                            ...campaignData,
                            requirements: {
                              ...campaignData.requirements,
                              gender: value,
                            },
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="any">Any Gender</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Content Categories</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {["Fashion", "Beauty", "Lifestyle", "Tech", "Food", "Fitness", "Travel", "Gaming"].map(
                        (category) => (
                          <Badge
                            key={category}
                            variant={campaignData.requirements.categories.includes(category) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => {
                              const updatedCategories = campaignData.requirements.categories.includes(category)
                                ? campaignData.requirements.categories.filter((c) => c !== category)
                                : [...campaignData.requirements.categories, category]
                              setCampaignData({
                                ...campaignData,
                                requirements: {
                                  ...campaignData.requirements,
                                  categories: updatedCategories,
                                },
                              })
                            }}
                          >
                            {category}
                          </Badge>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Guidelines & Hashtags */}
            <Card>
              <CardHeader>
                <CardTitle>Campaign Guidelines</CardTitle>
                <CardDescription>Provide detailed instructions and requirements</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="guidelines">Campaign Guidelines</Label>
                  <Textarea
                    id="guidelines"
                    value={campaignData.guidelines}
                    onChange={(e) =>
                      setCampaignData({
                        ...campaignData,
                        guidelines: e.target.value,
                      })
                    }
                    placeholder="Provide detailed guidelines for content creation, brand voice, dos and don'ts..."
                    className="min-h-[120px]"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Required Hashtags</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newHashtag}
                      onChange={(e) => setNewHashtag(e.target.value)}
                      placeholder="Enter hashtag (without #)"
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          addHashtag()
                        }
                      }}
                    />
                    <Button onClick={addHashtag} variant="outline">
                      Add
                    </Button>
                  </div>
                  {campaignData.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {campaignData.hashtags.map((hashtag, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="cursor-pointer"
                          onClick={() => removeHashtag(hashtag)}
                        >
                          #{hashtag} ×
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* AI Brief Suggestions */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                  <CardTitle>AI Brief Suggestions</CardTitle>
                </div>
                <CardDescription>AI-powered recommendations for your campaign</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Suggested Content Strategy</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Focus on video content for higher engagement</li>
                      <li>• Include behind-the-scenes content</li>
                      <li>• Use trending hashtags in your niche</li>
                      <li>• Encourage user-generated content</li>
                    </ul>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Recommended Influencer Criteria</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• 50K+ followers for better reach</li>
                      <li>• 4%+ engagement rate</li>
                      <li>• {campaignData.category} and lifestyle focus</li>
                      <li>• Previous brand collaboration experience</li>
                    </ul>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Best Posting Times</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Instagram: 6-8 PM</li>
                      <li>• TikTok: 8-10 PM</li>
                      <li>• YouTube: 4-6 PM</li>
                      <li>• LinkedIn: 9-11 AM</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Campaign Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Campaign Summary</CardTitle>
                <CardDescription>Review your campaign details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-blue-600" />
                      <span>Total Deliverables</span>
                    </div>
                    <span className="font-medium">
                      {campaignData.deliverables.reduce((total, d) => total + d.count, 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-600" />
                      <span>Total Budget</span>
                    </div>
                    <span className="font-medium">₹{calculateTotalBudget().toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-purple-600" />
                      <span>Min Followers Required</span>
                    </div>
                    <span className="font-medium">{campaignData.requirements.minFollowers.toLocaleString()}+</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-orange-600" />
                      <span>Campaign Duration</span>
                    </div>
                    <span className="font-medium">
                      {campaignData.startDate && campaignData.endDate
                        ? `${Math.ceil((new Date(campaignData.endDate).getTime() - new Date(campaignData.startDate).getTime()) / (1000 * 60 * 60 * 24))} days`
                        : "Not set"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4">
              <Button onClick={() => setPreviewMode(true)} variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
              <Button onClick={saveDraft} variant="outline" disabled={loading}>
                Save as Draft
              </Button>
              <Button onClick={createCampaign} disabled={loading}>
                {loading ? "Creating..." : "Create Campaign"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
