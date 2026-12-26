import express from "express";
import {
  updateProduct,
  updateOrderStatus,
  updateUserProfile,
} from "../controller/update.Controllers.js";

const updateRouter = express.Router();

updateRouter.put("/product/:id", updateProduct);
updateRouter.put("/order/:id", updateOrderStatus);
updateRouter.put("/user/:id", updateUserProfile);

export default updateRouter;