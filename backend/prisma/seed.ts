import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Dummy data for local testing/demo only — not for production.
// Creates one client (with a saved address) and one verified+available
// supplier positioned nearby, so the full request -> match -> track loop
// can be tested immediately without going through OTP signup or manual
// address creation. Safe to run multiple times (checks before creating).

const TEST_CLIENT_PHONE = "9999999001";
const TEST_SUPPLIER_PHONE = "9999999002";

// Bengaluru coordinates, matching the earlier test address used in the app.
const CLIENT_LAT = 12.9716;
const CLIENT_LNG = 77.5946;

// Supplier positioned ~1.5km away so it's within the default matching radius.
const SUPPLIER_LAT = 12.9815;
const SUPPLIER_LNG = 77.6045;

async function main() {
  const client = await prisma.client.upsert({
    where: { phone: TEST_CLIENT_PHONE },
    update: {},
    create: { name: "Test Client", phone: TEST_CLIENT_PHONE },
  });

  let address = await prisma.address.findFirst({
    where: { clientId: client.id, isDefault: true },
  });
  if (!address) {
    address = await prisma.address.create({
      data: {
        clientId: client.id,
        label: "Home (test)",
        line1: "Bengaluru (seed address)",
        latitude: CLIENT_LAT,
        longitude: CLIENT_LNG,
        isDefault: true,
      },
    });
  }

  const supplier = await prisma.supplier.upsert({
    where: { phone: TEST_SUPPLIER_PHONE },
    update: {
      verified: true,
      isAvailable: true,
      currentLatitude: SUPPLIER_LAT,
      currentLongitude: SUPPLIER_LNG,
    },
    create: {
      name: "Test Supplier",
      phone: TEST_SUPPLIER_PHONE,
      truckPlateNumber: "KA-01-TEST-01",
      truckCapacityLiters: 5000,
      verified: true,
      isAvailable: true,
      currentLatitude: SUPPLIER_LAT,
      currentLongitude: SUPPLIER_LNG,
    },
  });

  console.log("Seeded:");
  console.log("  Client:   ", client.phone, "-> id", client.id);
  console.log("  Address:  ", address.id, `(${address.latitude}, ${address.longitude})`);
  console.log("  Supplier: ", supplier.phone, "-> id", supplier.id, "(verified, available)");
  console.log("");
  console.log("Log in as the client with", TEST_CLIENT_PHONE, "+ any 6-digit code.");
  console.log("Log in as the supplier with", TEST_SUPPLIER_PHONE, "+ any 6-digit code.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
