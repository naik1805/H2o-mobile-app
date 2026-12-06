import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma";
import { matchOrder } from "../services/matching.service";
import { estimateEtaMinutes } from "../services/eta.service";
import { getIo } from "../websocket/socket";

// Flat-rate pricing for MVP (per H2O_INTENT.md — no dynamic pricing yet).
// Adjust or move to config once you have real per-liter costs.
const FLAT_RATE_PER_LITER = 0.5;

const createOrderSchema = z.object({
  addressId: z.string(),
  tankSizeLiters: z.number().int().positive(),
  scheduledFor: z.string().datetime().optional(),
});

export async function createOrder(req: Request, res: Response) {
  if (!req.user || req.user.role !== "client") {
    return res.status(403).json({ error: "Only clients can create orders" });
  }

  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { addressId, tankSizeLiters, scheduledFor } = parsed.data;

  const order = await prisma.order.create({
    data: {
      clientId: req.user.id,
      addressId,
      tankSizeLiters,
      priceFlatRate: tankSizeLiters * FLAT_RATE_PER_LITER,
      scheduledFor: scheduledFor ? new Date(scheduledFor) : null,
      statusLogs: { create: { status: "REQUESTED" } },
    },
  });

  // Kick off matching immediately for "now" orders.
  // Scheduled orders should instead be picked up by a scheduler job closer to the time —
  // not implemented here; add a cron/queue worker before relying on scheduled orders.
  if (!scheduledFor) {
    const candidates = await matchOrder(order.id);
    getIo().to(`order:${order.id}`).emit("order:candidates", { orderId: order.id, candidates });
    for (const candidate of candidates) {
      getIo().to(`supplier:${candidate.id}`).emit("supplier:new_request", {
        orderId: order.id,
        tankSizeLiters: order.tankSizeLiters,
        distanceKm: candidate.distanceKm,
      });
    }
    getIo().emit("supplier:new_request", {
      orderId: order.id,
      tankSizeLiters: order.tankSizeLiters,
      candidates,
    });
  }

  return res.status(201).json(order);
}

export async function getOrder(req: Request, res: Response) {
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: { statusLogs: true, address: true, supplier: true },
  });
  if (!order) return res.status(404).json({ error: "Order not found" });
  return res.json(order);
}

const updateStatusSchema = z.object({
  status: z.enum(["MATCHED", "EN_ROUTE", "ARRIVED", "DELIVERED", "CANCELLED"]),
});

export async function updateOrderStatus(req: Request, res: Response) {
  if (!req.user || req.user.role !== "supplier") {
    return res.status(403).json({ error: "Only suppliers can update order status" });
  }

  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { status } = parsed.data;

  const order = await prisma.order.update({
    where: { id: req.params.id },
    data: {
      status,
      supplierId: status === "MATCHED" ? req.user.id : undefined,
      matchedAt: status === "MATCHED" ? new Date() : undefined,
      deliveredAt: status === "DELIVERED" ? new Date() : undefined,
      statusLogs: { create: { status } },
    },
    include: { address: true, supplier: true },
  });

  // Recompute ETA on meaningful transitions and push live update to the client.
  if (status === "MATCHED" || status === "EN_ROUTE") {
    if (order.supplier?.currentLatitude && order.supplier?.currentLongitude) {
      const etaMinutes = await estimateEtaMinutes({
        originLat: order.supplier.currentLatitude,
        originLng: order.supplier.currentLongitude,
        destLat: order.address.latitude,
        destLng: order.address.longitude,
      }).catch(() => null);
      if (etaMinutes !== null) {
        await prisma.order.update({ where: { id: order.id }, data: { etaMinutes } });
      }
    }
  }

  getIo().to(`order:${order.id}`).emit("order:status", { orderId: order.id, status });
  return res.json(order);
}
