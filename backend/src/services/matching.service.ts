import { prisma } from "../db/prisma";
import { env } from "../config/env";

export interface MatchCandidate {
  id: string;
  name: string;
  phone: string;
  distanceKm: number;
}

/**
 * Matching engine v1 (per H2O_INTENT.md Section 7 / 5.4 of the build doc):
 * - Find available, verified suppliers with enough truck capacity
 * - Within env.matchingRadiusKm of the client's requested address
 * - Ranked by distance, nearest first
 *
 * Uses PostGIS via raw SQL for the distance calculation. Requires:
 *   CREATE EXTENSION IF NOT EXISTS postgis;
 * and (optionally, for scale) a GiST index on supplier lat/lng cast to geography.
 *
 * This is intentionally simple — no ML ranking, no historical-performance weighting.
 * Do not add that until there's real usage data to justify it.
 */
function calculateHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function findNearestSuppliers(params: {
  latitude: number;
  longitude: number;
  minCapacityLiters: number;
  limit?: number;
}): Promise<MatchCandidate[]> {
  const { latitude, longitude, minCapacityLiters, limit = 5 } = params;

  try {
    const candidates = await prisma.$queryRaw<MatchCandidate[]>`
      SELECT
        id,
        name,
        phone,
        ST_Distance(
          ST_MakePoint("currentLongitude", "currentLatitude")::geography,
          ST_MakePoint(${longitude}, ${latitude})::geography
        ) / 1000 AS "distanceKm"
      FROM "Supplier"
      WHERE "isAvailable" = true
        AND "verified" = true
        AND "truckCapacityLiters" >= ${minCapacityLiters}
        AND "currentLatitude" IS NOT NULL
        AND "currentLongitude" IS NOT NULL
        AND ST_DWithin(
          ST_MakePoint("currentLongitude", "currentLatitude")::geography,
          ST_MakePoint(${longitude}, ${latitude})::geography,
          ${env.matchingRadiusKm * 1000}
        )
      ORDER BY "distanceKm" ASC
      LIMIT ${limit};
    `;

    return candidates;
  } catch (err) {
    // Fallback if PostGIS extension is not installed in local database
    const suppliers = await prisma.supplier.findMany({
      where: {
        isAvailable: true,
        verified: true,
        truckCapacityLiters: { gte: minCapacityLiters },
        currentLatitude: { not: null },
        currentLongitude: { not: null },
      },
    });

    return suppliers
      .map((s) => ({
        id: s.id,
        name: s.name,
        phone: s.phone,
        distanceKm: calculateHaversineDistanceKm(latitude, longitude, s.currentLatitude!, s.currentLongitude!),
      }))
      .filter((s) => s.distanceKm <= env.matchingRadiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit);
  }
}

/**
 * Attempts to match an order to the nearest supplier, offering it to each
 * candidate in turn. In the MVP, "offering" is represented by the order's
 * status and a client-side/socket countdown — the supplier app shows an
 * accept/reject screen with env.driverAcceptTimeoutSeconds to respond.
 *
 * The actual accept/reject transition is handled in order.controller.ts;
 * this function only returns the ranked candidate list to offer to.
 */
export async function matchOrder(orderId: string) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { address: true },
  });

  const candidates = await findNearestSuppliers({
    latitude: order.address.latitude,
    longitude: order.address.longitude,
    minCapacityLiters: order.tankSizeLiters,
  });

  return candidates;
}
