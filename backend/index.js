import express from "express";
import dotenv from "dotenv";
import dns from "node:dns";
import connectDB from "./config/db.js";
import authRouter from './routes/auth.Routes.js'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import productRoute from './routes/product.Routes.js'
import orderRoute from './routes/order.Route.js'
import updateRouter from './routes/update.Routes.js'
dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();
const port = process.env.PORT || 8000;

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin : [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    process.env.CLIENT_URL,
    process.env.ADMIN_URL
].filter(Boolean),
    credentials : true
}))

connectDB()

app.use("/api/auth",authRouter)
app.use("/api/product",productRoute)
app.use("/api/order",orderRoute)
app.use("/api/update",updateRouter)

if (!process.env.VERCEL) {
    app.listen(port,()=>{console.log(`Server is running on port ${port}`)})
}

export default app;