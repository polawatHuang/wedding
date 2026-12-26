import { createServer } from "node:http";
import request from "supertest";
import { describe, expect, it } from "vitest";
import WebSocket from "ws";
import { createApp } from "./app.js";
import { signSessionToken } from "./auth.js";
import { createLiveUpdateHub } from "./live-updates.js";

const testProject = {
  id: "project-1",
  tenantId: "tenant-1",
  name: "Aom & Polawat",
  status: "DRAFT",
};

function createProjectRepository() {
  let draft = null;
  let published = null;
  let envelope = null;
  const previewSessions = new Map();

  return {
    async findProject(projectId) {
      return projectId === testProject.id ? testProject : null;
    },
    async getDraft(projectId) {
      return projectId === testProject.id ? draft : null;
    },
    async saveDraft(projectId, configuration) {
      draft = {
        projectId,
        configuration,
        updatedAt: new Date("2026-12-24T09:00:00Z"),
      };
      return draft;
    },
    async publish(projectId) {
      if (!draft) {
        return null;
      }
      published = {
        projectId,
        configuration: structuredClone(draft.configuration),
        publishedAt: new Date("2026-12-24T09:05:00Z"),
      };
      return published;
    },
    async getPublished(projectId) {
      return projectId === testProject.id ? published : null;
    },
    async createPreview(projectId, configuration, envelope) {
      const token = "preview-token-123";
      previewSessions.set(token, {
        id: `preview-${previewSessions.size + 1}`,
        token,
        projectId,
        configuration: structuredClone(configuration),
        envelope: envelope ? structuredClone(envelope) : null,
        createdAt: new Date("2026-12-24T09:15:00Z"),
        expiresAt: new Date("2026-12-31T09:00:00Z"),
      });
      return previewSessions.get(token);
    },
    async listPreviewVersions(projectId) {
      return [...previewSessions.values()]
        .filter((preview) => preview.projectId === projectId)
        .sort((left, right) => right.createdAt - left.createdAt)
        .map(({ id, createdAt, expiresAt }) => ({ id, createdAt, expiresAt }));
    },
    async restorePreview(projectId, previewId) {
      const preview = [...previewSessions.values()].find(
        (version) =>
          version.projectId === projectId && version.id === previewId,
      );
      if (!preview) return null;
      draft = {
        projectId,
        configuration: structuredClone(preview.configuration),
        updatedAt: new Date("2026-12-24T09:20:00Z"),
      };
      envelope = preview.envelope
        ? {
            projectId,
            configuration: structuredClone(preview.envelope),
            updatedAt: new Date("2026-12-24T09:20:00Z"),
          }
        : null;
      return {
        projectId,
        configuration: draft.configuration,
        envelope: envelope?.configuration ?? null,
        updatedAt: draft.updatedAt,
      };
    },
    async getPreview(token) {
      return previewSessions.get(token) ?? null;
    },
    async saveEnvelope(projectId, configuration) {
      envelope = {
        projectId,
        configuration,
        updatedAt: new Date("2026-12-24T09:10:00Z"),
      };
      return envelope;
    },
    async getEnvelope(projectId) {
      return projectId === testProject.id ? envelope : null;
    },
  };
}

