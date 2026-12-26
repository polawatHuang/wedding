import cors from "cors";
import express from "express";
import helmet from "helmet";
import { verifySessionToken } from "./auth.js";
import { createHash, randomBytes, randomUUID } from "node:crypto";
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

const customRSVPAnswersSchema = z
  .record(
    z.string().trim().min(1).max(80),
    z.string().trim().max(1000),
  )
  .refine((answers) => Object.keys(answers).length <= 20);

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
  customAnswers: customRSVPAnswersSchema.optional(),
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
const qrValidationSchema = z.object({
  qrToken: z.string().trim().min(16).max(256),
}).strict();
const checkInSchema = z.object({
  guestId: z.string().trim().min(1).optional(),
  qrToken: z.string().trim().min(16).max(256).optional(),
  override: z.boolean().default(false),
  overrideReason: z.string().trim().min(1).max(191).optional(),
}).strict().refine((value) => Boolean(value.guestId || value.qrToken));
const checkInSearchSchema = z.string().trim().min(1).max(191);

function summarizeRSVPAnalytics(projectId, totalInvited, responses) {
  const attending = responses.filter(
    (response) => response.attendanceStatus === "ATTENDING",
  );
  const declined = responses.filter(
    (response) => response.attendanceStatus === "NOT_ATTENDING",
  );
  const pending = responses.filter(
    (response) => response.attendanceStatus === "MAYBE",
  );
  const categories = new Map();
  const dailyResponses = new Map();
  for (const response of responses) {
    const category = response.guestCategory || "Uncategorized";
    categories.set(category, (categories.get(category) ?? 0) + 1);
    const submittedAt = new Date(response.submittedAt);
    const date = submittedAt.toISOString().slice(0, 10);
    dailyResponses.set(date, (dailyResponses.get(date) ?? 0) + 1);
  }

  return {
    projectId,
    totalInvited,
    totalResponses: responses.length,
    attending: attending.length,
    declined: declined.length,
    pending: pending.length,
    accompanyingGuests: attending.reduce(
      (sum, response) => sum + Math.max(0, response.attendeeCount - 1),
      0,
    ),
    expectedAttendance: attending.reduce(
      (sum, response) => sum + response.attendeeCount,
      0,
    ),
    checkedIn: responses.filter((response) => response.checkedIn).length,
    notCheckedIn: responses.filter((response) => !response.checkedIn).length,
    responseRate:
      totalInvited === 0
        ? 0
        : Math.round((responses.length / totalInvited) * 100),
    categoryBreakdown: [...categories].map(([category, count]) => ({
      category,
      count,
    })),
    dailyResponses: [...dailyResponses]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, count]) => ({ date, count })),
    responseRecords: [...responses]
      .sort(
        (left, right) =>
          new Date(right.submittedAt) - new Date(left.submittedAt),
      )
      .slice(0, 100)
      .map((response) => ({
      submittedAt: response.submittedAt,
      attendanceStatus: response.attendanceStatus,
      attendeeCount: response.attendeeCount,
      guestCategory: response.guestCategory ?? null,
      invitationSource: response.invitationSource,
      checkedIn: Boolean(response.checkedIn),
      })),
  };
}

