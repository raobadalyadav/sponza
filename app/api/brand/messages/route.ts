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
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all chats for the brand
    const chats = await Chat.find({
      participants: decoded.userId,
    })
      .populate("participants", "name email profilePicture role")
      .populate("lastMessage")
      .sort({ updatedAt: -1 })

    // Get unread message counts
    const chatsWithUnread = await Promise.all(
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

    return NextResponse.json({ chats: chatsWithUnread })
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "brand") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { recipientId, message } = await request.json()

    if (!recipientId || !message) {
      return NextResponse.json({ error: "Recipient and message are required" }, { status: 400 })
    }

    // Find or create chat
    let chat = await Chat.findOne({
      participants: { $all: [decoded.userId, recipientId] },
    })

    if (!chat) {
      chat = new Chat({
        participants: [decoded.userId, recipientId],
        type: "direct",
      })
      await chat.save()
    }

    // Create message
    const newMessage = new Message({
      chatId: chat._id,
      sender: decoded.userId,
      content: message,
      type: "text",
    })

    await newMessage.save()

    // Update chat
    chat.lastMessage = newMessage._id
    chat.updatedAt = new Date()
    await chat.save()

    await newMessage.populate("sender", "name email profilePicture")

    return NextResponse.json({ message: newMessage, chatId: chat._id })
  } catch (error) {
    console.error("Error sending message:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
