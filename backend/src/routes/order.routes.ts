import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { createOrder, getOrder, updateOrderStatus } from "../controllers/order.controller";

export const orderRouter = Router();

orderRouter.use(requireAuth);
orderRouter.post("/", createOrder);
orderRouter.get("/:id", getOrder);
orderRouter.patch("/:id/status", updateOrderStatus);
