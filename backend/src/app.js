import cors from "cors";
import express from "express";
import helmet from "helmet";
import { verifySessionToken } from "./auth.js";
import { randomUUID } from "node:crypto";
import { z } from "zod";

const envelopeTemplates = [
  { id: "champagne-luxury", name: "Luxury Champagne", theme: "luxury" },
  { id: "classic-ivory", name: "Classic Ivory", theme: "classic" },
  { id: "romantic-pink", name: "Romantic Pink", theme: "romantic" },
  { id: "floral-garden", name: "Floral Garden", theme: "floral" },
  { id: "modern-minimal", name: "Modern Minimal", theme: "modern" },
  { id: "royal-gold", name: "Royal Gold", theme: "royal" },
  { id: "chinese-red", name: "Chinese Red", theme: "traditional" },
  { id: "premium-black", name: "Premium Black", theme: "premium" },
];

const envelopeConfigurationSchema = z.object({
  templateId: z.enum(envelopeTemplates.map((template) => template.id)),
  envelopeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  initials: z.string().trim().min(1).max(8).optional(),
  openingAnimation: z.enum(["flap-reveal", "fold-slide"]).optional(),
  transitionSpeed: z.enum(["slow", "medium", "fast"]).optional(),
  reducedMotion: z.boolean().optional(),
  soundEnabled: z.boolean().optional(),
}).strict();

const rsvpSchema = z.object({
  guestName: z.string().trim().min(1).max(120),
  attendanceStatus: z.enum(["ATTENDING", "NOT_ATTENDING", "MAYBE"]),
  attendeeCount: z.number().int().min(1).max(20).default(1),
  phone: z.string().trim().max(30).optional(),
  email: z.string().email().max(191).optional(),
  guestCategory: z.string().trim().max(80).optional(),
  mealPreference: z.string().trim().max(120).optional(),
  dietaryRestrictions: z.string().trim().max(191).optional(),
  notes: z.string().trim().max(191).optional(),
  consentAccepted: z.boolean().refine((value) => value === true),
  customAnswers: z.record(z.string(), z.unknown()).optional(),
}).strict();

