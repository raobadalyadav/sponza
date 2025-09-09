import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { Chat } from "@/lib/models/chat"
import { Message } from "@/lib/models/message"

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

    // Get all chats where influencer is a participant
    const chats = await Chat.find({
      participants: decoded.userId,
    })
      .populate("participants", "name email profilePicture role")
      .populate("lastMessage")
      .sort({ updatedAt: -1 })

    // Get unread count for each chat
    const chatsWithUnreadCount = await Promise.all(
      chats.map(async (chat) => {
        const unreadCount = await Message.countDocuments({
          chatId: chat._id,
          sender: { $ne: decoded.userId },
          readBy: { $not: { $elemMatch: { user: decoded.userId } } },
        })

        return {
          ...chat.toObject(),
          unreadCount,
        }
      }),
    )

    return NextResponse.json({
      chats: chatsWithUnreadCount,
    })
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
