import express from "express";
import {
  placeOrder,
  listOrders,
  updateOrderStatus,
} from "../controller/order.Controllers.js";

const orderRoute = express.Router();

const requireCustomerLogin = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ message: "Please login before placing an order" });
  }

  import("jsonwebtoken")
    .then(({ default: jwt }) => {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (payload.email) {
        return res.status(403).json({ message: "Customer login required" });
      }
      req.userId = payload.id;
      next();
    })
    .catch(() => res.status(401).json({ message: "Please login again" }));
};

orderRoute.post("/place", requireCustomerLogin, placeOrder);
orderRoute.get("/list", listOrders);
orderRoute.patch("/status/:id", updateOrderStatus);

export default orderRoute;