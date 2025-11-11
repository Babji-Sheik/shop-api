import { prisma } from "../db/prisma.js";
import { es, PRODUCT_INDEX } from "../search/elastic.js";
import { redis } from "../utils/redis.js";

export const resolvers = {
  Query: {
    health: () => "ok",
    products: async () => {
      return prisma.product.findMany({ orderBy: { createdAt: "desc" } });
    },
    product: async (_: unknown, { id }: { id: number }) => {
      return prisma.product.findUnique({ where: { id } });
    },
    searchProducts: async (_: unknown, { q }: { q: string }) => {
      const result = await es.search({
        index: PRODUCT_INDEX,
        query: { match: { name: q } },
        size: 20,
      });
      return result.hits.hits.map((h: any) => ({
        id: Number(h._id),
        ...h._source,
      }));
    },
  },

  Mutation: {
    createProduct: async (_: unknown, { input }: { input: { name: string; price: number } }) => {
      const created = await prisma.product.create({ data: input });
      await es.index({
        index: PRODUCT_INDEX,
        id: created.id.toString(),
        document: {
          name: created.name,
          price: created.price,
          createdAt: created.createdAt,
        },
      });
      await redis.del("products:list");
      return created;
    },
    updateProduct: async (_: unknown, { id, input }: { id: number; input: { name?: string; price?: number } }) => {
      const updated = await prisma.product.update({
        where: { id },
        data: input,
      });
      await es.index({
        index: PRODUCT_INDEX,
        id: updated.id.toString(),
        document: {
          name: updated.name,
          price: updated.price,
          createdAt: updated.createdAt,
        },
      });
      await redis.del("products:list");
      return updated;
    },
    deleteProduct: async (_: unknown, { id }: { id: number }) => {
      await prisma.product.delete({ where: { id } });
      try {
        await es.delete({ index: PRODUCT_INDEX, id: id.toString() });
      } catch {}
      await redis.del("products:list");
      return true;
    },
  },
};
