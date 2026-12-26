import mongoose from 'mongoose'
import dotenv from 'dotenv'
dotenv.config()
const connectDB = async () => {
    try{
       await mongoose.connect(process.env.MONGODB_URL)
       console.log('mongodb connect')
    }
    catch(err){
        console.log("Error in connecting to mongodb",err)
        process.exit(1)
        
    }
}

export default connectDB