import "dotenv/config";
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
  "http://localhost:5175",
  "http://localhost:5176",
  process.env.CLIENT_URL,
  process.env.ADMIN_URL,
]
  .filter(Boolean)
  .map((url) => url.trim().replace(/\/+$/, "")); // aakhri "/" hata deta hai

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());

connectDB();

app.get("/", (req, res) => res.send("API is running"));

app.use("/api/auth", authRouter);
app.use("/api/product", productRoute);
app.use("/api/order", orderRoute);
app.use("/api/update", updateRouter);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: "Server error" });
});

if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`Server is running on port ${port}`));
}

export default app;