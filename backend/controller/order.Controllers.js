import mongoose from "mongoose";
import Order from "../model/order.Model.js";
import Product from "../model/product.Model.js";
import User from "../model/user.Model.js";

const DELIVERY_FEE = 40; // frontend ke ShopContext wali deliveryFee se same rakho

// PLACE ORDER
export const placeOrder = async (req, res) => {
  try {
    const { customer, items } = req.body;

    // Customer validation
    if (!customer?.name?.trim() || !customer?.phone?.trim() || !customer?.address?.trim()) {
      return res.status(400).json({ message: "Name, phone aur address zaroori hain" });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart khali hai" });
    }

    // Items validation
    for (const i of items) {
      if (!mongoose.isValidObjectId(i.id)) {
        return res.status(400).json({ message: "Invalid product id" });
      }
      const q = Number(i.qty);
      if (!Number.isInteger(q) || q < 1 || q > 100) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
    }

    // Products DB se (price yahin se aayegi)
    const ids = [...new Set(items.map((i) => i.id))];
    const products = await Product.find({ _id: { $in: ids } });
    const map = new Map(products.map((p) => [p._id.toString(), p]));

    const orderItems = [];
    for (const i of items) {
      const p = map.get(String(i.id));
      if (!p) {
        return res.status(404).json({ message: "Cart ka koi product ab available nahi hai" });
      }

      // Size check (agar product ke sizes hain)
      if (Array.isArray(p.size) && p.size.length > 0 && !p.size.includes(i.size)) {
        return res.status(400).json({ message: `${p.name} ke liye valid size select karein` });
      }

      orderItems.push({
        product: p._id,
        name: p.name,
        image: p.image1,
        size: i.size || "",
        qty: Number(i.qty),
        price: p.price,
      });
    }

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const amount = subtotal + DELIVERY_FEE;

    const placedBy = await User.findById(req.userId).select("name email");

    const order = await Order.create({
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        email: placedBy?.email || "",
        userId: placedBy?._id,
      },
      items: orderItems,
      subtotal,
      deliveryFee: DELIVERY_FEE,
      amount,
    });

    return res.status(201).json({ success: true, message: "Order placed", order });
  } catch (err) {
    console.log("PLACE ORDER ERROR:", err);
    return res.status(500).json({ message: "place order error", error: err.message });
  }
};

// LIST ALL ORDERS (admin)
export const listOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (err) {
    console.log("LIST ORDERS ERROR:", err);
    return res.status(500).json({ message: "list orders error", error: err.message });
  }
};

// UPDATE ORDER STATUS (admin)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);
  } catch (err) {
    console.log("UPDATE ORDER ERROR:", err);
    return res.status(500).json({ message: "update order error", error: err.message });
  }
};