import { Client } from "@elastic/elasticsearch";

export const PRODUCT_INDEX = "products";

export const es = new Client({
  node: process.env.ELASTIC_URL || "http://localhost:9200",
  auth: {
    username: process.env.ELASTIC_USER || "elastic",
    password: process.env.ELASTIC_PASS || "zCHgB28R",
  },
});

export async function ensureIndex() {
  const exists = await es.indices.exists({ index: PRODUCT_INDEX });
  if (!exists) {
    await es.indices.create({
      index: PRODUCT_INDEX,
      mappings: {
        properties: {
          name: { type: "text" },
          price: { type: "integer" },
          createdAt: { type: "date" },
        },
      },
    });
    console.log("🟢 Elasticsearch index created:", PRODUCT_INDEX);
  } else {
    console.log("✅ Elasticsearch index exists:", PRODUCT_INDEX);
  }
}
