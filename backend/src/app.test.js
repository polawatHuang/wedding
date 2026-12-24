import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";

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
});
