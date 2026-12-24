import cors from "cors";
import express from "express";
import helmet from "helmet";
import { verifySessionToken } from "./auth.js";
import { randomUUID } from "node:crypto";

function createPrismaRepository() {
  return {
    async findProject(projectId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        return await prisma.project.findUnique({ where: { id: projectId } });
      } finally {
        await prisma.$disconnect();
      }
    },
    async getDraft(projectId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const content = await prisma.weddingProjectContent.findUnique({ where: { projectId } });
        return content ? { projectId, configuration: content.draft, updatedAt: content.updatedAt } : null;
      } finally {
        await prisma.$disconnect();
      }
    },
    async saveDraft(projectId, configuration) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const content = await prisma.weddingProjectContent.upsert({
          where: { projectId },
          create: { projectId, draft: configuration },
          update: { draft: configuration },
        });
        return { projectId, configuration: content.draft, updatedAt: content.updatedAt };
      } finally {
        await prisma.$disconnect();
      }
    },
    async publish(projectId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const publishedAt = new Date();
        return await prisma.$transaction(async (transaction) => {
          const content = await transaction.weddingProjectContent.findUnique({
            where: { projectId },
          });
          if (!content) return null;
          await transaction.weddingProjectContent.update({
            where: { projectId },
            data: { published: content.draft, publishedAt },
          });
          return { projectId, configuration: content.draft, publishedAt };
        });
      } finally {
        await prisma.$disconnect();
      }
    },
    async getPublished(projectId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const content = await prisma.weddingProjectContent.findUnique({ where: { projectId } });
        return content?.published
          ? { projectId, configuration: content.published, publishedAt: content.publishedAt }
          : null;
      } finally {
        await prisma.$disconnect();
      }
    },
    async createPreview(projectId, configuration) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        return await prisma.previewVersion.create({
          data: {
            projectId,
            token: randomUUID(),
            configuration,
            expiresAt,
          },
        });
      } finally {
        await prisma.$disconnect();
      }
    },
    async getPreview(token) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        return await prisma.previewVersion.findFirst({
          where: {
            token,
            revokedAt: null,
            expiresAt: { gt: new Date() },
          },
        });
      } finally {
        await prisma.$disconnect();
      }
    },
  };
}

function createMemoryRepository() {
  const projects = new Map([
    ["project-1", {
      id: "project-1",
      tenantId: "tenant-1",
      name: "Aom & Polawat",
      status: "DRAFT",
    }],
  ]);
  const drafts = new Map();
  const published = new Map();
  const previews = new Map();

  return {
    async findProject(projectId) {
      return projects.get(projectId) ?? null;
    },
    async getDraft(projectId) {
      return drafts.get(projectId) ?? null;
    },
    async saveDraft(projectId, configuration) {
      const draft = { projectId, configuration, updatedAt: new Date() };
      drafts.set(projectId, draft);
      return draft;
    },
    async publish(projectId) {
      const draft = drafts.get(projectId);
      if (!draft) return null;
      const publication = {
        projectId,
        configuration: structuredClone(draft.configuration),
        publishedAt: new Date(),
      };
      published.set(projectId, publication);
      return publication;
    },
    async getPublished(projectId) {
      return published.get(projectId) ?? null;
    },
    async createPreview(projectId, configuration) {
      const token = randomUUID();
      const preview = {
        token,
        projectId,
        configuration: structuredClone(configuration),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };
      previews.set(token, preview);
      for (const [previewToken, existing] of previews) {
        if (existing.expiresAt <= new Date()) {
          previews.delete(previewToken);
        }
      }
      return preview;
    },
    async getPreview(token) {
      const preview = previews.get(token) ?? null;
      if (preview && preview.expiresAt <= new Date()) {
        previews.delete(token);
        return null;
      }
      return preview;
    },
  };
}

