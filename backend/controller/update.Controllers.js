import Product from "../model/product.Model.js";
import Order from "../model/order.Model.js";
import User from "../model/user.Model.js";

// 1. Update Product Details & Inventory
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, stock, category, image, description } = req.body;

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { name, price, stock, category, image, description },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully!",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Update Product Error:", error);
    res.status(500).json({ success: false, message: "Server error while updating product" });
  }
};

// 2. Update Order Status (Pending -> Shipped -> Delivered -> Cancelled)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully!",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update Order Status Error:", error);
    res.status(500).json({ success: false, message: "Server error while updating order status" });
  }
};

// 3. Update User / Admin Profile
export const updateUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, email },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully!",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update User Profile Error:", error);
    res.status(500).json({ success: false, message: "Server error while updating profile" });
  }
};