import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import { authRouter } from "./routes/auth.js";
import { publicRouter } from "./routes/public.js";
import { adminRouter } from "./routes/admin.js";
import { uploadsRouter } from "./routes/uploads.js";
import { HttpError } from "./errors.js";

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "0.0.0.0";
const siteOrigin = process.env.SITE_ORIGIN;
const boOrigin = process.env.BO_ORIGIN;
if (!siteOrigin || !boOrigin) {
  throw new Error("SITE_ORIGIN and BO_ORIGIN must be set");
}
const origins = [siteOrigin, boOrigin];

const app = express();
app.use(
  cors({
    origin: origins,
  }),
);
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/auth", authRouter);
app.use("/public", publicRouter);
app.use("/admin/uploads", uploadsRouter);
app.use("/admin", adminRouter);

app.use((_req, _res, next) => {
  next(new HttpError(404, "Not found"));
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  const message = err instanceof Error ? err.message : "Internal server error";
  console.error(err);
  res.status(500).json({ error: message });
});

app.listen(port, host, () => {
  console.log(`Misk Clinics API on http://${host}:${port}`);
});
