import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI! || "mongodb+srv://officialsponza:officialsponza@sponza.4x2civr.mongodb.net/?retryWrites=true&w=majority&appName=sponza"
if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable')
}

// Cache connection across hot-reloads in development
let cached = global.mongoose
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null }
}

export async function connectDB() {
  if (cached.conn) {
    console.log('Reusing existing MongoDB connection')
    return cached.conn
  }
  if (!cached.promise) {
    console.log('Creating new MongoDB connection')
    // Optional: disable bufferCommands so Mongoose errors early if not connected
    const opts = { bufferCommands: false }
    cached.promise = mongoose.connect(MONGODB_URI, opts).then(m => m.connection)
  }
  try {
    cached.conn = await cached.promise
    console.log('MongoDB connected:', cached.conn.host)
  } catch (err) {
    cached.promise = null
    console.error('MongoDB connection error:', err)
    throw err
  }
  return cached.conn
}
