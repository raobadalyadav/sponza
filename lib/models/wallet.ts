import { Schema, model, models } from "mongoose"

export interface IWallet {
  userId: string
  balance: number
  currency: string
}

const walletSchema = new Schema<IWallet>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  balance: {
    type: Number,
    default: 0,
  },
  currency: {
    type: String,
    default: "INR",
  },
})

export const Wallet = models.Wallet || model<IWallet>("Wallet", walletSchema)
