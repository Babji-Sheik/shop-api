import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma.js";
import { redisCache } from "../../utils/cacheRedis.js";
import { redis } from "../../utils/redis.js";
import { es, PRODUCT_INDEX } from "../../search/elastic.js";

export const router = Router();

/**
 * @openapi
 * /products/search:
 *   get:
 *     summary: Search products by name
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Matching products
 */
router.get("/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) return res.status(400).json({ message: "Missing query param 'q'" });

  try {
    const result = await es.search({
      index: PRODUCT_INDEX,
      query: { match: { name: q } },
      size: 20,
    });

    const hits = result.hits.hits.map((h: any) => ({
      id: h._id,
      ...h._source,
    }));

    res.json(hits);
  } catch (err: any) {
    console.error("❌ Elasticsearch search error:", err.message);
    res.status(500).json({ message: "Search failed", error: err.message });
  }
});

/**
 * @openapi
 * /products:
 *   get:
 *     summary: List all products
 */
router.get("/", redisCache("products:list", 15), async (_req, res) => {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json(products);
});

/**
 * @openapi
 * /products:
 *   post:
 *     summary: Create a new product
 */
router.post("/", async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    price: z.number().int().nonnegative(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.issues);

  const created = await prisma.product.create({ data: parsed.data });

  // Index in Elasticsearch
  await es.index({
    index: PRODUCT_INDEX,
    id: created.id.toString(),
    document: {
      name: created.name,
      price: created.price,
      createdAt: created.createdAt,
    },
  });

  await redis.del("products:list"); // Invalidate cache
  res.status(201).json(created);
});

/**
 * @openapi
 * /products/{id}:
 *   get:
 *     summary: Get product by ID
 */
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ message: "Invalid product ID" });

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return res.status(404).json({ message: "Not found" });

  res.json(product);
});

/**
 * @openapi
 * /products/{id}:
 *   put:
 *     summary: Update a product
 */
router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ message: "Invalid product ID" });

  const schema = z.object({
    name: z.string().optional(),
    price: z.number().int().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.issues);

  const updated = await prisma.product.update({
    where: { id },
    data: parsed.data,
  });

  // Sync to Elasticsearch
  await es.index({
    index: PRODUCT_INDEX,
    id: updated.id.toString(),
    document: {
      name: updated.name,
      price: updated.price,
      createdAt: updated.createdAt,
    },
  });

  await redis.del("products:list"); // Invalidate cache
  res.json(updated);
});

/**
 * @openapi
 * /products/{id}:
 *   delete:
 *     summary: Delete a product
 */
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ message: "Invalid product ID" });

  await prisma.product.delete({ where: { id } });

  // Delete from Elasticsearch
  try {
    await es.delete({ index: PRODUCT_INDEX, id: id.toString() });
  } catch (err) {
    console.warn("⚠️ Elasticsearch delete warning:", (err as Error).message);
  }

  await redis.del("products:list");
  res.status(204).send();
});
