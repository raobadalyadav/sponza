import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Application } from "@/lib/models/application"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "influencer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get accepted applications with campaign deadlines
    const applications = await Application.find({
      influencerId: decoded.userId,
      status: { $in: ["accepted", "in_progress"] },
    }).populate({
      path: "campaignId",
      populate: {
        path: "brandId",
        select: "name",
      },
    })

    // Generate calendar events from campaigns
    const events = []

    for (const application of applications) {
      if (application.campaignId) {
        const campaign = application.campaignId

        // Campaign deadline event
        events.push({
          _id: `deadline_${campaign._id}`,
          title: `Campaign Deadline: ${campaign.title}`,
          description: `Final submission deadline for ${campaign.title}`,
          type: "campaign_deadline",
          startDate: campaign.timeline?.endDate || new Date(),
          campaign: {
            _id: campaign._id,
            title: campaign.title,
            brand: {
              name: campaign.brandId?.name || "Unknown Brand",
            },
          },
          isAllDay: true,
          status: new Date() > new Date(campaign.timeline?.endDate || new Date()) ? "completed" : "upcoming",
        })

        // Content submission events (mock - in real app, these would be from deliverables)
        if (campaign.deliverables) {
          campaign.deliverables.forEach((deliverable: any, index: number) => {
            const submissionDate = new Date(campaign.timeline?.endDate || new Date())
            submissionDate.setDate(submissionDate.getDate() - (campaign.deliverables.length - index) * 2)

            events.push({
              _id: `submission_${campaign._id}_${index}`,
              title: `Submit ${deliverable.type}`,
              description: `Submit ${deliverable.quantity}x ${deliverable.type} for ${campaign.title}`,
              type: "content_submission",
              startDate: submissionDate,
              campaign: {
                _id: campaign._id,
                title: campaign.title,
                brand: {
                  name: campaign.brandId?.name || "Unknown Brand",
                },
              },
              isAllDay: false,
              status: new Date() > submissionDate ? "completed" : "upcoming",
            })
          })
        }
      }
    }

    // Add some mock events for demonstration
    const mockEvents = [
      {
        _id: "meeting_1",
        title: "Brand Strategy Call",
        description: "Discuss upcoming campaign strategy with XYZ Brand",
        type: "meeting",
        startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        location: "Zoom",
        isAllDay: false,
        status: "upcoming",
      },
      {
        _id: "event_1",
        title: "Influencer Meetup",
        description: "Monthly influencer networking event",
        type: "event",
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        location: "Mumbai",
        isAllDay: true,
        status: "upcoming",
      },
    ]

    events.push(...mockEvents)

    // Sort events by date
    events.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())

    return NextResponse.json({ events })
  } catch (error) {
    console.error("Error fetching calendar:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
