import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRouter from "./routes/auth.Routes.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import productRoute from "./routes/product.Routes.js";
import orderRoute from "./routes/order.Route.js";
import updateRouter from "./routes/update.Routes.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(cors({
  origin: [
    "http://localhost:5173",
    process.env.CLIENT_URL,
    process.env.FRONTEND_URL,
    process.env.ADMIN_URL
  ].filter(Boolean),
  credentials: true
}));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend is running successfully"
  });
});

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection error:", error);
    res.status(503).json({
      success: false,
      message: "Database connection unavailable",
    });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/product", productRoute);
app.use("/api/order", orderRoute);
app.use("/api/update", updateRouter);

export default app;