const guestSchema = z.object({
  name: z.string().trim().min(1).max(191),
  phone: z.string().trim().max(191).optional(),
  email: z.string().email().max(191).optional(),
  category: z.string().trim().max(191).optional(),
  attendanceStatus: z.enum(["ATTENDING", "NOT_ATTENDING", "MAYBE", "PENDING"]).default("PENDING"),
}).strict();
const guestStatusFilterSchema = z.enum([
  "ATTENDING",
  "NOT_ATTENDING",
  "MAYBE",
  "PENDING",
]).optional();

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
          const envelope = await transaction.envelopeConfiguration.findUnique({
            where: { projectId },
          });
          await transaction.weddingProjectContent.update({
            where: { projectId },
            data: {
              published: content.draft,
              publishedEnvelope: envelope?.configuration ?? null,
              publishedAt,
            },
          });
          return {
            projectId,
            configuration: content.draft,
            envelope: envelope?.configuration ?? null,
            publishedAt,
          };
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
          ? {
              projectId,
              configuration: content.published,
              envelope: content.publishedEnvelope,
              publishedAt: content.publishedAt,
            }
          : null;
      } finally {
        await prisma.$disconnect();
      }
    },
    async createPreview(projectId, configuration, envelope) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        return await prisma.previewVersion.create({
          data: {
            projectId,
            token: randomUUID(),
            configuration,
            envelope: envelope ?? null,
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
    async saveEnvelope(projectId, configuration) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const envelope = await prisma.envelopeConfiguration.upsert({
          where: { projectId },
          create: { projectId, configuration },
          update: { configuration },
        });
        return {
          projectId,
          configuration: envelope.configuration,
          updatedAt: envelope.updatedAt,
        };
      } finally {
        await prisma.$disconnect();
      }
    },
    async getEnvelope(projectId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const envelope = await prisma.envelopeConfiguration.findUnique({
          where: { projectId },
        });
        return envelope
          ? {
              projectId,
              configuration: envelope.configuration,
              updatedAt: envelope.updatedAt,
            }
          : null;
      } finally {
        await prisma.$disconnect();
      }
    },
    async listGuests(projectId, filters = {}) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        return await prisma.guest.findMany({
          where: {
            projectId,
            ...(filters.attendanceStatus
              ? { attendanceStatus: filters.attendanceStatus }
              : {}),
            ...(filters.search
              ? { name: { contains: filters.search } }
              : {}),
          },
          orderBy: { createdAt: "desc" },
        });
      } finally {
        await prisma.$disconnect();
      }
    },
    async createGuest(projectId, guest) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        return await prisma.guest.create({
          data: {
            tenantId: guest.tenantId,
            projectId,
            name: guest.name,
            phone: guest.phone ?? null,
            email: guest.email ?? null,
            category: guest.category ?? null,
            attendanceStatus: guest.attendanceStatus ?? "PENDING",
          },
        });
      } finally {
        await prisma.$disconnect();
      }
    },
    async updateGuest(projectId, guestId, changes) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const guest = await prisma.guest.findFirst({
          where: { id: guestId, projectId },
        });
        if (!guest) return null;
        return await prisma.guest.update({
          where: { id: guestId },
          data: changes,
        });
      } finally {
        await prisma.$disconnect();
      }
    },
    async deleteGuest(projectId, guestId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const guest = await prisma.guest.findFirst({
          where: { id: guestId, projectId },
        });
        if (!guest) return false;
        await prisma.guest.delete({ where: { id: guestId } });
        return true;
      } finally {
        await prisma.$disconnect();
      }
    },
    async importGuests(projectId, tenantId, guests) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      const accepted = [];
      const conflicts = [];
      try {
        for (const guest of guests) {
          const validation = guestSchema.safeParse(guest);
          if (!validation.success) {
            conflicts.push({ guest, reason: "INVALID_GUEST" });
            continue;
          }
          const duplicate = await prisma.guest.findFirst({
            where: {
              projectId,
              OR: [
                ...(validation.data.email ? [{ email: validation.data.email }] : []),
                ...(validation.data.phone ? [{ phone: validation.data.phone }] : []),
              ],
            },
          });
          if (duplicate) {
            conflicts.push({ guest: validation.data.name, reason: "DUPLICATE" });
            continue;
          }
          accepted.push(await prisma.guest.create({
            data: {
              tenantId,
              projectId,
              ...validation.data,
            },
          }));
        }
        return { imported: accepted.length, conflicts };
      } finally {
        await prisma.$disconnect();
      }
    },
    async saveRSVP(projectId, rsvp) {
      if (rsvp.mode === "preview") {
        return { id: `preview-${randomUUID()}`, projectId, ...rsvp };
      }
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const response = await prisma.$transaction(async (transaction) => {
          const guest = await transaction.guest.create({
            data: {
              projectId,
              tenantId: rsvp.tenantId,
              name: rsvp.guestName,
              phone: rsvp.phone ?? null,
              email: rsvp.email ?? null,
            },
          });
          return transaction.guestRSVP.create({
            data: {
              tenantId: rsvp.tenantId,
              projectId,
              guestId: guest.id,
              attendanceStatus: rsvp.attendanceStatus,
              attendeeCount: rsvp.attendeeCount,
              guestCategory: rsvp.guestCategory ?? null,
              mealPreference: rsvp.mealPreference ?? null,
              dietaryRestrictions: rsvp.dietaryRestrictions ?? null,
              notes: rsvp.notes ?? null,
              consentAccepted: rsvp.consentAccepted,
              customAnswers: rsvp.customAnswers ?? {},
            },
          });
        });
        return { id: response.id, projectId, ...rsvp };
      } finally {
        await prisma.$disconnect();
      }
    },
    async getRSVPAnalytics(projectId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const guestCount = await prisma.guest.count({ where: { projectId } });
        const responses = await prisma.guestRSVP.findMany({
          where: { projectId },
          select: { attendanceStatus: true, attendeeCount: true },
        });
        const attending = responses.filter((item) => item.attendanceStatus === "ATTENDING");
        return {
          projectId,
          totalInvited: guestCount,
          totalResponses: responses.length,
          attending: attending.length,
          declined: responses.filter((item) => item.attendanceStatus === "NOT_ATTENDING").length,
          pending: responses.filter((item) => item.attendanceStatus === "MAYBE").length,
          accompanyingGuests: attending.reduce(
            (sum, item) => sum + Math.max(0, item.attendeeCount - 1),
            0,
          ),
          expectedAttendance: attending.reduce((sum, item) => sum + item.attendeeCount, 0),
          responseRate: guestCount === 0 ? 0 : Math.round((responses.length / guestCount) * 100),
        };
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
  const envelopes = new Map();
  const rsvps = new Map();
  const guests = new Map();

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
      const envelope = envelopes.get(projectId);
      const publication = {
        projectId,
        configuration: structuredClone(draft.configuration),
        envelope: envelope ? structuredClone(envelope.configuration) : null,
        publishedAt: new Date(),
      };
      published.set(projectId, publication);
      return publication;
    },
    async getPublished(projectId) {
      return published.get(projectId) ?? null;
    },
    async createPreview(projectId, configuration, envelope) {
      const token = randomUUID();
      const preview = {
        token,
        projectId,
        configuration: structuredClone(configuration),
        envelope: envelope ? structuredClone(envelope) : null,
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
    async saveEnvelope(projectId, configuration) {
      const envelope = { projectId, configuration, updatedAt: new Date() };
      envelopes.set(projectId, envelope);
      return envelope;
    },
    async getEnvelope(projectId) {
      return envelopes.get(projectId) ?? null;
    },
    async saveRSVP(projectId, rsvp) {
      if (rsvp.mode === "preview") {
        return { id: `preview-${randomUUID()}`, projectId, ...rsvp };
      }
      const records = rsvps.get(projectId) ?? [];
      records.push({ id: `rsvp-${records.length + 1}`, projectId, ...rsvp });
      rsvps.set(projectId, records);
      return records.at(-1);
    },
    async getRSVPAnalytics(projectId) {
      const records = rsvps.get(projectId) ?? [];
      const attending = records.filter((item) => item.attendanceStatus === "ATTENDING");
      const invited = records.length;
      return {
        projectId,
        totalInvited: invited,
        totalResponses: records.length,
        attending: attending.length,
        declined: records.filter((item) => item.attendanceStatus === "NOT_ATTENDING").length,
        pending: records.filter((item) => item.attendanceStatus === "MAYBE").length,
        accompanyingGuests: attending.reduce(
          (sum, item) => sum + Math.max(0, item.attendeeCount - 1),
          0,
        ),
        expectedAttendance: attending.reduce((sum, item) => sum + item.attendeeCount, 0),
        responseRate: invited === 0 ? 0 : 100,
      };
    },
    async listGuests(projectId, filters = {}) {
      return [...guests.values()].filter((guest) => {
        if (guest.projectId !== projectId) return false;
        if (filters.attendanceStatus && guest.attendanceStatus !== filters.attendanceStatus) return false;
        if (filters.search && !guest.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
        return true;
      });
    },
    async createGuest(projectId, guest) {
      const record = {
        id: `guest-${guests.size + 1}`,
        projectId,
        tenantId: guest.tenantId,
        name: guest.name,
        phone: guest.phone ?? null,
        email: guest.email ?? null,
        category: guest.category ?? null,
        attendanceStatus: guest.attendanceStatus ?? "PENDING",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      guests.set(record.id, record);
      return record;
    },
    async updateGuest(projectId, guestId, changes) {
      const guest = guests.get(guestId);
      if (!guest || guest.projectId !== projectId) return null;
      const updated = { ...guest, ...changes, updatedAt: new Date() };
      guests.set(guestId, updated);
      return updated;
    },
    async deleteGuest(projectId, guestId) {
      const guest = guests.get(guestId);
      if (!guest || guest.projectId !== projectId) return false;
      guests.delete(guestId);
      return true;
    },
    async importGuests(projectId, tenantId, guestRows) {
      const accepted = [];
      const conflicts = [];
      for (const row of guestRows) {
        const validation = guestSchema.safeParse(row);
        if (!validation.success) {
          conflicts.push({ guest: row, reason: "INVALID_GUEST" });
          continue;
        }
        const duplicate = [...guests.values()].find((guest) =>
          guest.projectId === projectId &&
          ((validation.data.email && guest.email === validation.data.email) ||
            (validation.data.phone && guest.phone === validation.data.phone)),
        );
        if (duplicate) {
          conflicts.push({ guest: validation.data.name, reason: "DUPLICATE" });
          continue;
        }
        accepted.push(await this.createGuest(projectId, {
          ...validation.data,
          tenantId,
        }));
      }
      return { imported: accepted.length, conflicts };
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

  app.get("/api/v1/envelopes/templates", (_request, response) => {
    response.status(200).json({ templates: envelopeTemplates });
  });

  app.post("/api/v1/public/projects/:projectId/rsvp", async (request, response) => {
    const validation = rsvpSchema.safeParse(request.body);
    if (!validation.success) {
      response.status(400).json({
        error: {
          code: "INVALID_RSVP",
          message: "RSVP submission is invalid",
          issues: validation.error.issues.map((issue) => ({
            path: issue.path,
            message: issue.message,
          })),
        },
      });
      return;
    }

    const project = await repository.findProject(request.params.projectId);
    if (!project) {
      response.status(404).json({
        error: { code: "PROJECT_NOT_FOUND", message: "Wedding project not found" },
      });
      return;
    }

    if (repository.getPublished) {
      const publication = await repository.getPublished(project.id);
      if (!publication) {
        response.status(404).json({
          error: { code: "NOT_PUBLISHED", message: "Wedding project is not published" },
        });
        return;
      }
    }

    const rsvp = validation.data;
    if (!repository.saveRSVP) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "RSVP persistence is unavailable" },
      });
      return;
    }

    const saved = await repository.saveRSVP(project.id, {
      ...rsvp,
      tenantId: project.tenantId,
    });
    response.status(201).json({
      id: saved.id,
      isPreview: false,
    });
  });

  app.get("/api/v1/projects/:projectId/rsvp-analytics", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    if (!repository.getRSVPAnalytics) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "RSVP analytics is unavailable" },
      });
      return;
    }
    const analytics = await repository.getRSVPAnalytics(access.project.id);
    response.status(200).json(analytics);
  });

  app.get("/api/v1/projects/:projectId/guests", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    const statusValidation = guestStatusFilterSchema.safeParse(
      request.query.attendanceStatus,
    );
    if (!statusValidation.success) {
      response.status(400).json({
        error: { code: "INVALID_ATTENDANCE_STATUS", message: "Attendance filter is invalid" },
      });
      return;
    }
    if (!repository.listGuests) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Guest roster persistence is unavailable" },
      });
      return;
    }
    const guests = await repository.listGuests(access.project.id, {
      search: request.query.search,
      attendanceStatus: statusValidation.data,
    });
    response.status(200).json({ guests });
  });

  app.post("/api/v1/projects/:projectId/guests", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    const validation = guestSchema.safeParse(request.body);
    if (!validation.success) {
      response.status(400).json({
        error: { code: "INVALID_GUEST", message: "Guest data is invalid" },
      });
      return;
    }
    if (!repository.createGuest) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Guest roster persistence is unavailable" },
      });
      return;
    }
    const guest = await repository.createGuest(access.project.id, {
      ...validation.data,
      tenantId: access.project.tenantId,
    });
    response.status(201).json({ guest });
  });

  app.patch("/api/v1/projects/:projectId/guests/:guestId", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    const validation = guestSchema.partial().safeParse(request.body);
    if (!validation.success) {
      response.status(400).json({
        error: { code: "INVALID_GUEST", message: "Guest data is invalid" },
      });
      return;
    }
    if (!repository.updateGuest) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Guest roster persistence is unavailable" },
      });
      return;
    }
    const guest = await repository.updateGuest(
      access.project.id,
      request.params.guestId,
      validation.data,
    );
    if (!guest) {
      response.status(404).json({
        error: { code: "GUEST_NOT_FOUND", message: "Guest not found" },
      });
      return;
    }
    response.status(200).json({ guest });
  });

  app.delete("/api/v1/projects/:projectId/guests/:guestId", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    if (!repository.deleteGuest) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Guest roster persistence is unavailable" },
      });
      return;
    }
    const deleted = await repository.deleteGuest(access.project.id, request.params.guestId);
    if (!deleted) {
      response.status(404).json({
        error: { code: "GUEST_NOT_FOUND", message: "Guest not found" },
      });
      return;
    }
    response.status(204).send();
  });

  app.post("/api/v1/projects/:projectId/guests/import", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    if (!Array.isArray(request.body?.guests)) {
      response.status(400).json({
        error: { code: "INVALID_IMPORT", message: "Guests array is required" },
      });
      return;
    }
    if (!repository.importGuests) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Guest import is unavailable" },
      });
      return;
    }
    const result = await repository.importGuests(access.project.id, access.project.tenantId, request.body.guests);
    response.status(200).json(result);
  });

  app.get("/api/v1/projects/:projectId/guests/export", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    const statusValidation = guestStatusFilterSchema.safeParse(
      request.query.attendanceStatus,
    );
    if (!statusValidation.success) {
      response.status(400).json({
        error: { code: "INVALID_ATTENDANCE_STATUS", message: "Attendance filter is invalid" },
      });
      return;
    }
    if (!repository.listGuests) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Guest export is unavailable" },
      });
      return;
    }
    const guests = await repository.listGuests(access.project.id, {
      search: request.query.search,
      attendanceStatus: statusValidation.data,
    });
    const columns = ["id", "name", "phone", "email", "category", "attendanceStatus"];
    const escapeCsv = (value) => {
      const text = value === null || value === undefined ? "" : String(value);
      const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
      return /[",\n]/.test(safeText)
        ? `"${safeText.replace(/"/g, '""')}"`
        : safeText;
    };
    const csv = [
      columns.join(","),
      ...guests.map((guest) => columns.map((column) => escapeCsv(guest[column])).join(",")),
    ].join("\n");
    if (request.query.format === "xlsx") {
      const xmlRows = [
        '<?xml version="1.0"?>',
        '<?mso-application progid="Excel.Sheet"?>',
        '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
        '<Worksheet ss:Name="Guests">',
        "<Table>",
        "<Row>",
        ...columns.map((column) => `<Cell><Data ss:Type="String">${escapeCsv(column)}</Data></Cell>`),
        "</Row>",
        ...guests.map((guest) => [
          "<Row>",
          ...columns.map((column) =>
            `<Cell><Data ss:Type="String">${escapeCsv(guest[column]).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</Data></Cell>`,
          ),
          "</Row>",
        ].join("")),
        "</Table>",
        "</Worksheet>",
        "</Workbook>",
      ].join("");
      response.setHeader(
        "Content-Type",
        "application/vnd.ms-excel",
      );
      response.setHeader("Content-Disposition", "attachment; filename=guests.xls");
      response.status(200).send(xmlRows);
      return;
    }
    response.setHeader("Content-Type", "text/csv; charset=utf-8");
    response.setHeader("Content-Disposition", "attachment; filename=guests.csv");
    response.status(200).send(csv);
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

  app.put("/api/v1/projects/:projectId/envelope", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    const validation = envelopeConfigurationSchema.safeParse(request.body);
    if (!validation.success) {
      response.status(400).json({
        error: {
          code: "INVALID_ENVELOPE",
          message: "Envelope configuration is invalid",
          issues: validation.error.issues.map((issue) => ({
            path: issue.path,
            message: issue.message,
          })),
        },
      });
      return;
    }
    if (!repository.saveEnvelope) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Envelope persistence is unavailable" },
      });
      return;
    }
    const envelope = await repository.saveEnvelope(access.project.id, validation.data);
    response.status(200).json({
      projectId: access.project.id,
      configuration: envelope.configuration,
      updatedAt: envelope.updatedAt,
    });
  });

  app.get("/api/v1/projects/:projectId/envelope", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    if (!repository.getEnvelope) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Envelope persistence is unavailable" },
      });
      return;
    }
    const envelope = await repository.getEnvelope(access.project.id);
    if (!envelope) {
      response.status(404).json({
        error: { code: "ENVELOPE_NOT_FOUND", message: "Envelope configuration not found" },
      });
      return;
    }
    response.status(200).json({
      projectId: envelope.projectId,
      configuration: envelope.configuration,
      updatedAt: envelope.updatedAt,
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
    const envelope = repository.getEnvelope
      ? await repository.getEnvelope(access.project.id)
      : null;
    const preview = await repository.createPreview(
      access.project.id,
      draft.configuration,
      envelope?.configuration ?? null,
    );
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
      envelope: preview.envelope ?? null,
      expiresAt: preview.expiresAt,
    });
  });

  app.post("/api/v1/preview/:token/rsvp", async (request, response) => {
    const validation = rsvpSchema.safeParse(request.body);
    if (!validation.success) {
      response.status(400).json({
        error: {
          code: "INVALID_RSVP",
          message: "Preview RSVP submission is invalid",
        },
      });
      return;
    }
    if (!repository.getPreview) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Preview persistence is unavailable" },
      });
      return;
    }
    const preview = await repository.getPreview(request.params.token);
    if (!preview) {
      response.status(404).json({
        error: { code: "PREVIEW_NOT_FOUND", message: "Preview is expired or unavailable" },
      });
      return;
    }
    const previewResponse = await repository.saveRSVP(preview.projectId, {
      ...validation.data,
      mode: "preview",
    });
    response.status(201).json({
      id: previewResponse.id,
      isPreview: true,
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
      envelope: publication.envelope ?? null,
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
