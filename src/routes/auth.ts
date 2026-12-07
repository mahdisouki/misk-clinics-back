import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { signToken, requireAuth } from "../auth.js";
import { HttpError } from "../errors.js";
import { parseBody } from "../validate.js";

export const authRouter = Router();

authRouter.post("/login", async (req, res, next) => {
  try {
    const body = parseBody(
      z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }),
      req.body,
    );
    const admin = await prisma.admin.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!admin) {
      throw new HttpError(401, "Invalid email or password");
    }
    const ok = await bcrypt.compare(body.password, admin.passwordHash);
    if (!ok) {
      throw new HttpError(401, "Invalid email or password");
    }
    res.json({
      token: signToken(admin),
      admin: { id: admin.id, email: admin.email, name: admin.name },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const admin = await prisma.admin.findUnique({ where: { id: req.admin!.id } });
    if (!admin) {
      throw new HttpError(401, "Invalid session");
    }
    res.json({ id: admin.id, email: admin.email, name: admin.name });
  } catch (err) {
    next(err);
  }
});
