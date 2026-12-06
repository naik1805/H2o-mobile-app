import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma";

const updateAvailabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export async function updateAvailability(req: Request, res: Response) {
  if (!req.user || req.user.role !== "supplier") {
    return res.status(403).json({ error: "Only suppliers can update availability" });
  }
  const parsed = updateAvailabilitySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const supplier = await prisma.supplier.update({
    where: { id: req.user.id },
    data: { isAvailable: parsed.data.isAvailable },
  });
  return res.json(supplier);
}

const updateLocationSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
});

// Called periodically (every 5-10s) by the supplier app while an order is active.
// This also updates via WebSocket in src/websocket/socket.ts — this REST endpoint
// is a fallback / used for the initial location on app open.
export async function updateLocation(req: Request, res: Response) {
  if (!req.user || req.user.role !== "supplier") {
    return res.status(403).json({ error: "Only suppliers can update location" });
  }
  const parsed = updateLocationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const supplier = await prisma.supplier.update({
    where: { id: req.user.id },
    data: {
      currentLatitude: parsed.data.latitude,
      currentLongitude: parsed.data.longitude,
    },
  });
  return res.json(supplier);
}
