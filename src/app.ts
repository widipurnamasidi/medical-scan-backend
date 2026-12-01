import express from "express";
import cors from "cors";
import path from "path";
import swaggerJsdoc from "swagger-jsdoc";
import apiRoutes from "./routes/apiRoutes";

const app = express();

app.use(cors());
app.use(express.json({ limit: "6mb" }));
app.use(express.urlencoded({ extended: true }));

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Medical Scan Handwriting & Inventaris API",
      version: "1.0.0",
      description:
        "REST API untuk autentikasi, manajemen user/grup, dan scan transkrip tulisan tangan.",
    },
    servers: [{ url: "/" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: [
    path.join(__dirname, "routes", "*.ts"),
    path.join(__dirname, "routes", "*.js"),
  ],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.get("/api-docs.json", (_req, res) => {
  res.json(swaggerSpec);
});

app.get("/api-docs", (_req, res) => {
  res.setHeader("Content-Type", "text/html");
  res.send(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>API Docs - Medical Scan Handwriting</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => {
      SwaggerUIBundle({
        url: "/api-docs.json",
        dom_id: "#swagger-ui",
        presets: [SwaggerUIBundle.presets.apis],
        layout: "BaseLayout"
      });
    };
  </script>
</body>
</html>`);
});

app.get("/", (_req, res) => {
  res.json({
    status: "OK",
    message: "Backend TypeScript aktif.",
    docs: "/api-docs",
    openapi: "/api-docs.json",
    routes: [
      "POST /api/activate",
      "POST /api/login",
      "GET  /api/me",
      "POST /api/scan",
      "GET  /api/transcripts",
    ],
  });
});

app.use("/api", apiRoutes);

export default app;
