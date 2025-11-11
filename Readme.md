# 🛍️ Shop API Server

Built with a modern backend stack that unifies REST, GraphQL, and SDK integrations for seamless e-commerce operations.  
This project combines performance, scalability, and flexibility — optimized for real-world commerce systems.

**Tech Stack Highlights**

**Node.js** — Core runtime powering the entire backend  
**TypeScript** — Strongly typed structure for reliability and clarity  
**Express.js** — Lightweight and flexible web framework for REST APIs  
**Apollo GraphQL** — Schema-based API layer for structured data queries  
**PostgreSQL** — Relational database for reliable data persistence  
**Elasticsearch** — High-performance search and indexing engine  
**Redis** — In-memory caching layer for speed and efficiency  
**Axios** — HTTP client for outbound service calls and SDK communication  
**Swagger** — Live API documentation for REST endpoints  
**Shopify SDK** — Integration for product and order synchronization  
**Custom SDK** — Unified access layer for apps and third-party integrations  
**Caching Layer** — Intelligent caching of REST and GraphQL responses for ultra-fast retrieval



# Shop API Server

This project powers a unified e-commerce backend built on Node and Express.  
It offers both REST and GraphQL endpoints for flexible integrations, handles caching for speed, and connects to PostgreSQL and Elasticsearch for persistence and search.  
The API also supports Shopify syncing, SDK-driven access, and detailed Swagger documentation for developers.

---

### Overview

The core server is built using Express and Apollo Server.  
All routes, caching logic, and database operations are modularized, making the codebase easy to extend.

The REST endpoints handle product management and other resource-driven operations.  
The GraphQL layer sits on top, providing a schema and resolver system for complex queries and integrations.  
Data lives primarily in PostgreSQL while Elasticsearch handles indexing and fast search.  
Caching is used to reduce response times, and Axios powers internal service communication.

---

### Technology Highlights

Node and Express serve as the foundation.  
Apollo GraphQL exposes a structured query interface.  
TypeScript ensures strong typing and developer clarity.  
Axios supports outbound API calls, particularly for SDK and Shopify interactions.  
Swagger generates live API documentation for REST routes.  
PostgreSQL acts as the primary relational store.  
Elasticsearch provides search and indexing capability.  
A caching layer (Redis or in-memory) speeds up frequent requests.  
The Shopify SDK integration allows product syncing between systems.

---

### Features

GraphQL endpoint at `/graphql` using Apollo Server.  
REST routes such as `/products`, `/health`, and `/echo`.  
CORS and Helmet configuration optimized for both development and production.  
Caching support for frequently accessed queries and results.  
Integrated SDK layer for programmatic access and custom client apps.  
Swagger documentation for REST endpoints, automatically updated with each build.  
Search indexing powered by Elasticsearch for fast and relevant product results.  
Secure and configurable environment setup with `.env` variables.

---

### Example Product Record

```json
[
  {
    "id": 6,
    "name": "Sneakers",
    "price": 129,
    "createdAt": "2025-11-03T15:02:17.636Z",
    "updatedAt": "2025-11-03T15:02:17.636Z"
  },
  {
    "id": 5,
    "name": "shirt",
    "price": 1000,
    "createdAt": "2025-11-02T00:48:59.107Z",
    "updatedAt": "2025-11-02T00:48:59.107Z"
  }
]
```

---

### Running Locally

Install dependencies first

```bash
npm install
```

Start the development server

```bash
npm run dev
```

Run in production mode

```bash
npm run build && npm start
```

---

### GraphQL Access

Open your browser and navigate to

```
http://localhost:3000/graphql
```

Use Apollo Sandbox to query, mutate, and test schema operations.

---

### REST Access

Health check

```
GET http://localhost:3000/health
```

Products endpoint

```
GET http://localhost:3000/products
POST http://localhost:3000/products
```

Echo endpoint

```
POST http://localhost:3000/echo
```

---

### Swagger Documentation

Once the server is running, open

```
http://localhost:3000/docs
```

to view the auto-generated API documentation.

---

### Environment Variables

```
PORT=3000
NODE_ENV=development
DATABASE_URL=postgres://user:pass@localhost:5432/shopdb
ELASTIC_URL=http://localhost:9200
CACHE_URL=redis://localhost:6379
SHOPIFY_API_KEY=your_key
SHOPIFY_SECRET=your_secret
```

---

### Deployment Notes

The server is stateless and production-ready.  
Use Docker or PM2 for process management and clustering.  
Always rebuild the Elasticsearch index after large product imports.  
Cache invalidation is handled automatically through SDK calls.

---
