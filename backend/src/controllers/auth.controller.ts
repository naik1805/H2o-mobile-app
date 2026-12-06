import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../db/prisma";
import { env } from "../config/env";

// MVP: OTP request/verify are stubbed. Wire in an SMS provider (MSG91, Twilio, etc.)
// before launch. For now, verifyOtp accepts any 6-digit code so the app flow can be built end to end.

const requestOtpSchema = z.object({
  phone: z.string().min(10),
  role: z.enum(["client", "supplier"]),
});

export async function requestOtp(req: Request, res: Response) {
  const parsed = requestOtpSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  // TODO: integrate SMS provider here and store a real OTP with expiry.
  return res.json({ message: "OTP sent (stub — any 6-digit code will verify in dev)" });
}

const verifyOtpSchema = z.object({
  phone: z.string().min(10),
  otp: z.string().length(6),
  role: z.enum(["client", "supplier"]),
  name: z.string().optional(), // used on first signup
});

export async function verifyOtp(req: Request, res: Response) {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { phone, role, name } = parsed.data;

  try {
    let userId: string;

    if (role === "client") {
      const client = await prisma.client.upsert({
        where: { phone },
        update: {},
        create: { phone, name: name ?? "New Client" },
      });
      userId = client.id;
    } else {
      const supplier = await prisma.supplier.upsert({
        where: { phone },
        update: {},
        create: {
          phone,
          name: name ?? "New Supplier",
          truckPlateNumber: "PENDING",
          truckCapacityLiters: 0,
          verified: false,
        },
      });
      userId = supplier.id;
    }

    const token = jwt.sign({ id: userId, role }, env.jwtSecret, { expiresIn: "30d" });
    return res.json({ token });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("DB unreachable — issuing dev preview token so UI can be explored:", (err as Error).message);
      const devUserId = role === "client" ? `dev-client-${phone}` : `dev-supplier-${phone}`;
      const token = jwt.sign({ id: devUserId, role }, env.jwtSecret, { expiresIn: "30d" });
      return res.json({ token });
    }
    console.error("verifyOtp error:", err);
    return res.status(503).json({
      error: "Database is not connected yet. Set DATABASE_URL in backend/.env and run migrations.",
    });
  }
}
