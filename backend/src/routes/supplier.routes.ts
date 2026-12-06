import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { updateAvailability, updateLocation } from "../controllers/supplier.controller";

export const supplierRouter = Router();

supplierRouter.use(requireAuth);
supplierRouter.patch("/availability", updateAvailability);
supplierRouter.patch("/location", updateLocation);
