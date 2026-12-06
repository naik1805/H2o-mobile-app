import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma";

// TEMPORARY scaffolding: lets the client app persist a real Address so order
// creation can be tested. Replace with the map-pin / saved-address picker
// flow before launch (H2O_INTENT.md Section 5 — Request water: map pin or saved address).
const createAddressSchema = z.object({
  label: z.string().min(1),
  line1: z.string().min(1),
  latitude: z.number(),
  longitude: z.number(),
});

export async function createAddress(req: Request, res: Response) {
  if (!req.user || req.user.role !== "client") {
    return res.status(403).json({ error: "Only clients can create addresses" });
  }

  const parsed = createAddressSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const address = await prisma.address.create({
    data: {
      clientId: req.user.id,
      label: parsed.data.label,
      line1: parsed.data.line1,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      isDefault: true,
    },
  });

  return res.status(201).json(address);
}
