import { Router } from "express";
export const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Returns uptime and timestamp for the API
 *     responses:
 *       200:
 *         description: Server is healthy
 */
router.get("/", (_req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});
