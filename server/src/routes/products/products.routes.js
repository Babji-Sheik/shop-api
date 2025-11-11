"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("../../db/prisma");
const cacheRedis_1 = require("../../utils/cacheRedis");
const redis_1 = require("../../utils/redis");
const elastic_1 = require("../../search/elastic");
exports.router = (0, express_1.Router)();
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
exports.router.get("/search", async (req, res) => {
    const q = String(req.query.q || "").trim();
    if (!q)
        return res.status(400).json({ message: "Missing query param 'q'" });
    try {
        const result = await elastic_1.es.search({
            index: elastic_1.PRODUCT_INDEX,
            query: { match: { name: q } },
            size: 20,
        });
        const hits = result.hits.hits.map((h) => ({
            id: h._id,
            ...h._source,
        }));
        res.json(hits);
    }
    catch (err) {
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
exports.router.get("/", (0, cacheRedis_1.redisCache)("products:list", 15), async (_req, res) => {
    const products = await prisma_1.prisma.product.findMany({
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
exports.router.post("/", async (req, res) => {
    const schema = zod_1.z.object({
        name: zod_1.z.string().min(1),
        price: zod_1.z.number().int().nonnegative(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json(parsed.error.issues);
    const created = await prisma_1.prisma.product.create({ data: parsed.data });
    // Index in Elasticsearch
    await elastic_1.es.index({
        index: elastic_1.PRODUCT_INDEX,
        id: created.id.toString(),
        document: {
            name: created.name,
            price: created.price,
            createdAt: created.createdAt,
        },
    });
    await redis_1.redis.del("products:list"); // Invalidate cache
    res.status(201).json(created);
});
/**
 * @openapi
 * /products/{id}:
 *   get:
 *     summary: Get product by ID
 */
exports.router.get("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id))
        return res.status(400).json({ message: "Invalid product ID" });
    const product = await prisma_1.prisma.product.findUnique({ where: { id } });
    if (!product)
        return res.status(404).json({ message: "Not found" });
    res.json(product);
});
/**
 * @openapi
 * /products/{id}:
 *   put:
 *     summary: Update a product
 */
exports.router.put("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id))
        return res.status(400).json({ message: "Invalid product ID" });
    const schema = zod_1.z.object({
        name: zod_1.z.string().optional(),
        price: zod_1.z.number().int().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json(parsed.error.issues);
    const updated = await prisma_1.prisma.product.update({
        where: { id },
        data: parsed.data,
    });
    // Sync to Elasticsearch
    await elastic_1.es.index({
        index: elastic_1.PRODUCT_INDEX,
        id: updated.id.toString(),
        document: {
            name: updated.name,
            price: updated.price,
            createdAt: updated.createdAt,
        },
    });
    await redis_1.redis.del("products:list"); // Invalidate cache
    res.json(updated);
});
/**
 * @openapi
 * /products/{id}:
 *   delete:
 *     summary: Delete a product
 */
exports.router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id))
        return res.status(400).json({ message: "Invalid product ID" });
    await prisma_1.prisma.product.delete({ where: { id } });
    // Delete from Elasticsearch
    try {
        await elastic_1.es.delete({ index: elastic_1.PRODUCT_INDEX, id: id.toString() });
    }
    catch (err) {
        console.warn("⚠️ Elasticsearch delete warning:", err.message);
    }
    await redis_1.redis.del("products:list");
    res.status(204).send();
});
