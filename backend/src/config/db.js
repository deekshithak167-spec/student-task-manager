
import mongoose from 'mongoose'
import dns from 'dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])
const connectDB = async () => {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Check backend/.env')
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    })

    console.log('MongoDB connected successfully')
  } catch (error) {
    console.error('MongoDB error:', error.message)
    throw error
  }
}

export default connectDB
