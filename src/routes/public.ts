import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { parseBody } from "../validate.js";
import { notFound } from "../errors.js";

export const publicRouter = Router();

publicRouter.post("/consultation", async (req, res, next) => {
  try {
    const body = parseBody(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        countryCode: z.string().min(1).default("+216"),
        message: z.string().optional().default(""),
        source: z.string().optional().default("website"),
      }),
      req.body,
    );
    const created = await prisma.request.create({ data: body });
    res.status(201).json({ id: created.id });
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/settings", async (_req, res, next) => {
  try {
    const settings = await prisma.setting.findUnique({ where: { id: "site" } });
    if (!settings) notFound("Settings");
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/posts", async (_req, res, next) => {
  try {
    const q = String(_req.query.q ?? "").trim();
    const posts = await prisma.post.findMany({
      where: {
        published: true,
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { excerpt: { contains: q } },
                { body: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { publishedAt: "desc" },
    });
    res.json(posts);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/posts/:slug", async (req, res, next) => {
  try {
    const post = await prisma.post.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!post) notFound("Post");
    res.json(post);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/doctors", async (_req, res, next) => {
  try {
    const doctors = await prisma.doctor.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
    });
    res.json(doctors);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/doctors/:slug", async (req, res, next) => {
  try {
    const doctor = await prisma.doctor.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!doctor) notFound("Doctor");
    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/faqs", async (req, res, next) => {
  try {
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const faqs = await prisma.faq.findMany({
      where: { published: true, ...(category ? { category } : {}) },
      orderBy: { sortOrder: "asc" },
    });
    res.json(faqs);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/reviews", async (_req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/results", async (_req, res, next) => {
  try {
    const results = await prisma.result.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
    });
    res.json(results);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/cases", async (_req, res, next) => {
  try {
    const cases = await prisma.caseStudy.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(cases);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/cases/:slug", async (req, res, next) => {
  try {
    const item = await prisma.caseStudy.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!item) notFound("Case study");
    res.json(item);
  } catch (err) {
    next(err);
  }
});

publicRouter.get("/packages", async (_req, res, next) => {
  try {
    const packages = await prisma.package.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
    });
    res.json(packages);
  } catch (err) {
    next(err);
  }
});
