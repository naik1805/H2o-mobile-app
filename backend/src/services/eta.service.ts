import { env } from "../config/env";

/**
 * ETA calculation stub — wire this up to the Google Maps Distance Matrix API
 * using env.googleMapsApiKey. Kept as a separate service so the matching
 * engine and order controller don't need to know about the provider.
 *
 * For MVP you can start with straight-line distance / an assumed average
 * speed if you want to launch before the Maps integration is wired in —
 * just make sure to swap this out before relying on it in production.
 */
export async function estimateEtaMinutes(params: {
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
}): Promise<number> {
  if (!env.googleMapsApiKey) {
    // Fallback: rough straight-line estimate at an assumed 25 km/h average city speed.
    const { originLat, originLng, destLat, destLng } = params;
    const distanceKm = haversineKm(originLat, originLng, destLat, destLng);
    const assumedSpeedKmh = 25;
    return Math.max(5, Math.round((distanceKm / assumedSpeedKmh) * 60));
  }

  // TODO: call Google Maps Distance Matrix API with env.googleMapsApiKey
  // and return duration_in_traffic in minutes.
  throw new Error("Google Maps ETA integration not yet implemented — see TODO above.");
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
