import crypto from "crypto";
import { getSecuritySecret } from "@/lib/server-config";

export const STAFF_SESSION_COOKIE = "vlu_user_session";
export const STAFF_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

interface StaffSessionPayload {
  sub: string;
  iat: number;
  exp: number;
}

function getSigningKey(): Buffer {
  return crypto
    .createHmac("sha256", getSecuritySecret("JWT_SECRET"))
    .update("vlu-staff-session:v1")
    .digest();
}

export function createStaffSessionToken(userId: string): string {
  if (!userId) throw new Error("Cannot create a staff session without a user ID.");

  const issuedAt = Math.floor(Date.now() / 1000);
  const payload: StaffSessionPayload = {
    sub: userId,
    iat: issuedAt,
    exp: issuedAt + STAFF_SESSION_MAX_AGE_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const content = `v1.${encodedPayload}`;
  const signature = crypto.createHmac("sha256", getSigningKey()).update(content).digest("base64url");

  return `${content}.${signature}`;
}

export function verifyStaffSessionToken(token: string | undefined): { userId: string } | null {
  if (!token || token.length > 4096) return null;

  const [version, encodedPayload, encodedSignature, extra] = token.split(".");
  if (
    version !== "v1" ||
    !encodedPayload ||
    !encodedSignature ||
    extra !== undefined ||
    !/^[A-Za-z0-9_-]+$/.test(encodedPayload) ||
    !/^[A-Za-z0-9_-]+$/.test(encodedSignature)
  ) {
    return null;
  }

  const content = `${version}.${encodedPayload}`;
  const expectedSignature = crypto
    .createHmac("sha256", getSigningKey())
    .update(content)
    .digest();
  const actualSignature = Buffer.from(encodedSignature, "base64url");
  if (
    actualSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(actualSignature, expectedSignature)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as Partial<StaffSessionPayload>;
    const now = Math.floor(Date.now() / 1000);
    if (
      typeof payload.sub !== "string" ||
      !payload.sub ||
      !Number.isInteger(payload.iat) ||
      !Number.isInteger(payload.exp) ||
      (payload.iat as number) > now + 60 ||
      (payload.exp as number) <= now ||
      (payload.exp as number) <= (payload.iat as number) ||
      (payload.exp as number) - (payload.iat as number) > STAFF_SESSION_MAX_AGE_SECONDS
    ) {
      return null;
    }

    return { userId: payload.sub };
  } catch {
    return null;
  }
}

export function staffSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: STAFF_SESSION_MAX_AGE_SECONDS,
    path: "/",
  };
}
