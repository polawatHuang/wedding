import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { signSessionToken } from "./auth.js";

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
      draft = { projectId, configuration, updatedAt: new Date("2026-12-24T09:00:00Z") };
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
        token,
        projectId,
        configuration: structuredClone(configuration),
        envelope: envelope ? structuredClone(envelope) : null,
        expiresAt: new Date("2026-12-31T09:00:00Z"),
      });
      return previewSessions.get(token);
    },
    async getPreview(token) {
      return previewSessions.get(token) ?? null;
    },
    async saveEnvelope(projectId, configuration) {
      envelope = { projectId, configuration, updatedAt: new Date("2026-12-24T09:10:00Z") };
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
    const response = await request(createApp()).get("/api/v1/projects/project-1");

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

    const previewPublic = await request(app).get("/api/v1/preview/preview-token-123");
    expect(previewPublic.status).toBe(200);
    expect(previewPublic.body.configuration).toEqual(configuration);

    const published = await request(app)
      .post("/api/v1/projects/project-1/publish")
      .set("Authorization", authorization)
      .send({ confirmed: true });

    expect(published.status).toBe(200);
    expect(published.body.published).toBe(true);

    const publicPage = await request(app).get("/api/v1/public/projects/project-1");
    expect(publicPage.status).toBe(200);
    expect(publicPage.body.configuration).toEqual(configuration);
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

    const previewPublic = await request(app).get("/api/v1/preview/preview-token-123");
    expect(previewPublic.status).toBe(200);
    expect(previewPublic.body.envelope).toEqual(envelope);
  });

  it("isolates preview RSVP submissions from production guest analytics", async () => {
    process.env.SESSION_SECRET = "test-session-secret";
    let productionResponses = 0;
    let previewResponses = 0;
    const repository = {
      async findProject(projectId) {
        return projectId === "project-1"
          ? { id: "project-1", tenantId: "tenant-1", name: "Aom & Polawat", status: "PUBLISHED" }
          : null;
      },
      async getPublished(projectId) {
        return projectId === "project-1"
          ? { projectId, configuration: {}, envelope: null, publishedAt: new Date() }
          : null;
      },
      async getPreview(token) {
        return token === "valid-preview"
          ? { token, projectId: "project-1", configuration: {}, expiresAt: new Date(Date.now() + 60000) }
          : null;
      },
      async saveRSVP(projectId, rsvp) {
        if (rsvp.mode === "preview") {
          previewResponses += 1;
          return { id: "preview-rsvp", projectId, ...rsvp };
        }
        productionResponses += 1;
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
        consentAccepted: true,
      });
    expect(preview.status).toBe(201);
    expect(preview.body.isPreview).toBe(true);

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
        consentAccepted: true,
      });
    expect(production.status).toBe(201);
    expect(production.body.isPreview).toBe(false);

    const analytics = await request(app)
      .get("/api/v1/projects/project-1/rsvp-analytics")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(analytics.status).toBe(200);
    expect(analytics.body.totalResponses).toBe(1);
    expect(previewResponses).toBe(1);
  });

  it("lets a tenant owner manage and export its guest roster", async () => {
    process.env.SESSION_SECRET = "test-session-secret";
    const guests = new Map();
    const repository = {
      async findProject(projectId) {
        return projectId === "project-1"
          ? { id: "project-1", tenantId: "tenant-1", name: "Aom & Polawat", status: "PUBLISHED" }
          : null;
      },
      async listGuests(projectId, filters = {}) {
        return [...guests.values()].filter((guest) => {
          if (filters.attendanceStatus && guest.attendanceStatus !== filters.attendanceStatus) return false;
          if (filters.search && !guest.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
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
      .send({ name: "Guest One", phone: "0812345678", attendanceStatus: "ATTENDING" });
    expect(created.status).toBe(201);

    const listed = await request(app)
      .get("/api/v1/projects/project-1/guests?search=Guest&attendanceStatus=ATTENDING")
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
});
