import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../auth.js";
import { notFound } from "../errors.js";
import { parseBody } from "../validate.js";

export const adminRouter = Router();
adminRouter.use(requireAuth);

adminRouter.get("/stats", async (_req, res, next) => {
  try {
    const [requests, newRequests, posts, doctors, reviews, faqs] = await Promise.all([
      prisma.request.count(),
      prisma.request.count({ where: { status: "new" } }),
      prisma.post.count(),
      prisma.doctor.count(),
      prisma.review.count(),
      prisma.faq.count(),
    ]);
    res.json({ requests, newRequests, posts, doctors, reviews, faqs });
  } catch (err) {
    next(err);
  }
});

const requestStatus = z.object({
  status: z.enum(["new", "contacted", "closed"]),
});

adminRouter.get("/requests", async (req, res, next) => {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const q = String(req.query.q ?? "").trim();
    const items = await prisma.request.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q } },
                { email: { contains: q } },
                { phone: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/requests/:id", async (req, res, next) => {
  try {
    const item = await prisma.request.findUnique({ where: { id: req.params.id } });
    if (!item) notFound("Request");
    res.json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch("/requests/:id", async (req, res, next) => {
  try {
    const body = parseBody(requestStatus, req.body);
    const existing = await prisma.request.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Request");
    const item = await prisma.request.update({
      where: { id: req.params.id },
      data: { status: body.status },
    });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/requests/:id", async (req, res, next) => {
  try {
    const existing = await prisma.request.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Request");
    await prisma.request.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const postSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  body: z.string().min(1),
  image: z.string().min(1),
  author: z.string().min(1),
  readTime: z.string().min(1),
  published: z.boolean(),
  publishedAt: z.string().optional(),
});

adminRouter.get("/posts", async (_req, res, next) => {
  try {
    res.json(await prisma.post.findMany({ orderBy: { publishedAt: "desc" } }));
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/posts/:id", async (req, res, next) => {
  try {
    const item = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!item) notFound("Post");
    res.json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/posts", async (req, res, next) => {
  try {
    const body = parseBody(postSchema, req.body);
    const item = await prisma.post.create({
      data: {
        ...body,
        publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
      },
    });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.put("/posts/:id", async (req, res, next) => {
  try {
    const body = parseBody(postSchema, req.body);
    const existing = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Post");
    const item = await prisma.post.update({
      where: { id: req.params.id },
      data: {
        ...body,
        publishedAt: body.publishedAt ? new Date(body.publishedAt) : existing.publishedAt,
      },
    });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/posts/:id", async (req, res, next) => {
  try {
    const existing = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Post");
    await prisma.post.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const doctorSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  role: z.string().min(1),
  image: z.string().min(1),
  bio: z.string().min(1),
  languages: z.array(z.string()),
  education: z.array(z.string()),
  certifications: z.array(z.string()),
  experience: z.array(
    z.object({
      years: z.string(),
      title: z.string(),
      org: z.string(),
      details: z.string().optional(),
    }),
  ),
  expertise: z.array(z.string()),
  interests: z.array(z.string()),
  memberships: z.array(z.string()),
  sortOrder: z.number().int(),
  published: z.boolean(),
});

function encodeDoctor(body: z.infer<typeof doctorSchema>) {
  return {
    slug: body.slug,
    name: body.name,
    role: body.role,
    image: body.image,
    bio: body.bio,
    languages: body.languages,
    education: body.education,
    certifications: body.certifications,
    experience: body.experience,
    expertise: body.expertise,
    interests: body.interests,
    memberships: body.memberships,
    sortOrder: body.sortOrder,
    published: body.published,
  };
}

adminRouter.get("/doctors", async (_req, res, next) => {
  try {
    const items = await prisma.doctor.findMany({ orderBy: { sortOrder: "asc" } });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/doctors/:id", async (req, res, next) => {
  try {
    const item = await prisma.doctor.findUnique({ where: { id: req.params.id } });
    if (!item) notFound("Doctor");
    res.json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/doctors", async (req, res, next) => {
  try {
    const body = parseBody(doctorSchema, req.body);
    const item = await prisma.doctor.create({ data: encodeDoctor(body) });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.put("/doctors/:id", async (req, res, next) => {
  try {
    const body = parseBody(doctorSchema, req.body);
    const existing = await prisma.doctor.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Doctor");
    const item = await prisma.doctor.update({
      where: { id: req.params.id },
      data: encodeDoctor(body),
    });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/doctors/:id", async (req, res, next) => {
  try {
    const existing = await prisma.doctor.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Doctor");
    await prisma.doctor.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const faqSchema = z.object({
  category: z.enum(["general", "pre-operation", "post-operation", "home"]),
  question: z.string().min(1),
  answer: z.string().min(1),
  sortOrder: z.number().int(),
  published: z.boolean(),
});

adminRouter.get("/faqs", async (req, res, next) => {
  try {
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    res.json(
      await prisma.faq.findMany({
        where: category ? { category } : undefined,
        orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/faqs", async (req, res, next) => {
  try {
    const body = parseBody(faqSchema, req.body);
    res.status(201).json(await prisma.faq.create({ data: body }));
  } catch (err) {
    next(err);
  }
});

adminRouter.put("/faqs/:id", async (req, res, next) => {
  try {
    const body = parseBody(faqSchema, req.body);
    const existing = await prisma.faq.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("FAQ");
    res.json(await prisma.faq.update({ where: { id: req.params.id }, data: body }));
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/faqs/:id", async (req, res, next) => {
  try {
    const existing = await prisma.faq.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("FAQ");
    await prisma.faq.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const reviewSchema = z.object({
  name: z.string().min(1),
  source: z.string().min(1),
  text: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  published: z.boolean(),
});

adminRouter.get("/reviews", async (_req, res, next) => {
  try {
    res.json(await prisma.review.findMany({ orderBy: { createdAt: "desc" } }));
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/reviews", async (req, res, next) => {
  try {
    const body = parseBody(reviewSchema, req.body);
    res.status(201).json(await prisma.review.create({ data: body }));
  } catch (err) {
    next(err);
  }
});

adminRouter.put("/reviews/:id", async (req, res, next) => {
  try {
    const body = parseBody(reviewSchema, req.body);
    const existing = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Review");
    res.json(await prisma.review.update({ where: { id: req.params.id }, data: body }));
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/reviews/:id", async (req, res, next) => {
  try {
    const existing = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Review");
    await prisma.review.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const resultSchema = z.object({
  image: z.string().min(1),
  grafts: z.string().min(1),
  operationType: z.string().min(1),
  published: z.boolean(),
  sortOrder: z.number().int(),
});

adminRouter.get("/results", async (_req, res, next) => {
  try {
    res.json(await prisma.result.findMany({ orderBy: { sortOrder: "asc" } }));
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/results", async (req, res, next) => {
  try {
    const body = parseBody(resultSchema, req.body);
    res.status(201).json(await prisma.result.create({ data: body }));
  } catch (err) {
    next(err);
  }
});

adminRouter.put("/results/:id", async (req, res, next) => {
  try {
    const body = parseBody(resultSchema, req.body);
    const existing = await prisma.result.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Result");
    res.json(await prisma.result.update({ where: { id: req.params.id }, data: body }));
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/results/:id", async (req, res, next) => {
  try {
    const existing = await prisma.result.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Result");
    await prisma.result.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const caseSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  image: z.string().min(1),
  grafts: z.string().min(1),
  date: z.string().min(1),
  body: z.string(),
  published: z.boolean(),
});

adminRouter.get("/cases", async (_req, res, next) => {
  try {
    res.json(await prisma.caseStudy.findMany({ orderBy: { createdAt: "desc" } }));
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/cases", async (req, res, next) => {
  try {
    const body = parseBody(caseSchema, req.body);
    res.status(201).json(await prisma.caseStudy.create({ data: body }));
  } catch (err) {
    next(err);
  }
});

adminRouter.put("/cases/:id", async (req, res, next) => {
  try {
    const body = parseBody(caseSchema, req.body);
    const existing = await prisma.caseStudy.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Case study");
    res.json(await prisma.caseStudy.update({ where: { id: req.params.id }, data: body }));
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/cases/:id", async (req, res, next) => {
  try {
    const existing = await prisma.caseStudy.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Case study");
    await prisma.caseStudy.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const packageSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  price: z.string().min(1),
  accent: z.string().min(1),
  features: z.array(z.string()),
  sortOrder: z.number().int(),
  published: z.boolean(),
});

adminRouter.get("/packages", async (_req, res, next) => {
  try {
    const items = await prisma.package.findMany({ orderBy: { sortOrder: "asc" } });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/packages", async (req, res, next) => {
  try {
    const body = parseBody(packageSchema, req.body);
    const item = await prisma.package.create({ data: body });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.put("/packages/:id", async (req, res, next) => {
  try {
    const body = parseBody(packageSchema, req.body);
    const existing = await prisma.package.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Package");
    const item = await prisma.package.update({
      where: { id: req.params.id },
      data: body,
    });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete("/packages/:id", async (req, res, next) => {
  try {
    const existing = await prisma.package.findUnique({ where: { id: req.params.id } });
    if (!existing) notFound("Package");
    await prisma.package.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const settingsSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  whatsapp: z.string().min(1),
  location: z.string().min(1),
  mapsUrl: z.string().min(1),
  facebook: z.string(),
  twitter: z.string(),
  instagram: z.string(),
  youtube: z.string(),
  linkedin: z.string(),
  tiktok: z.string(),
});

adminRouter.get("/settings", async (_req, res, next) => {
  try {
    const item = await prisma.setting.findUnique({ where: { id: "site" } });
    if (!item) notFound("Settings");
    res.json(item);
  } catch (err) {
    next(err);
  }
});

adminRouter.put("/settings", async (req, res, next) => {
  try {
    const body = parseBody(settingsSchema, req.body);
    const item = await prisma.setting.upsert({
      where: { id: "site" },
      update: body,
      create: { id: "site", ...body },
    });
    res.json(item);
  } catch (err) {
    next(err);
  }
});
