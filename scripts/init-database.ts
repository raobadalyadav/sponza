import { connectDB } from "../lib/db"
import { User } from "../lib/models/user"
import { Wallet } from "../lib/models/wallet"
import { Transaction } from "../lib/models/transaction"
import { Subscription } from "../lib/models/subscription"
import { Campaign } from "../lib/models/campaign"
import { hashPassword } from "@/lib/auth"

async function initializeDatabase() {
  try {
    console.log("Connecting to database...")
    await connectDB()

    console.log("Creating indexes...")

    // Create indexes for User model
    await User.collection.createIndex({ email: 1 }, { unique: true })
    await User.collection.createIndex({ role: 1 })
    await User.collection.createIndex({ isEmailVerified: 1 })

    // Create indexes for Wallet model
    await Wallet.collection.createIndex({ userId: 1 }, { unique: true })
    await Wallet.collection.createIndex({ "bankAccounts.accountNumber": 1 }, { sparse: true })

    // Create indexes for Transaction model
    await Transaction.collection.createIndex({ userId: 1, type: 1 })
    await Transaction.collection.createIndex({ userId: 1, status: 1 })
    await Transaction.collection.createIndex({ userId: 1, createdAt: -1 })
    await Transaction.collection.createIndex({ "razorpayDetails.payoutId": 1 }, { sparse: true })
    await Transaction.collection.createIndex({ "razorpayDetails.orderId": 1 }, { sparse: true })

    // Create indexes for Subscription model
    await Subscription.collection.createIndex({ userId: 1 })
    await Subscription.collection.createIndex({ status: 1 })
    await Subscription.collection.createIndex({ razorpaySubscriptionId: 1 }, { sparse: true })

    // Create indexes for Campaign model (if exists)
    try {
      await Campaign.collection.createIndex({ brandId: 1 })
      await Campaign.collection.createIndex({ status: 1 })
      await Campaign.collection.createIndex({ createdAt: -1 })
    } catch (error) {
      console.log("Campaign model not found, skipping indexes")
    }

    console.log("Database initialization completed successfully!")

    // Create sample data for testing
    console.log("Creating sample data...")

    // Check if admin user exists
    const adminExists = await User.findOne({ email: "admin@sponza.com" })
    if (!adminExists) {
      const adminUser = new User({
        name: "Admin User",
        email: "admin@sponza.com",
          password:await hashPassword("12345678"), // password
        role: "admin",
        isEmailVerified: true,
      })
      await adminUser.save()
      console.log("Admin user created")
    }

    // Check if test influencer exists
    const influencerExists = await User.findOne({ email: "influencer@test.com" })
    if (!influencerExists) {
      const influencerUser = new User({
        name: "Test Influencer",
        email: "influencer@test.com",
        password: await hashPassword("12345678"), // password
        role: "influencer",
        isEmailVerified: true,
      })
      await influencerUser.save()

      // Create wallet for influencer
      const wallet = new Wallet({
        userId: influencerUser._id,
        balance: 5000, // ₹5000 for testing
        pendingBalance: 1500,
        totalEarned: 15000,
        transactions: [],
        bankAccounts: [
          {
            accountNumber: "1234567890",
            ifsc: "HDFC0000123",
            accountName: "Test Influencer",
            isDefault: true,
            isVerified: true,
          },
        ],
      })
      await wallet.save()

      // Create sample transactions
      const transactions = [
        {
          userId: influencerUser._id,
          type: "campaign_earning",
          amount: 2500,
          status: "completed",
          description: "Campaign completion bonus - Brand XYZ",
          razorpayDetails: {},
        },
        {
          userId: influencerUser._id,
          type: "withdrawal",
          amount: -1000,
          status: "completed",
          description: "Bank withdrawal - HDFC Bank",
          razorpayDetails: {
            bankDetails: {
              accountNumber: "1234567890",
              ifscCode: "HDFC0000123",
              accountHolderName: "Test Influencer",
            },
          },
        },
      ]

      for (const txnData of transactions) {
        const transaction = new Transaction(txnData)
        await transaction.save()
        wallet.transactions.push(transaction._id as any)
      }

      await wallet.save()
      console.log("Test influencer and wallet created")
    }

    // Check if test brand exists
    const brandExists = await User.findOne({ email: "brand@test.com" })
    if (!brandExists) {
      const brandUser = new User({
        name: "Test Brand",
        email: "brand@test.com",
        password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
        role: "brand",
        isEmailVerified: true,
      })
      await brandUser.save()

      // Create wallet for brand
      const brandWallet = new Wallet({
        userId: brandUser._id,
        balance: 25000, // ₹25000 for testing
        pendingBalance: 0,
        totalEarned: 0,
        transactions: [],
        bankAccounts: [],
      })
      await brandWallet.save()

      console.log("Test brand and wallet created")
    }

    console.log("Sample data creation completed!")
    process.exit(0)
  } catch (error) {
    console.error("Database initialization failed:", error)
    process.exit(1)
  }
}

// Run the initialization
initializeDatabase()
