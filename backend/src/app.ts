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

app.use("/auth", authRouter);
app.use("/orders", orderRouter);
app.use("/suppliers", supplierRouter);
app.use("/clients", clientRouter);
