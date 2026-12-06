import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../db/prisma";

let io: Server | null = null;

export function getIo(): Server {
  if (!io) throw new Error("Socket.IO not initialized — call initSocket(server) first");
  return io;
}

/**
 * Real-time layer per H2O_INTENT.md Section 7 / 5.5 of the build doc:
 * - Supplier app streams GPS coordinates while an order is active
 * - Backend relays position to the client tracking screen
 * - Status transitions are pushed to the client instantly
 *
 * Room convention: `order:<orderId>` — both the client and the matched
 * supplier join this room for the lifetime of the order.
 */
export function initSocket(server: HttpServer) {
  io = new Server(server, { cors: { origin: "*" } });

  io.use((socket, next) => {
    try {
      let token = socket.handshake.auth?.token as string | undefined;
      if (!token) return next(new Error("Missing auth token"));
      if (token.startsWith("Bearer ")) {
        token = token.slice(7).trim();
      }
      const payload = jwt.verify(token, env.jwtSecret) as { id: string; role: string };
      (socket as any).user = payload;
      next();
    } catch (err) {
      console.error("Socket auth error:", err);
      next(new Error("Invalid auth token"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const user = (socket as any).user as { id: string; role: string } | undefined;
    if (user && user.role === "supplier") {
      socket.join(`supplier:${user.id}`);
    }

    socket.on("order:join", (orderId: string) => {
      socket.join(`order:${orderId}`);
    });

    socket.on("supplier:location", async (data: { orderId: string; latitude: number; longitude: number }) => {
      const user = (socket as any).user as { id: string; role: string };
      if (user.role !== "supplier") return;

      await prisma.supplier.update({
        where: { id: user.id },
        data: { currentLatitude: data.latitude, currentLongitude: data.longitude },
      });

      io?.to(`order:${data.orderId}`).emit("order:location", {
        orderId: data.orderId,
        latitude: data.latitude,
        longitude: data.longitude,
      });
    });

    socket.on("disconnect", () => {
      // No-op for MVP. Add presence/offline handling here if needed later.
    });
  });

  return io;
}
