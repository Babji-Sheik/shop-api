import express from "express";
import cors from "cors";
import helmet from "helmet";
import { RequestHandler } from "express";
import { router as productsRouter } from "./routes/products/products.routes.js";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { typeDefs } from "./graphql/schema.js";
import { resolvers } from "./graphql/resolvers.js";

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());

// ✅ Helmet only once — configured per environment
if (process.env.NODE_ENV === "development") {
  app.use(
    helmet({
      contentSecurityPolicy: false, // Disable CSP so Apollo Sandbox can load
    })
  );
} else {
  app.use(helmet());
}




// Health + REST
app.get("/health", (_req, res) => res.json({ status: "ok", uptime: process.uptime() }));
app.use("/products", productsRouter);
app.get("/", (_req, res) => res.json({ message: "API is running 🚀" }));
app.post("/echo", (req, res) => res.json({ received: req.body }));

// ➜ NEW: Apollo server
const apollo = new ApolloServer({ typeDefs, resolvers });
await apollo.start();

// ➜ NEW: /graphql endpoint
app.use(
  "/graphql",
  expressMiddleware(apollo, {
    context: async ({ req }) => ({
      token: req.headers.authorization,
    }),
  }) as RequestHandler
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server ready at http://localhost:${PORT}\n🔎 GraphQL at http://localhost:${PORT}/graphql`));
