import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";

export function mountSwagger(app: express.Express) {
  const options: swaggerJSDoc.Options = {
    definition: {
      openapi: "3.0.3",
      info: {
        title: "Multisetup API",
        version: "1.0.0",
        description: "API documentation for the Multisetup backend",
      },
    },
    apis: ["src/routes/**/*.ts"],
  };

  const spec = swaggerJSDoc(options);

  // ✅ Cast swaggerUi middlewares through `unknown`
  app.use(
    "/docs",
    ...(swaggerUi.serve as unknown as express.RequestHandler[]),
    swaggerUi.setup(spec) as unknown as express.RequestHandler
  );
}
