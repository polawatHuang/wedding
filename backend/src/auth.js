import { createHmac, timingSafeEqual } from "node:crypto";

function base64UrlEncode(value) {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value) {
  return Buffer.from(value, "base64url").toString("utf8");
}

export function signSessionToken(payload, secret = process.env.SESSION_SECRET) {
  if (!secret) {
    throw new Error("SESSION_SECRET is required");
  }

  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(
    JSON.stringify({
      tenantId: payload.tenantId,
      role: payload.role,
      exp: payload.exp,
      ...(typeof payload.userId === "string" ? { userId: payload.userId } : {}),
    }),
  );
  const signingInput = `${header}.${body}`;
  const signature = createHmac("sha256", secret).update(signingInput).digest();

  return `${signingInput}.${signature.toString("base64url")}`;
}

export function verifySessionToken(token, secret = process.env.SESSION_SECRET) {
  if (!secret || typeof token !== "string") {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  try {
    const signingInput = `${parts[0]}.${parts[1]}`;
    const expected = createHmac("sha256", secret).update(signingInput).digest();
    const actual = Buffer.from(parts[2], "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(parts[1]));
    if (
      typeof payload.tenantId !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.exp !== "number" ||
      (payload.userId !== undefined && typeof payload.userId !== "string") ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return {
      tenantId: payload.tenantId,
      role: payload.role,
      ...(payload.userId ? { userId: payload.userId } : {}),
    };
  } catch {
    return null;
  }
}