export function createApp(options = {}) {
  const app = express();
  const repository =
    options.repository ??
    (process.env.DATABASE_URL ? createPrismaRepository() : createMemoryRepository());

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      credentials: true,
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }

        const allowedOrigins = (process.env.FRONTEND_ORIGIN ?? "http://localhost:3000")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean);
        callback(null, allowedOrigins.includes(origin) ? origin : false);
      },
    }),
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/v1/health", (_request, response) => {
    response.status(200).json({ status: "ok", service: "wedding-api" });
  });

  function authenticate(request, response) {
    const authorization = request.header("authorization");
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
    if (!token) {
      response.status(401).json({
        error: { code: "UNAUTHENTICATED", message: "Authentication required" },
      });
      return null;
    }
    const principal = verifySessionToken(token);
    if (!principal) {
      response.status(401).json({
        error: { code: "INVALID_SESSION", message: "Session is invalid or expired" },
      });
      return null;
    }
    return principal;
  }

  async function authorizedProject(request, response) {
    const principal = authenticate(request, response);
    if (!principal) return null;
    if (!["PLATFORM_ADMIN", "TENANT_OWNER", "TENANT_STAFF"].includes(principal.role)) {
      response.status(403).json({
        error: { code: "FORBIDDEN", message: "Wedding project access denied" },
      });
      return null;
    }
    const project = await repository.findProject(request.params.projectId);
    if (!project) {
      response.status(404).json({
        error: { code: "PROJECT_NOT_FOUND", message: "Wedding project not found" },
      });
      return null;
    }
    if (principal.role !== "PLATFORM_ADMIN" && principal.tenantId !== project.tenantId) {
      response.status(403).json({
        error: { code: "FORBIDDEN", message: "Wedding project access denied" },
      });
      return null;
    }
    return { principal, project };
  }

  app.put("/api/v1/projects/:projectId/configuration", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    if (!request.body || typeof request.body !== "object" || Array.isArray(request.body)) {
      response.status(400).json({
        error: { code: "INVALID_CONFIGURATION", message: "Configuration object is required" },
      });
      return;
    }

    const draft = await repository.saveDraft(access.project.id, request.body);
    response.status(200).json({
      projectId: access.project.id,
      configuration: draft.configuration,
      updatedAt: draft.updatedAt,
    });
  });

  app.post("/api/v1/projects/:projectId/preview", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    const draft = await repository.getDraft(access.project.id);
    if (!draft) {
      response.status(409).json({
        error: { code: "NO_DRAFT", message: "Save a configuration before previewing" },
      });
      return;
    }
    const preview = await repository.createPreview(access.project.id, draft.configuration);
    response.status(201).json({
      token: preview.token,
      expiresAt: preview.expiresAt,
    });
  });

  app.post("/api/v1/projects/:projectId/publish", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    if (request.body?.confirmed !== true) {
      response.status(400).json({
        error: { code: "CONFIRMATION_REQUIRED", message: "Publish confirmation is required" },
      });
      return;
    }
    const publication = await repository.publish(access.project.id);
    if (!publication) {
      response.status(409).json({
        error: { code: "NO_DRAFT", message: "Save a configuration before publishing" },
      });
      return;
    }
    response.status(200).json({
      published: true,
      configuration: publication.configuration,
      publishedAt: publication.publishedAt,
    });
  });

  app.get("/api/v1/preview/:token", async (request, response) => {
    const preview = await repository.getPreview(request.params.token);
    if (!preview) {
      response.status(404).json({
        error: { code: "PREVIEW_NOT_FOUND", message: "Preview is expired or unavailable" },
      });
      return;
    }
    response.status(200).json({
      projectId: preview.projectId,
      configuration: preview.configuration,
      expiresAt: preview.expiresAt,
    });
  });

  app.get("/api/v1/public/projects/:projectId", async (request, response) => {
    const project = await repository.findProject(request.params.projectId);
    if (!project) {
      response.status(404).json({
        error: { code: "PROJECT_NOT_FOUND", message: "Wedding project not found" },
      });
      return;
    }
    const publication = await repository.getPublished(project.id);
    if (!publication) {
      response.status(404).json({
        error: { code: "NOT_PUBLISHED", message: "Wedding project is not published" },
      });
      return;
    }
    response.status(200).json({
      projectId: project.id,
      configuration: publication.configuration,
      publishedAt: publication.publishedAt,
    });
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
