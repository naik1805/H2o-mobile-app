import { Router } from "express";
import { requestOtp, verifyOtp } from "../controllers/auth.controller";

export const authRouter = Router();

authRouter.post("/otp/request", requestOtp);
authRouter.post("/otp/verify", verifyOtp);
