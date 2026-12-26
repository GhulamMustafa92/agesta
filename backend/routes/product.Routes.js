import express from "express";
import { addProduct, listProduct, removeProduct, updateProduct } from "../controller/product.Controllers.js";
import upload from "../middleware/multer.js";

const productRoute = express.Router();

productRoute.post(
  "/addproduct",
  upload.fields([
    { name: "image1", maxCount: 1 },
    { name: "image2", maxCount: 1 },
    { name: "image3", maxCount: 1 },
    { name: "image4", maxCount: 1 },
  ]),
  addProduct,
);
productRoute.get("/list", listProduct);
productRoute.delete("/remove/:id", removeProduct);
productRoute.put("/update/:id", updateProduct);

export default productRoute;