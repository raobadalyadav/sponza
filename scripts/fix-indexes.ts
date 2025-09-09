import { connectDB } from "@/lib/db"
import { Transaction } from "@/lib/models/transaction"
import { Wallet } from "@/lib/models/wallet"
import { Subscription } from "@/lib/models/subscription"
import { Notification } from "@/lib/models/notification"

async function fixDatabaseIndexes() {
  try {
    await connectDB()
    console.log("Connected to database")

    // Create indexes for Transaction model
    await Transaction.collection.createIndex({ userId: 1, createdAt: -1 })
    await Transaction.collection.createIndex({ userId: 1, type: 1, status: 1 })
    await Transaction.collection.createIndex({ "razorpayDetails.orderId": 1 })
    await Transaction.collection.createIndex({ "razorpayDetails.payoutId": 1 })
    console.log("Transaction indexes created")

    // Create indexes for Wallet model
    await Wallet.collection.createIndex({ userId: 1 }, { unique: true })
    console.log("Wallet indexes created")

    // Create indexes for Subscription model
    await Subscription.collection.createIndex({ userId: 1, status: 1 })
    await Subscription.collection.createIndex({ userId: 1, createdAt: -1 })
    await Subscription.collection.createIndex({ endDate: 1, status: 1 })
    await Subscription.collection.createIndex({ razorpaySubscriptionId: 1 })
    console.log("Subscription indexes created")

    // Create indexes for Notification model
    await Notification.collection.createIndex({ userId: 1, createdAt: -1 })
    await Notification.collection.createIndex({ userId: 1, readStatus: 1 })
    console.log("Notification indexes created")

    console.log("All database indexes fixed successfully!")
  } catch (error) {
    console.error("Error fixing database indexes:", error)
  }
}

// Run the script
fixDatabaseIndexes()
