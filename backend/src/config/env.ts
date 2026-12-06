import dotenv from "dotenv";
dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY ?? "",
  matchingRadiusKm: Number(process.env.MATCHING_RADIUS_KM ?? 8),
  driverAcceptTimeoutSeconds: Number(process.env.DRIVER_ACCEPT_TIMEOUT_SECONDS ?? 30),
};