describe("public wedding API", () => {
  it("reports healthy startup without exposing configuration secrets", async () => {
    const response = await request(createApp()).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", service: "wedding-api" });
  });

  it("rejects protected tenant operations without authentication", async () => {
    const response = await request(createApp()).get(
      "/api/v1/projects/project-1",
    );

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: "UNAUTHENTICATED",
        message: "Authentication required",
      },
    });
  });

  it("rejects a bearer token that is not a valid session", async () => {
    const response = await request(createApp())
      .get("/api/v1/projects/project-1")
      .set("Authorization", "Bearer not-a-valid-session");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("INVALID_SESSION");
  });

  it("lets a tenant owner save, preview, and publish the wedding configuration", async () => {
    process.env.SESSION_SECRET = "test-session-secret";
    const repository = createProjectRepository();
    const app = createApp({ repository });
    const token = signSessionToken({
      tenantId: "tenant-1",
      role: "TENANT_OWNER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const authorization = `Bearer ${token}`;
    const configuration = {
      couple: { brideName: "Aom", groomName: "Polawat" },
      weddingDate: "2027-02-14",
      theme: { primaryColor: "#C7A86A", typography: "serif" },
    };

    const saved = await request(app)
      .put("/api/v1/projects/project-1/configuration")
      .set("Authorization", authorization)
      .send(configuration);

    expect(saved.status).toBe(200);
    expect(saved.body.configuration).toEqual(configuration);

    const preview = await request(app)
      .post("/api/v1/projects/project-1/preview")
      .set("Authorization", authorization);

    expect(preview.status).toBe(201);
    expect(preview.body.token).toBe("preview-token-123");

    const previewPublic = await request(app).get(
      "/api/v1/preview/preview-token-123",
    );
    expect(previewPublic.status).toBe(200);
    expect(previewPublic.body.configuration).toEqual(configuration);

    const published = await request(app)
      .post("/api/v1/projects/project-1/publish")
      .set("Authorization", authorization)
      .send({ confirmed: true });

    expect(published.status).toBe(200);
    expect(published.body.published).toBe(true);

    const publicPage = await request(app).get(
      "/api/v1/public/projects/project-1",
    );
    expect(publicPage.status).toBe(200);
    expect(publicPage.body.configuration).toEqual(configuration);
  });

  it("loads drafts and restores a complete project preview version", async () => {
    process.env.SESSION_SECRET = "test-session-secret";
    const app = createApp({ repository: createProjectRepository() });
    const token = signSessionToken({
      tenantId: "tenant-1",
      role: "TENANT_OWNER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const authorization = `Bearer ${token}`;
    const originalConfiguration = {
      couple: { brideName: "Aom", groomName: "Polawat" },
      weddingDate: "2027-02-14",
    };
    const originalEnvelope = {
      templateId: "classic-ivory",
      envelopeColor: "#EEE6D3",
      initials: "AP",
      openingAnimation: "flap-reveal",
      transitionSpeed: "medium",
      reducedMotion: false,
      soundEnabled: false,
    };

    await request(app)
      .put("/api/v1/projects/project-1/configuration")
      .set("Authorization", authorization)
      .send(originalConfiguration);
    await request(app)
      .put("/api/v1/projects/project-1/envelope")
      .set("Authorization", authorization)
      .send(originalEnvelope);
    await request(app)
      .post("/api/v1/projects/project-1/preview")
      .set("Authorization", authorization);

    const versions = await request(app)
      .get("/api/v1/projects/project-1/previews")
      .set("Authorization", authorization);
    expect(versions.status).toBe(200);
    expect(versions.body.versions).toHaveLength(1);
    expect(versions.body.versions[0]).toMatchObject({
      id: "preview-1",
      createdAt: "2026-12-24T09:15:00.000Z",
    });
    expect(versions.body.versions[0]).not.toHaveProperty("token");

    await request(app)
      .put("/api/v1/projects/project-1/configuration")
      .set("Authorization", authorization)
      .send({ couple: { brideName: "Mia", groomName: "Polawat" } });
    await request(app)
      .put("/api/v1/projects/project-1/envelope")
      .set("Authorization", authorization)
      .send({ ...originalEnvelope, templateId: "romantic-pink" });

    const restored = await request(app)
      .post("/api/v1/projects/project-1/previews/preview-1/restore")
      .set("Authorization", authorization);
    expect(restored.status).toBe(200);
    expect(restored.body.configuration).toEqual(originalConfiguration);
    expect(restored.body.envelope).toEqual(originalEnvelope);

    const draft = await request(app)
      .get("/api/v1/projects/project-1/configuration")
      .set("Authorization", authorization);
    expect(draft.status).toBe(200);
    expect(draft.body.configuration).toEqual(originalConfiguration);
  });

  it("offers the eight envelope designs and saves a tenant-owned envelope configuration", async () => {
    process.env.SESSION_SECRET = "test-session-secret";
    const repository = createProjectRepository();
    const app = createApp({ repository });
    const token = signSessionToken({
      tenantId: "tenant-1",
      role: "TENANT_OWNER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    const templates = await request(app).get("/api/v1/envelopes/templates");
    expect(templates.status).toBe(200);
    expect(templates.body.templates).toHaveLength(8);

    const envelope = {
      templateId: "champagne-luxury",
      envelopeColor: "#C7A86A",
      initials: "AP",
      openingAnimation: "flap-reveal",
      transitionSpeed: "medium",
      reducedMotion: true,
      soundEnabled: false,
    };

    const saved = await request(app)
      .put("/api/v1/projects/project-1/envelope")
      .set("Authorization", `Bearer ${token}`)
      .send(envelope);

    expect(saved.status).toBe(200);
    expect(saved.body.configuration).toEqual(envelope);

    const fetched = await request(app)
      .get("/api/v1/projects/project-1/envelope")
      .set("Authorization", `Bearer ${token}`);

    expect(fetched.status).toBe(200);
    expect(fetched.body.configuration).toEqual(envelope);

    const invalid = await request(app)
      .put("/api/v1/projects/project-1/envelope")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...envelope, initials: {} });

    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe("INVALID_ENVELOPE");

    const draft = await request(app)
      .put("/api/v1/projects/project-1/configuration")
      .set("Authorization", `Bearer ${token}`)
      .send({
        couple: { brideName: "Aom", groomName: "Polawat" },
        weddingDate: "2027-02-14",
      });
    expect(draft.status).toBe(200);

    const preview = await request(app)
      .post("/api/v1/projects/project-1/preview")
      .set("Authorization", `Bearer ${token}`);
    expect(preview.status).toBe(201);

    const previewPublic = await request(app).get(
      "/api/v1/preview/preview-token-123",
    );
    expect(previewPublic.status).toBe(200);
    expect(previewPublic.body.envelope).toEqual(envelope);
  });

  it("isolates preview RSVP submissions from production guest analytics", async () => {
    process.env.SESSION_SECRET = "test-session-secret";
    let productionResponses = 0;
    let previewResponses = 0;
    let savedProductionRSVP;
    const repository = {
      async findProject(projectId) {
        return projectId === "project-1"
          ? {
              id: "project-1",
              tenantId: "tenant-1",
              name: "Aom & Polawat",
              status: "PUBLISHED",
            }
          : null;
      },
      async getPublished(projectId) {
        return projectId === "project-1"
          ? {
              projectId,
              configuration: {},
              envelope: null,
              publishedAt: new Date(),
            }
          : null;
      },
      async getPreview(token) {
        return token === "valid-preview"
          ? {
              token,
              projectId: "project-1",
              configuration: {},
              expiresAt: new Date(Date.now() + 60000),
            }
          : null;
      },
      async saveRSVP(projectId, rsvp) {
        if (rsvp.mode === "preview") {
          previewResponses += 1;
          return { id: "preview-rsvp", projectId, ...rsvp };
        }
        productionResponses += 1;
        savedProductionRSVP = rsvp;
        return { id: "production-rsvp", projectId, ...rsvp };
      },
      async getRSVPAnalytics(projectId) {
        return {
          projectId,
          totalInvited: 0,
          totalResponses: productionResponses,
          attending: productionResponses,
          declined: 0,
          pending: 0,
          accompanyingGuests: 1,
          expectedAttendance: productionResponses,
          responseRate: 100,
        };
      },
    };
    const app = createApp({ repository });

    const preview = await request(app)
      .post("/api/v1/preview/valid-preview/rsvp")
      .send({
        guestName: "Test Guest",
        attendanceStatus: "ATTENDING",
        attendeeCount: 2,
        phone: "0812345678",
        guestCategory: "Family",
        mealPreference: "Vegetarian",
        dietaryRestrictions: "No peanuts",
        notes: "Arriving early",
        customAnswers: { song: "First dance" },
        consentAccepted: true,
      });
    expect(preview.status).toBe(201);
    expect(preview.body.isPreview).toBe(true);

    const invalidCustomAnswer = await request(app)
      .post("/api/v1/preview/valid-preview/rsvp")
      .send({
        guestName: "Test Guest",
        attendanceStatus: "ATTENDING",
        consentAccepted: true,
        customAnswers: { song: { command: "unexpected object" } },
      });
    expect(invalidCustomAnswer.status).toBe(400);

    const ownerToken = signSessionToken({
      tenantId: "tenant-1",
      role: "TENANT_OWNER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const analyticsBeforeProduction = await request(app)
      .get("/api/v1/projects/project-1/rsvp-analytics")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(analyticsBeforeProduction.status).toBe(200);
    expect(analyticsBeforeProduction.body.totalResponses).toBe(0);

    const production = await request(app)
      .post("/api/v1/public/projects/project-1/rsvp")
      .send({
        guestName: "Real Guest",
        attendanceStatus: "ATTENDING",
        attendeeCount: 2,
        email: "real@example.test",
        guestCategory: "Friends",
        mealPreference: "Vegetarian",
        customAnswers: { song: "First dance" },
        consentAccepted: true,
      });
    expect(production.status).toBe(201);
    expect(production.body.isPreview).toBe(false);
    expect(savedProductionRSVP).toMatchObject({
      email: "real@example.test",
      guestCategory: "Friends",
      mealPreference: "Vegetarian",
      customAnswers: { song: "First dance" },
      invitationSource: "PUBLIC",
    });

    const analytics = await request(app)
      .get("/api/v1/projects/project-1/rsvp-analytics")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(analytics.status).toBe(200);
    expect(analytics.body.totalResponses).toBe(1);
    expect(previewResponses).toBe(1);
  });

  it("reports RSVP dates, categories, invitation source, and check-in state", async () => {
    process.env.SESSION_SECRET = "test-session-secret";
    const databaseUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      const app = createApp();
      const token = signSessionToken({
        tenantId: "tenant-1",
        role: "TENANT_OWNER",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });
      const authorization = `Bearer ${token}`;
      await request(app)
        .put("/api/v1/projects/project-1/configuration")
        .set("Authorization", authorization)
        .send({ couple: { brideName: "Aom", groomName: "Polawat" } });
      await request(app)
        .post("/api/v1/projects/project-1/publish")
        .set("Authorization", authorization)
        .send({ confirmed: true });
      await request(app)
        .post("/api/v1/public/projects/project-1/rsvp")
        .send({
          guestName: "Family Guest",
          attendanceStatus: "ATTENDING",
          attendeeCount: 2,
          guestCategory: "Family",
          customAnswers: { song: "First dance" },
          consentAccepted: true,
        });

      const analytics = await request(app)
        .get("/api/v1/projects/project-1/rsvp-analytics")
        .set("Authorization", authorization);
      expect(analytics.status).toBe(200);
      expect(analytics.body).toMatchObject({
        totalInvited: 1,
        totalResponses: 1,
        attending: 1,
        accompanyingGuests: 1,
        expectedAttendance: 2,
        responseRate: 100,
        checkedIn: 0,
        notCheckedIn: 1,
        categoryBreakdown: [{ category: "Family", count: 1 }],
        responseRecords: [
          {
            attendanceStatus: "ATTENDING",
            attendeeCount: 2,
            guestCategory: "Family",
            invitationSource: "PUBLIC",
            checkedIn: false,
          },
        ],
      });
      expect(analytics.body.responseRecords[0].submittedAt).toBeTruthy();
      expect(analytics.body.dailyResponses).toHaveLength(1);
    } finally {
      if (databaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = databaseUrl;
      }
    }
  });

  it("lets a tenant owner manage and export its guest roster", async () => {
    process.env.SESSION_SECRET = "test-session-secret";
    const guests = new Map();
    const repository = {
      async findProject(projectId) {
        return projectId === "project-1"
          ? {
              id: "project-1",
              tenantId: "tenant-1",
              name: "Aom & Polawat",
              status: "PUBLISHED",
            }
          : null;
      },
      async listGuests(projectId, filters = {}) {
        return [...guests.values()].filter((guest) => {
          if (
            filters.attendanceStatus &&
            guest.attendanceStatus !== filters.attendanceStatus
          )
            return false;
          if (
            filters.search &&
            !guest.name.toLowerCase().includes(filters.search.toLowerCase())
          )
            return false;
          return guest.projectId === projectId;
        });
      },
      async createGuest(projectId, guest) {
        const record = { id: `guest-${guests.size + 1}`, projectId, ...guest };
        guests.set(record.id, record);
        return record;
      },
      async updateGuest(projectId, guestId, changes) {
        const guest = guests.get(guestId);
        if (!guest || guest.projectId !== projectId) return null;
        const updated = { ...guest, ...changes };
        guests.set(guestId, updated);
        return updated;
      },
      async deleteGuest(projectId, guestId) {
        const guest = guests.get(guestId);
        if (!guest || guest.projectId !== projectId) return false;
        guests.delete(guestId);
        return true;
      },
    };
    const app = createApp({ repository });
    const token = signSessionToken({
      tenantId: "tenant-1",
      role: "TENANT_OWNER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const authorization = `Bearer ${token}`;

    const created = await request(app)
      .post("/api/v1/projects/project-1/guests")
      .set("Authorization", authorization)
      .send({
        name: "Guest One",
        phone: "0812345678",
        attendanceStatus: "ATTENDING",
      });
    expect(created.status).toBe(201);

    const listed = await request(app)
      .get(
        "/api/v1/projects/project-1/guests?search=Guest&attendanceStatus=ATTENDING",
      )
      .set("Authorization", authorization);
    expect(listed.status).toBe(200);
    expect(listed.body.guests).toHaveLength(1);

    const updated = await request(app)
      .patch(`/api/v1/projects/project-1/guests/${created.body.guest.id}`)
      .set("Authorization", authorization)
      .send({ name: "Guest One Updated", attendanceStatus: "MAYBE" });
    expect(updated.status).toBe(200);
    expect(updated.body.guest.name).toBe("Guest One Updated");

    const exported = await request(app)
      .get("/api/v1/projects/project-1/guests/export?format=csv")
      .set("Authorization", authorization);
    expect(exported.status).toBe(200);
    expect(exported.headers["content-type"]).toContain("text/csv");

    const deleted = await request(app)
      .delete(`/api/v1/projects/project-1/guests/${created.body.guest.id}`)
      .set("Authorization", authorization);
    expect(deleted.status).toBe(204);
  });

  it("validates QR check-in and rejects replay unless an authorized override is confirmed", async () => {
    const originalDatabaseUrl = process.env.DATABASE_URL;
    const originalSessionSecret = process.env.SESSION_SECRET;
    process.env.DATABASE_URL = "";
    process.env.SESSION_SECRET = "test-session-secret";
    try {
      const app = createApp();
      const ownerToken = signSessionToken({
        tenantId: "tenant-1",
        role: "TENANT_OWNER",
        userId: "owner-user-1",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });
      const ownerAuthorization = `Bearer ${ownerToken}`;
      const owner = { Authorization: ownerAuthorization };
      const createGuest = async (name) =>
        request(app)
          .post("/api/v1/projects/project-1/guests")
          .set(owner)
          .send({ name });
      const firstGuest = await createGuest("Guest One");
      const secondGuest = await createGuest("Guest Two");
      expect(firstGuest.status).toBe(201);
      expect(secondGuest.status).toBe(201);

      const guestId = firstGuest.body.guest.id;
      const secondGuestId = secondGuest.body.guest.id;
      const issueInvitation = () =>
        request(app)
          .post(`/api/v1/projects/project-1/guests/${guestId}/invitation`)
          .set(owner);
      const firstInvitation = await issueInvitation();
      expect(firstInvitation.status).toBe(201);
      const qrToken = firstInvitation.body.qrToken;
      expect(qrToken).toMatch(/^[A-Za-z0-9_-]{43}$/);

      const validated = await request(app)
        .post("/api/v1/public/checkin/validate")
        .send({ qrToken });
      const invalidToken = await request(app)
        .post("/api/v1/public/checkin/validate")
        .send({ qrToken: "unguessable-qr-token" });
      expect(validated.status).toBe(200);
      expect(validated.body).toMatchObject({
        guestId,
        guestName: "Guest One",
        alreadyCheckedIn: false,
      });
      expect(invalidToken.status).toBe(404);

      const mismatchedGuest = await request(app)
        .post("/api/v1/projects/project-1/checkin")
        .set(owner)
        .send({ guestId: secondGuestId, qrToken });
      expect(mismatchedGuest.status).toBe(400);

      const firstCheckIn = await request(app)
        .post("/api/v1/projects/project-1/checkin")
        .set(owner)
        .send({ guestId, qrToken });
      const replay = await request(app)
        .post("/api/v1/projects/project-1/checkin")
        .set(owner)
        .send({ guestId, qrToken });
      expect(firstCheckIn.status).toBe(200);
      expect(firstCheckIn.body.status).toBe("CHECKED_IN");
      expect(replay.status).toBe(409);

      const staffToken = signSessionToken({
        tenantId: "tenant-1",
        role: "TENANT_STAFF",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });
      const staffAuthorization = `Bearer ${staffToken}`;
      const staffInvitation = await request(app)
        .post(`/api/v1/projects/project-1/guests/${secondGuestId}/invitation`)
        .set("Authorization", staffAuthorization);
      const staffOverride = await request(app)
        .post("/api/v1/projects/project-1/checkin")
        .set("Authorization", staffAuthorization)
        .send({ guestId, override: true });
      expect(staffInvitation.status).toBe(403);
      expect(staffOverride.status).toBe(403);

      const unidentifiedOwnerToken = signSessionToken({
        tenantId: "tenant-1",
        role: "TENANT_OWNER",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });
      const unidentifiedOverride = await request(app)
        .post("/api/v1/projects/project-1/checkin")
        .set("Authorization", `Bearer ${unidentifiedOwnerToken}`)
        .send({ guestId, override: true });
      expect(unidentifiedOverride.status).toBe(403);
      expect(unidentifiedOverride.body.error.code).toBe(
        "OVERRIDE_IDENTITY_REQUIRED",
      );

      const override = await request(app)
        .post("/api/v1/projects/project-1/checkin")
        .set(owner)
        .send({ guestId, qrToken, override: true });
      expect(override.status).toBe(200);
      expect(override.body.override).toBe(true);

      const stats = await request(app)
        .get("/api/v1/projects/project-1/checkin/stats")
        .set(owner);
      expect(stats.body).toMatchObject({
        totalGuests: 2,
        checkedIn: 2,
        checkedInGuests: 1,
        pending: 1,
        duplicatesRejected: 1,
        overrides: 1,
      });

      const manualSearch = await request(app)
        .get("/api/v1/projects/project-1/checkin/guests?search=Guest+Two")
        .set(owner);
      expect(manualSearch.status).toBe(200);
      expect(manualSearch.body.guests).toEqual([
        {
          id: secondGuestId,
          name: "Guest Two",
          alreadyCheckedIn: false,
          checkedInAt: null,
        },
      ]);

      const manualCheckIn = await request(app)
        .post("/api/v1/projects/project-1/checkin")
        .set(owner)
        .send({ guestId: secondGuestId });
      expect(manualCheckIn.status).toBe(200);

      const reissuedInvitation = await issueInvitation();
      expect(reissuedInvitation.status).toBe(201);
      expect(reissuedInvitation.body.qrToken).not.toBe(qrToken);
      const revokedToken = await request(app)
        .post("/api/v1/public/checkin/validate")
        .send({ qrToken });
      const activeToken = await request(app)
        .post("/api/v1/public/checkin/validate")
        .send({ qrToken: reissuedInvitation.body.qrToken });
      expect(revokedToken.status).toBe(404);
      expect(activeToken.body.alreadyCheckedIn).toBe(true);
    } finally {
      if (originalDatabaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = originalDatabaseUrl;
      }
      if (originalSessionSecret === undefined) {
        delete process.env.SESSION_SECRET;
      } else {
        process.env.SESSION_SECRET = originalSessionSecret;
      }
    }
  });

  it("authenticates project-scoped live updates and publishes non-sensitive events", async () => {
    const originalDatabaseUrl = process.env.DATABASE_URL;
    const originalSessionSecret = process.env.SESSION_SECRET;
    process.env.DATABASE_URL = "";
    process.env.SESSION_SECRET = "test-session-secret";
    const liveUpdates = createLiveUpdateHub();
    const app = createApp({ publishProjectEvent: liveUpdates.publish });
    const server = createServer(app);

    try {
      liveUpdates.attach(server, app.locals.authorizeLiveProject);
      await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
      const address = server.address();
      const url = `ws://127.0.0.1:${address.port}/api/v1/projects/project-1/live`;
      const rejectedOriginStatus = await new Promise((resolve, reject) => {
        const socket = new WebSocket(url, {
          headers: { Origin: "https://untrusted.example" },
        });
        socket.once("unexpected-response", (_request, response) => {
          response.resume();
          resolve(response.statusCode);
        });
        socket.once("error", reject);
      });
      expect(rejectedOriginStatus).toBe(403);

      const connect = async (token) => {
        const socket = new WebSocket(url, {
          headers: { Origin: "http://localhost:3000" },
        });
        const firstMessage = new Promise((resolve) =>
          socket.once("message", resolve),
        );
        const closed = new Promise((resolve) => socket.once("close", resolve));
        socket.once("open", () => {
          socket.send(JSON.stringify({ type: "authenticate", token }));
        });
        return { socket, firstMessage, closed };
      };
      const tenantToken = signSessionToken({
        tenantId: "another-tenant",
        role: "TENANT_OWNER",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });
      const denied = await connect(tenantToken);
      const deniedClose = await denied.closed;
      expect(deniedClose).toBe(4403);

      const ownerToken = signSessionToken({
        tenantId: "tenant-1",
        role: "TENANT_OWNER",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });
      const authorized = await connect(ownerToken);
      expect(JSON.parse(await authorized.firstMessage)).toEqual({
        type: "authenticated",
      });

      const authorization = `Bearer ${ownerToken}`;
      const guestUpdate = new Promise((resolve) =>
        authorized.socket.once("message", resolve),
      );
      const guest = await request(app)
        .post("/api/v1/projects/project-1/guests")
        .set("Authorization", authorization)
        .send({ name: "Guest One" });
      expect(guest.status).toBe(201);
      expect(JSON.parse(await guestUpdate)).toEqual({ type: "guest-updated" });

      const checkInUpdate = new Promise((resolve) =>
        authorized.socket.once("message", resolve),
      );
      const checkedIn = await request(app)
        .post("/api/v1/projects/project-1/checkin")
        .set("Authorization", authorization)
        .send({ guestId: guest.body.guest.id });
      expect(checkedIn.status).toBe(200);
      expect(JSON.parse(await checkInUpdate)).toEqual({
        type: "checkin-updated",
      });
    } finally {
      liveUpdates.close();
      await new Promise((resolve) => server.close(resolve));
      if (originalDatabaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = originalDatabaseUrl;
      }
      if (originalSessionSecret === undefined) {
        delete process.env.SESSION_SECRET;
      } else {
        process.env.SESSION_SECRET = originalSessionSecret;
      }
    }
  });
});