function hashQrToken(qrToken) {
  return createHash("sha256").update(qrToken).digest("hex");
}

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
    async listPreviewVersions(projectId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        return await prisma.previewVersion.findMany({
          where: { projectId },
          orderBy: { createdAt: "desc" },
          select: { id: true, createdAt: true, expiresAt: true },
        });
      } finally {
        await prisma.$disconnect();
      }
    },
    async restorePreview(projectId, previewId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        return await prisma.$transaction(async (transaction) => {
          const preview = await transaction.previewVersion.findFirst({
            where: { id: previewId, projectId },
          });
          if (!preview) return null;

          const content = await transaction.weddingProjectContent.upsert({
            where: { projectId },
            create: { projectId, draft: preview.configuration },
            update: { draft: preview.configuration },
          });
          if (preview.envelope === null) {
            await transaction.envelopeConfiguration.deleteMany({
              where: { projectId },
            });
          } else {
            await transaction.envelopeConfiguration.upsert({
              where: { projectId },
              create: { projectId, configuration: preview.envelope },
              update: { configuration: preview.envelope },
            });
          }
          return {
            projectId,
            configuration: content.draft,
            envelope: preview.envelope,
            updatedAt: content.updatedAt,
          };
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
    async createInvitation(projectId, guestId, tenantId, tokenHash) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        return await prisma.$transaction(async (transaction) => {
          const guest = await transaction.guest.findFirst({
            where: { id: guestId, projectId, tenantId },
            select: { id: true },
          });
          if (!guest) return null;

          return transaction.guestInvitation.upsert({
            where: { projectId_guestId: { projectId, guestId } },
            create: { tenantId, projectId, guestId, tokenHash },
            update: { tenantId, tokenHash, createdAt: new Date(), revokedAt: null },
            select: { id: true, projectId: true, guestId: true, createdAt: true },
          });
        });
      } finally {
        await prisma.$disconnect();
      }
    },
    async validateInvitation(tokenHash) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const invitation = await prisma.guestInvitation.findFirst({
          where: { tokenHash, revokedAt: null },
          select: {
            id: true,
            projectId: true,
            guestId: true,
            guest: { select: { name: true } },
          },
        });
        if (!invitation) return null;

        const checkIn = await prisma.guestCheckIn.findUnique({
          where: {
            projectId_guestId: {
              projectId: invitation.projectId,
              guestId: invitation.guestId,
            },
          },
          select: { id: true },
        });
        return {
          invitationId: invitation.id,
          projectId: invitation.projectId,
          guestId: invitation.guestId,
          guestName: invitation.guest.name,
          alreadyCheckedIn: Boolean(checkIn),
        };
      } finally {
        await prisma.$disconnect();
      }
    },
    async listCheckInGuests(projectId, search) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const guests = await prisma.guest.findMany({
          where: { projectId, name: { contains: search } },
          orderBy: { name: "asc" },
          select: {
            id: true,
            name: true,
            checkIns: { select: { checkedInAt: true } },
          },
        });
        return guests.map((guest) => ({
          id: guest.id,
          name: guest.name,
          alreadyCheckedIn: guest.checkIns.length > 0,
          checkedInAt: guest.checkIns[0]?.checkedInAt ?? null,
        }));
      } finally {
        await prisma.$disconnect();
      }
    },
    async confirmCheckIn(projectId, guestId, options) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      const recordAudit = (transaction, guest, checkIn, action, reason = null) =>
        transaction.guestCheckInAudit.create({
          data: {
            tenantId: guest.tenantId,
            projectId,
            guestId,
            guestCheckInId: checkIn.id,
            action,
            actorUserId: options.actor.userId ?? null,
            actorRole: options.actor.role,
            reason,
          },
        });

      try {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            return await prisma.$transaction(async (transaction) => {
              const guest = await transaction.guest.findFirst({
                where: { id: guestId, projectId },
                select: { id: true, tenantId: true },
              });
              if (!guest) return { status: "GUEST_NOT_FOUND" };

              if (options.invitationId) {
                const invitation = await transaction.guestInvitation.findFirst({
                  where: {
                    id: options.invitationId,
                    projectId,
                    guestId,
                    revokedAt: null,
                  },
                  select: { id: true },
                });
                if (!invitation) return { status: "INVALID_INVITATION" };
              }

              const existing = await transaction.guestCheckIn.findUnique({
                where: { projectId_guestId: { projectId, guestId } },
              });
              if (existing && !options.override) {
                await recordAudit(
                  transaction,
                  guest,
                  existing,
                  "DUPLICATE_REJECTED",
                );
                return { status: "DUPLICATE" };
              }

              if (existing) {
                const checkedInAt = new Date();
                const updated = await transaction.guestCheckIn.update({
                  where: { id: existing.id },
                  data: {
                    checkedInAt,
                    checkedInByUserId: options.actor.userId ?? null,
                    checkedInByRole: options.actor.role,
                  },
                  select: { checkedInAt: true },
                });
                await recordAudit(
                  transaction,
                  guest,
                  existing,
                  "OVERRIDE",
                  options.overrideReason ?? null,
                );
                return {
                  status: "CHECKED_IN",
                  projectId,
                  guestId,
                  override: true,
                  checkedInAt: updated.checkedInAt,
                };
              }

              const checkIn = await transaction.guestCheckIn.create({
                data: {
                  tenantId: guest.tenantId,
                  projectId,
                  guestId,
                  checkedInByUserId: options.actor.userId ?? null,
                  checkedInByRole: options.actor.role,
                },
                select: { id: true, checkedInAt: true },
              });
              await recordAudit(transaction, guest, checkIn, "CHECKED_IN");
              return {
                status: "CHECKED_IN",
                projectId,
                guestId,
                override: false,
                checkedInAt: checkIn.checkedInAt,
              };
            });
          } catch (error) {
            if (error?.code !== "P2002" || attempt === 1) throw error;
          }
        }
        throw new Error("Check-in transaction did not return a result");
      } finally {
        await prisma.$disconnect();
      }
    },
    async getCheckInStats(projectId) {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const [
          totalGuests,
          checkedInGuests,
          checkInEvents,
          duplicatesRejected,
          overrides,
        ] = await Promise.all([
          prisma.guest.count({ where: { projectId } }),
          prisma.guestCheckIn.count({ where: { projectId } }),
          prisma.guestCheckInAudit.count({
            where: { projectId, action: { in: ["CHECKED_IN", "OVERRIDE"] } },
          }),
          prisma.guestCheckInAudit.count({
            where: { projectId, action: "DUPLICATE_REJECTED" },
          }),
          prisma.guestCheckInAudit.count({ where: { projectId, action: "OVERRIDE" } }),
        ]);
        return {
          projectId,
          totalGuests,
          checkedIn: checkInEvents,
          checkedInGuests,
          pending: totalGuests - checkedInGuests,
          duplicatesRejected,
          overrides,
        };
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
              category: rsvp.guestCategory ?? null,
              attendanceStatus: rsvp.attendanceStatus,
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
              invitationSource: rsvp.invitationSource,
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
          orderBy: { submittedAt: "desc" },
          select: {
            attendanceStatus: true,
            attendeeCount: true,
            guestCategory: true,
            invitationSource: true,
            submittedAt: true,
            guest: {
              select: {
                checkIns: { select: { id: true } },
              },
            },
          },
        });
        return summarizeRSVPAnalytics(
          projectId,
          guestCount,
          responses.map((response) => ({
            ...response,
            checkedIn: response.guest.checkIns.length > 0,
          })),
        );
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
  const qrInvitations = new Map();
  const checkIns = new Map();
  const checkInAudits = [];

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
        id: randomUUID(),
        token,
        projectId,
        configuration: structuredClone(configuration),
        envelope: envelope ? structuredClone(envelope) : null,
        createdAt: new Date(),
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
    async listPreviewVersions(projectId) {
      return [...previews.values()]
        .filter((preview) => preview.projectId === projectId)
        .sort((left, right) => right.createdAt - left.createdAt)
        .map(({ id, createdAt, expiresAt }) => ({ id, createdAt, expiresAt }));
    },
    async restorePreview(projectId, previewId) {
      const preview = [...previews.values()].find(
        (version) =>
          version.projectId === projectId && version.id === previewId,
      );
      if (!preview) return null;
      const draft = {
        projectId,
        configuration: structuredClone(preview.configuration),
        updatedAt: new Date(),
      };
      drafts.set(projectId, draft);
      if (preview.envelope) {
        envelopes.set(projectId, {
          projectId,
          configuration: structuredClone(preview.envelope),
          updatedAt: new Date(),
        });
      } else {
        envelopes.delete(projectId);
      }
      return {
        projectId,
        configuration: draft.configuration,
        envelope: preview.envelope ? structuredClone(preview.envelope) : null,
        updatedAt: draft.updatedAt,
      };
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
      const guestId = randomUUID();
      guests.set(guestId, {
        id: guestId,
        projectId,
        tenantId: rsvp.tenantId,
        name: rsvp.guestName,
        phone: rsvp.phone ?? null,
        email: rsvp.email ?? null,
        category: rsvp.guestCategory ?? null,
        attendanceStatus: rsvp.attendanceStatus,
      });
      records.push({
        id: `rsvp-${records.length + 1}`,
        projectId,
        guestId,
        submittedAt: new Date(),
        checkedIn: checkIns.has(`${projectId}:${guestId}`),
        ...rsvp,
      });
      rsvps.set(projectId, records);
      return records.at(-1);
    },
    async getRSVPAnalytics(projectId) {
      const records = rsvps.get(projectId) ?? [];
      const invited = [...guests.values()].filter(
        (guest) => guest.projectId === projectId,
      ).length;
      return summarizeRSVPAnalytics(
        projectId,
        invited,
        records.map((record) => ({
          ...record,
          checkedIn: checkIns.has(`${projectId}:${record.guestId}`),
        })),
      );
    },
    async listGuests(projectId, filters = {}) {
      return [...guests.values()].filter((guest) => {
        if (guest.projectId !== projectId) return false;
        if (filters.attendanceStatus && guest.attendanceStatus !== filters.attendanceStatus) return false;
        if (filters.search && !guest.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
        return true;
      });
    },
    async createInvitation(projectId, guestId, tenantId, tokenHash) {
      const guest = guests.get(guestId);
      if (!guest || guest.projectId !== projectId || guest.tenantId !== tenantId) return null;
      const revokedAt = new Date();
      for (const invitation of qrInvitations.values()) {
        if (invitation.projectId === projectId && invitation.guestId === guestId) {
          invitation.revokedAt = revokedAt;
        }
      }
      const invitation = {
        id: randomUUID(),
        tenantId,
        projectId,
        guestId,
        tokenHash,
        createdAt: new Date(),
        revokedAt: null,
      };
      qrInvitations.set(tokenHash, invitation);
      return {
        id: invitation.id,
        projectId,
        guestId,
        createdAt: invitation.createdAt,
      };
    },
    async validateInvitation(tokenHash) {
      const invitation = qrInvitations.get(tokenHash);
      if (!invitation || invitation.revokedAt) return null;
      const guest = guests.get(invitation.guestId);
      if (!guest) return null;
      return {
        invitationId: invitation.id,
        projectId: invitation.projectId,
        guestId: invitation.guestId,
        guestName: guest.name,
        alreadyCheckedIn: checkIns.has(`${invitation.projectId}:${invitation.guestId}`),
      };
    },
    async listCheckInGuests(projectId, search) {
      return [...guests.values()]
        .filter((guest) =>
          guest.projectId === projectId &&
          guest.name.toLowerCase().includes(search.toLowerCase()),
        )
        .map((guest) => {
          const checkIn = checkIns.get(`${projectId}:${guest.id}`);
          return {
            id: guest.id,
            name: guest.name,
            alreadyCheckedIn: Boolean(checkIn),
            checkedInAt: checkIn?.checkedInAt ?? null,
          };
        });
    },
    async confirmCheckIn(projectId, guestId, options) {
      const guest = guests.get(guestId);
      if (!guest || guest.projectId !== projectId) return { status: "GUEST_NOT_FOUND" };
      if (options.invitationId) {
        const invitation = [...qrInvitations.values()].find((item) =>
          item.id === options.invitationId &&
          item.projectId === projectId &&
          item.guestId === guestId &&
          !item.revokedAt,
        );
        if (!invitation) return { status: "INVALID_INVITATION" };
      }

      const key = `${projectId}:${guestId}`;
      const existing = checkIns.get(key);
      if (existing && !options.override) {
        checkInAudits.push({
          projectId,
          guestId,
          action: "DUPLICATE_REJECTED",
          actorUserId: options.actor.userId ?? null,
          actorRole: options.actor.role,
          createdAt: new Date(),
        });
        return { status: "DUPLICATE" };
      }

      const checkedInAt = new Date();
      checkIns.set(key, {
        projectId,
        guestId,
        checkedInAt,
        checkedInByUserId: options.actor.userId ?? null,
        checkedInByRole: options.actor.role,
      });
      checkInAudits.push({
        projectId,
        guestId,
        action: existing ? "OVERRIDE" : "CHECKED_IN",
        actorUserId: options.actor.userId ?? null,
        actorRole: options.actor.role,
        reason: existing ? options.overrideReason ?? null : null,
        createdAt: new Date(),
      });
      return {
        status: "CHECKED_IN",
        projectId,
        guestId,
        override: Boolean(existing),
        checkedInAt,
      };
    },
    async getCheckInStats(projectId) {
      const totalGuests = [...guests.values()].filter((guest) => guest.projectId === projectId).length;
      const checkedInGuests = [...checkIns.values()].filter(
        (checkIn) => checkIn.projectId === projectId,
      ).length;
      return {
        projectId,
        totalGuests,
        checkedIn: checkInAudits.filter(
          (event) =>
            event.projectId === projectId &&
            ["CHECKED_IN", "OVERRIDE"].includes(event.action),
        ).length,
        checkedInGuests,
        pending: totalGuests - checkedInGuests,
        duplicatesRejected: checkInAudits.filter(
          (event) => event.projectId === projectId && event.action === "DUPLICATE_REJECTED",
        ).length,
        overrides: checkInAudits.filter(
          (event) => event.projectId === projectId && event.action === "OVERRIDE",
        ).length,
      };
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
      for (const [tokenHash, invitation] of qrInvitations) {
        if (invitation.projectId === projectId && invitation.guestId === guestId) {
          qrInvitations.delete(tokenHash);
        }
      }
      checkIns.delete(`${projectId}:${guestId}`);
      for (let index = checkInAudits.length - 1; index >= 0; index -= 1) {
        if (checkInAudits[index].projectId === projectId && checkInAudits[index].guestId === guestId) {
          checkInAudits.splice(index, 1);
        }
      }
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
  const publishProjectEvent = options.publishProjectEvent ?? (() => {});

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

  app.post("/api/v1/public/checkin/validate", async (request, response) => {
    const validation = qrValidationSchema.safeParse(request.body);
    if (!validation.success) {
      response.status(400).json({
        error: {
          code: "INVALID_QR_TOKEN",
          message: "QR invitation token is invalid",
        },
      });
      return;
    }
    if (!repository.validateInvitation) {
      response.status(501).json({
        error: {
          code: "NOT_IMPLEMENTED",
          message: "QR invitation validation is unavailable",
        },
      });
      return;
    }

    const invitation = await repository.validateInvitation(
      hashQrToken(validation.data.qrToken),
    );
    if (!invitation) {
      response.status(404).json({
        error: {
          code: "INVALID_INVITATION",
          message: "Invitation is invalid or revoked",
        },
      });
      return;
    }
    response.status(200).json({
      guestId: invitation.guestId,
      guestName: invitation.guestName,
      projectId: invitation.projectId,
      alreadyCheckedIn: invitation.alreadyCheckedIn,
    });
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
      invitationSource: "PUBLIC",
    });
    publishProjectEvent(project.id, "rsvp-updated");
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

  app.get(
    "/api/v1/projects/:projectId/checkin/guests",
    async (request, response) => {
      const access = await authorizedProject(request, response);
      if (!access) return;
      const searchValidation = checkInSearchSchema.safeParse(
        request.query.search,
      );
      if (!searchValidation.success) {
        response.status(400).json({
          error: {
            code: "INVALID_SEARCH",
            message: "A guest name search is required",
          },
        });
        return;
      }
      if (!repository.listCheckInGuests) {
        response.status(501).json({
          error: {
            code: "NOT_IMPLEMENTED",
            message: "Check-in guest search is unavailable",
          },
        });
        return;
      }
      const guests = await repository.listCheckInGuests(
        access.project.id,
        searchValidation.data,
      );
      response.status(200).json({ guests });
    },
  );

  app.post(
    "/api/v1/projects/:projectId/guests/:guestId/invitation",
    async (request, response) => {
      const access = await authorizedProject(request, response);
      if (!access) return;
      if (!["PLATFORM_ADMIN", "TENANT_OWNER"].includes(access.principal.role)) {
        response.status(403).json({
          error: {
            code: "FORBIDDEN",
            message: "Only a project owner can issue guest invitations",
          },
        });
        return;
      }
      if (!repository.createInvitation) {
        response.status(501).json({
          error: {
            code: "NOT_IMPLEMENTED",
            message: "Guest invitation issuance is unavailable",
          },
        });
        return;
      }

      const qrToken = randomBytes(32).toString("base64url");
      const invitation = await repository.createInvitation(
        access.project.id,
        request.params.guestId,
        access.project.tenantId,
        hashQrToken(qrToken),
      );
      if (!invitation) {
        response.status(404).json({
          error: { code: "GUEST_NOT_FOUND", message: "Guest not found" },
        });
        return;
      }
      response.status(201).json({
        id: invitation.id,
        guestId: invitation.guestId,
        qrToken,
        createdAt: invitation.createdAt,
      });
    },
  );

  app.post("/api/v1/projects/:projectId/checkin", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    const validation = checkInSchema.safeParse(request.body);
    if (!validation.success) {
      response.status(400).json({
        error: {
          code: "INVALID_CHECK_IN",
          message: "Check-in request is invalid",
        },
      });
      return;
    }
    if (
      validation.data.override &&
      !["PLATFORM_ADMIN", "TENANT_OWNER"].includes(access.principal.role)
    ) {
      response.status(403).json({
        error: {
          code: "OVERRIDE_FORBIDDEN",
          message: "Check-in override requires project owner access",
        },
      });
      return;
    }
    if (validation.data.override && !access.principal.userId) {
      response.status(403).json({
        error: {
          code: "OVERRIDE_IDENTITY_REQUIRED",
          message: "Check-in override requires an identified user session",
        },
      });
      return;
    }
    if (!repository.confirmCheckIn) {
      response.status(501).json({
        error: {
          code: "NOT_IMPLEMENTED",
          message: "Check-in confirmation is unavailable",
        },
      });
      return;
    }

    let guestId = validation.data.guestId;
    let invitationId;
    if (validation.data.qrToken) {
      if (!repository.validateInvitation) {
        response.status(501).json({
          error: {
            code: "NOT_IMPLEMENTED",
            message: "QR invitation validation is unavailable",
          },
        });
        return;
      }
      const invitation = await repository.validateInvitation(
        hashQrToken(validation.data.qrToken),
      );
      if (!invitation || invitation.projectId !== access.project.id) {
        response.status(404).json({
          error: {
            code: "INVALID_INVITATION",
            message: "Invitation is invalid or revoked",
          },
        });
        return;
      }
      if (guestId && guestId !== invitation.guestId) {
        response.status(400).json({
          error: {
            code: "INVITATION_GUEST_MISMATCH",
            message: "Invitation does not match the selected guest",
          },
        });
        return;
      }
      guestId = invitation.guestId;
      invitationId = invitation.invitationId;
    }

    const result = await repository.confirmCheckIn(access.project.id, guestId, {
      invitationId,
      override: validation.data.override,
      overrideReason: validation.data.overrideReason,
      actor: access.principal,
    });
    if (result.status === "GUEST_NOT_FOUND") {
      response.status(404).json({
        error: { code: "GUEST_NOT_FOUND", message: "Guest not found" },
      });
      return;
    }
    if (result.status === "INVALID_INVITATION") {
      response.status(404).json({
        error: {
          code: "INVALID_INVITATION",
          message: "Invitation is invalid or revoked",
        },
      });
      return;
    }
    if (result.status === "DUPLICATE") {
      response.status(409).json({
        error: {
          code: "DUPLICATE_CHECK_IN",
          message: "Guest has already checked in",
        },
      });
      return;
    }
    if (result.status !== "CHECKED_IN") {
      response.status(500).json({
        error: {
          code: "CHECK_IN_FAILED",
          message: "Check-in could not be confirmed",
        },
      });
      return;
    }
    publishProjectEvent(access.project.id, "checkin-updated");
    response.status(200).json(result);
  });

  app.get(
    "/api/v1/projects/:projectId/checkin/stats",
    async (request, response) => {
      const access = await authorizedProject(request, response);
      if (!access) return;
      if (!repository.getCheckInStats) {
        response.status(501).json({
          error: {
            code: "NOT_IMPLEMENTED",
            message: "Check-in statistics are unavailable",
          },
        });
        return;
      }
      const stats = await repository.getCheckInStats(access.project.id);
      response.status(200).json(stats);
    },
  );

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
    publishProjectEvent(access.project.id, "guest-updated");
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
    publishProjectEvent(access.project.id, "guest-updated");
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
    publishProjectEvent(access.project.id, "guest-updated");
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
    if (result.imported > 0) publishProjectEvent(access.project.id, "guest-updated");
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

  app.locals.authorizeLiveProject = async (projectId, token) => {
    const principal = verifySessionToken(token);
    if (
      !principal ||
      !["PLATFORM_ADMIN", "TENANT_OWNER", "TENANT_STAFF"].includes(principal.role)
    ) {
      return false;
    }
    const project = await repository.findProject(projectId);
    return Boolean(
      project &&
      (principal.role === "PLATFORM_ADMIN" || principal.tenantId === project.tenantId),
    );
  };

  app.get("/api/v1/projects/:projectId/configuration", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    const draft = await repository.getDraft(access.project.id);
    response.status(200).json({
      projectId: access.project.id,
      configuration: draft?.configuration ?? null,
      updatedAt: draft?.updatedAt ?? null,
    });
  });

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

  app.get("/api/v1/projects/:projectId/previews", async (request, response) => {
    const access = await authorizedProject(request, response);
    if (!access) return;
    if (!repository.listPreviewVersions) {
      response.status(501).json({
        error: { code: "NOT_IMPLEMENTED", message: "Preview history is unavailable" },
      });
      return;
    }
    const versions = await repository.listPreviewVersions(access.project.id);
    response.status(200).json({ projectId: access.project.id, versions });
  });

  app.post(
    "/api/v1/projects/:projectId/previews/:previewId/restore",
    async (request, response) => {
      const access = await authorizedProject(request, response);
      if (!access) return;
      if (!repository.restorePreview) {
        response.status(501).json({
          error: { code: "NOT_IMPLEMENTED", message: "Preview restore is unavailable" },
        });
        return;
      }
      const restored = await repository.restorePreview(
        access.project.id,
        request.params.previewId,
      );
      if (!restored) {
        response.status(404).json({
          error: { code: "PREVIEW_VERSION_NOT_FOUND", message: "Preview version not found" },
        });
        return;
      }
      response.status(200).json(restored);
    },
  );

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
