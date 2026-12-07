import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { HttpError } from "./errors.js";

function jwtSecret(): string {
  const value = process.env.JWT_SECRET;
  if (!value) {
    throw new Error("JWT_SECRET is not set");
  }
  return value;
}

type TokenPayload = {
  sub: string;
  email: string;
  name: string;
};

export function signToken(admin: { id: string; email: string; name: string }) {
  return jwt.sign({ sub: admin.id, email: admin.email, name: admin.name }, jwtSecret(), {
    expiresIn: "7d",
  });
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(new HttpError(401, "Authentication required"));
    return;
  }
  try {
    const payload = jwt.verify(header.slice(7), jwtSecret());
    if (typeof payload !== "object" || payload === null || !("sub" in payload) || !("email" in payload)) {
      next(new HttpError(401, "Invalid token"));
      return;
    }
    const token = payload as TokenPayload;
    req.admin = {
      id: String(token.sub),
      email: token.email,
      name: typeof token.name === "string" ? token.name : "",
    };
    next();
  } catch (err) {
    if (err instanceof HttpError) {
      next(err);
      return;
    }
    next(new HttpError(401, "Invalid token"));
  }
}

declare global {
  namespace Express {
    interface Request {
      admin?: { id: string; email: string; name: string };
    }
  }
}
