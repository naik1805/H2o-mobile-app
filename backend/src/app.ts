import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes";
import { orderRouter } from "./routes/order.routes";
import { supplierRouter } from "./routes/supplier.routes";
import { clientRouter } from "./routes/client.routes";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));

if (process.env.NODE_ENV !== "production") {
  app.get("/", (_req, res) => {
    res.type("html").send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>H2O — Unified Dev Workspace</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column; }
    header { padding: 12px 24px; background: #1e293b; border-bottom: 1px solid #334155; display: flex; align-items: center; justify-content: space-between; }
    header h1 { font-size: 16px; font-weight: 700; color: #38bdf8; }
    header .meta { font-size: 13px; color: #94a3b8; }
    main { flex: 1; display: flex; gap: 24px; padding: 20px; justify-content: center; align-items: center; flex-wrap: wrap; }
    .phone { width: 390px; height: 760px; background: #000; border-radius: 32px; padding: 10px; border: 2px solid #334155; display: flex; flex-direction: column; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
    .phone-label { text-align: center; font-size: 12px; font-weight: 600; color: #94a3b8; padding: 4px 0 8px; letter-spacing: 0.5px; text-transform: uppercase; }
    .phone iframe { flex: 1; width: 100%; border: none; border-radius: 22px; background: #fff; }
  </style>
</head>
<body>
  <header>
    <h1>H2O — Dev Workspace (Port 4000)</h1>
    <div class="meta">Backend API: /health &bull; Client + Supplier live below</div>
  </header>
  <main>
    <div class="phone">
      <div class="phone-label">Client App</div>
      <iframe src="http://localhost:8081" title="H2O Client App"></iframe>
    </div>
    <div class="phone">
      <div class="phone-label">Supplier App</div>
      <iframe src="http://localhost:8082" title="H2O Supplier App"></iframe>
    </div>
  </main>
</body>
</html>`);
  });
}

app.use("/auth", authRouter);
app.use("/orders", orderRouter);
app.use("/suppliers", supplierRouter);
app.use("/clients", clientRouter);
