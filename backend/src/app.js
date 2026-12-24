import cors from "cors";
import express from "express";
import helmet from "helmet";
import { verifySessionToken } from "./auth.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }

        const allowedOrigins = (process.env.FRONTEND_ORIGIN ?? "http://localhost:3000")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean);
        callback(null, allowedOrigins.includes(origin));
      },
    }),
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/v1/health", (_request, response) => {
    response.status(200).json({ status: "ok", service: "wedding-api" });
  });

  app.get("/api/v1/projects/:projectId", (request, response) => {
    const authorization = request.header("authorization");
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";

    if (!token) {
      response.status(401).json({
        error: {
          code: "UNAUTHENTICATED",
          message: "Authentication required",
        },
      });
      return;
    }

    const principal = verifySessionToken(token);
    if (!principal) {
      response.status(401).json({
        error: {
          code: "INVALID_SESSION",
          message: "Session is invalid or expired",
        },
      });
      return;
    }

    response.status(501).json({
      error: {
        code: "NOT_IMPLEMENTED",
        message: "Project access will be implemented with the tenant foundation",
      },
    });
  });

  app.use((request, response) => {
    response.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: `Route not found: ${request.method} ${request.path}`,
      },
    });
  });

  return app;
}
