﻿﻿import "dotenv/config";
import { pages } from "../shared/seo";
import express from "express";
import { createServer } from "http";
import path from "node:path";
import fs from "node:fs";
import { app } from "./app.js";
import { ENV } from "./_core/env.js";

const server = createServer(app);

const staticPath = path.join(process.cwd(), "dist", "public");

const indexFile = path.join(staticPath, "index.html");
const notFoundFile = path.join(staticPath, "404.html");

// Validate production build
if (!fs.existsSync(indexFile)) {
  throw new Error("Production build missing. Run pnpm run build first.");
}

// Prevent caching and indexing of admin HTML
app.use((req, res, next) => {
  if (/^\/(?:admin|leads)(?:[/.]|$)/i.test(req.path)) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  }

  next();
});

// Handle unknown API routes
app.use("/api", (_req, res) => {
  res.status(404).json({
    error: "API endpoint not found",
  });
});

app.get(
  [
    "/admin/invoices",
    "/admin/finance",
    "/admin/notifications",
    "/admin/projects",
    "/admin/projects/:id",
    "/admin/projects/new/:clientId",
    "/admin/clients",
    "/admin/dashboard",
    "/admin/enquiries",
    "/admin/intelligence",
    "/admin/leads",
    "/admin/follow-ups",
    "/admin/leads/:id",
  ],
  (_req, res) => {
    const adminFile = path.join(staticPath, "admin.html");
    res.sendFile(fs.existsSync(adminFile) ? adminFile : indexFile);
  },
);
// Registered website routes
for (const route of Object.keys(pages)) {
  const file = route === "/" ? "index.html" : route.slice(1) + ".html";

  app.get(route, (_req, res) => {
    const target = path.join(staticPath, file);

    if (!fs.existsSync(target)) {
      console.error("Generated HTML missing:", file);

      res.status(503).type("text/plain").send("Page temporarily unavailable.");

      return;
    }

    res.status(route === "/404" ? 404 : 200).sendFile(target);
  });
}

// Serve generated assets
app.use(
  express.static(staticPath, {
    redirect: false,
    index: false,
    extensions: false,
  }),
);

// Handle unknown routes
app.use((req, res) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (
    req.method === "GET" &&
    req.accepts("html") &&
    fs.existsSync(notFoundFile)
  ) {
    res.status(404).sendFile(notFoundFile);
    return;
  }

  res.status(404).type("text/plain").send("Page not found");
});

const port = ENV.port;

server.listen(port, () => {
  console.log(`\nServer running on http://localhost:${port}/`);
  console.log(`Admin panel: http://localhost:${port}/admin`);
  console.log(`tRPC API: http://localhost:${port}/api/trpc`);
  console.log(`Health check: http://localhost:${port}/api/health\n`);
});
