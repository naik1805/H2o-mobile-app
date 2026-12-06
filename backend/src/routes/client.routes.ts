import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { createAddress } from "../controllers/client.controller";

export const clientRouter = Router();

clientRouter.use(requireAuth);
clientRouter.post("/me/addresses", createAddress);
