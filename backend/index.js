import "dotenv/config"; // sab se pehle, taake baqi imports ko env mil jaye
import express from "express";
import dns from "node:dns";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./config/db.js";
import authRouter from "./routes/auth.Routes.js";
import productRoute from "./routes/product.Routes.js";
import orderRoute from "./routes/order.Route.js";
import updateRouter from "./routes/update.Routes.js";

// Custom DNS sirf local machine par
if (!process.env.VERCEL) {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const app = express();
const port = process.env.PORT || 8000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  process.env.ADMIN_URL,
]
  .filter(Boolean)
  .map((url) => url.trim().replace(/\/+$/, ""));

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend is running successfully",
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

// Local par server chalane ke liye
if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`Server is running on port ${port}`));
}

export default app;