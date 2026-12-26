import uploadCloudinary from "../config/cloudinary.js";
import Product from "../model/product.Model.js";

// ADD PRODUCT
export const addProduct = async (req, res) => {
  try {
    const { name, description, price, category, subCategory, bestSeller, size } = req.body;

    if (!name || !description || !price || !category || !subCategory || !size) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const files = req.files || {};
    if (!files.image1?.[0] || !files.image2?.[0] || !files.image3?.[0] || !files.image4?.[0]) {
      return res.status(400).json({ message: "All 4 product images are required" });
    }

    let parsedSize;
    try {
      parsedSize = JSON.parse(size);
    } catch {
      return res.status(400).json({ message: "Invalid size format" });
    }

    const image1 = await uploadCloudinary(files.image1[0].path);
    const image2 = await uploadCloudinary(files.image2[0].path);
    const image3 = await uploadCloudinary(files.image3[0].path);
    const image4 = await uploadCloudinary(files.image4[0].path);

    const productData = {
      name,
      description,
      price: Number(price),
      category,
      subCategory,
      bestSeller: bestSeller === "true",
      size: parsedSize,
      date: Date.now(),
      image1,
      image2,
      image3,
      image4,
    };

    const product = await Product.create(productData);
    return res.status(201).json(product);
  } catch (err) {
    console.log("ADD PRODUCT ERROR:", err);
    return res.status(500).json({ message: "add product error", error: err.message });
  }
};

// LIST PRODUCTS
export const listProduct = async (req, res) => {
  try {
    const product = await Product.find({});
    return res.status(200).json(product);
  } catch (err) {
    console.log("LIST PRODUCT ERROR:", err);
    return res.status(500).json({ message: "product list error", error: err.message });
  }
};

// REMOVE PRODUCT
export const removeProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ message: "Product removed successfully", product });
  } catch (err) {
    console.log("REMOVE PRODUCT ERROR:", err);
    return res.status(500).json({ message: "remove product error", error: err.message });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, subCategory, bestSeller } = req.body;

    if (!name?.trim() || !description?.trim() || !category?.trim() || !subCategory?.trim()) {
      return res.status(400).json({ message: "Name, description, category and sub-category are required" });
    }

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: "Valid price is required" });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        description: description.trim(),
        price: numericPrice,
        category: category.trim(),
        subCategory: subCategory.trim(),
        bestSeller: Boolean(bestSeller),
      },
      { new: true, runValidators: true },
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ success: true, message: "Product updated successfully", product });
  } catch (err) {
    console.log("UPDATE PRODUCT ERROR:", err);
    return res.status(500).json({ message: "update product error", error: err.message });
  }
};