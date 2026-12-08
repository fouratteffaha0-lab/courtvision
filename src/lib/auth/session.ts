import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "cv_session";
const DEFAULT_TTL_SECONDS = 60 * 60 * 8;
const REMEMBER_TTL_SECONDS = 60 * 60 * 24 * 30;

export type SessionPayload = {
  sub: string;
  v: number;
};

const DEV_FALLBACK_SECRET = "dev-only-insecure-secret";
let warnedMissingSecret = false;

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    return new TextEncoder().encode(secret);
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET is not set");
  }

  if (!warnedMissingSecret) {
    console.warn("JWT_SECRET is not set; using an insecure development-only secret.");
    warnedMissingSecret = true;
  }

  return new TextEncoder().encode(DEV_FALLBACK_SECRET);
}

export async function createSessionToken(
  userId: string,
  sessionVersion: number,
  ttlSeconds: number,
): Promise<string> {
  return new SignJWT({ v: sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secretKey());
}

export async function readSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (typeof payload.sub !== "string" || typeof payload.v !== "number") {
      return null;
    }
    return { sub: payload.sub, v: payload.v };
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string, sessionVersion: number, remember: boolean) {
  const ttl = remember ? REMEMBER_TTL_SECONDS : DEFAULT_TTL_SECONDS;
  const token = await createSessionToken(userId, sessionVersion, ttl);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: remember ? REMEMBER_TTL_SECONDS : undefined,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
