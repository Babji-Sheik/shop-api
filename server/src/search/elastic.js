"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.es = exports.PRODUCT_INDEX = void 0;
exports.ensureIndex = ensureIndex;
const elasticsearch_1 = require("@elastic/elasticsearch");
exports.PRODUCT_INDEX = "products";
exports.es = new elasticsearch_1.Client({
    node: process.env.ELASTIC_URL || "http://localhost:9200",
    auth: {
        username: process.env.ELASTIC_USER || "elastic",
        password: process.env.ELASTIC_PASS || "zCHgB28R",
    },
});
async function ensureIndex() {
    const exists = await exports.es.indices.exists({ index: exports.PRODUCT_INDEX });
    if (!exists) {
        await exports.es.indices.create({
            index: exports.PRODUCT_INDEX,
            mappings: {
                properties: {
                    name: { type: "text" },
                    price: { type: "integer" },
                    createdAt: { type: "date" },
                },
            },
        });
        console.log("🟢 Elasticsearch index created:", exports.PRODUCT_INDEX);
    }
    else {
        console.log("✅ Elasticsearch index exists:", exports.PRODUCT_INDEX);
    }
}
