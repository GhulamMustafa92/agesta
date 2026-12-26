import mongoose from 'mongoose'
import dotenv from 'dotenv'
dotenv.config()

let connectionPromise

const connectDB = async () => {
    if (!process.env.MONGODB_URL) {
        throw new Error("MONGODB_URL is not configured")
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose.connection
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(process.env.MONGODB_URL)
            .then((connection) => {
                console.log('mongodb connect')
                return connection
            })
            .catch((error) => {
                connectionPromise = undefined
                throw error
            })
    }

    return connectionPromise
}

export default connectDB