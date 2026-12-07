import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { requireAuth } from "../auth.js";
import { HttpError } from "../errors.js";

const uploadDir = path.resolve("uploads");
mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];
    if (!allowed.includes(file.mimetype)) {
      cb(new HttpError(400, "Only image files are allowed"));
      return;
    }
    cb(null, true);
  },
});

export const uploadsRouter = Router();
uploadsRouter.use(requireAuth);

uploadsRouter.post("/", upload.single("file"), (req, res, next) => {
  if (!req.file) {
    next(new HttpError(400, "file is required"));
    return;
  }
  const base = process.env.PUBLIC_BASE_URL;
  if (!base) {
    next(new HttpError(500, "PUBLIC_BASE_URL is not set"));
    return;
  }
  res.status(201).json({ url: `${base.replace(/\/$/, "")}/uploads/${req.file.filename}` });
});
