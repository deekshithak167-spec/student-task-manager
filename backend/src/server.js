import 'dotenv/config'
import app from './app.js'
import connectDB from './config/db.js'

const port = Number(process.env.PORT) || 5000

const startServer = async () => {
  try {
    await connectDB()
    app.listen(port, () => {
      console.log(`Student Task Manager API listening on port ${port}`)
    })
  } catch (error) {
    console.error(`Failed to start Student Task Manager API: ${error.message}`)
    process.exitCode = 1
  }
}

startServer()
