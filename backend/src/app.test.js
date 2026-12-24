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
    async createPreview(projectId, configuration) {
      const token = "preview-token-123";
      previewSessions.set(token, {
        token,
        projectId,
        configuration: structuredClone(configuration),
        expiresAt: new Date("2026-12-31T09:00:00Z"),
      });
      return previewSessions.get(token);
    },
    async getPreview(token) {
      return previewSessions.get(token) ?? null;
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
});
