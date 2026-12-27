import { getRuntimeEnv } from "@/lib/runtime-env";

export const ADMIN_COOKIE = "karina_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12;
const encoder = new TextEncoder();

function toHex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function digest(value: string) {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

async function secureEqual(left: string, right: string) {
  const [leftHash, rightHash] = await Promise.all([digest(left), digest(right)]);
  let difference = 0;
  for (let index = 0; index < leftHash.length; index += 1) {
    difference |= leftHash.charCodeAt(index) ^ rightHash.charCodeAt(index);
  }
  return difference === 0;
}

async function sign(value: string) {
  const secret = getRuntimeEnv().ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("Admin session secret is unavailable.");
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

export async function validateAdminCredentials(username: string, password: string) {
  const runtime = getRuntimeEnv();
  if (!runtime.ADMIN_USERNAME || !runtime.ADMIN_PASSWORD) return false;
  const [usernameMatches, passwordMatches] = await Promise.all([
    secureEqual(username, runtime.ADMIN_USERNAME),
    secureEqual(password, runtime.ADMIN_PASSWORD),
  ]);
  return usernameMatches && passwordMatches;
}

export async function createAdminSession() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const payload = String(expires);
  return { token: `${payload}.${await sign(payload)}`, maxAge: SESSION_DURATION_SECONDS };
}

function readCookie(request: Request, name: string) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const prefix = `${name}=`;
  return cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix))?.slice(prefix.length) ?? null;
}

export async function isAdminRequest(request: Request) {
  const token = readCookie(request, ADMIN_COOKIE);
  if (!token) return false;
  const [expiresText, signature] = token.split(".");
  const expires = Number(expiresText);
  if (!signature || !Number.isFinite(expires) || expires < Math.floor(Date.now() / 1000)) return false;
  return secureEqual(signature, await sign(expiresText));
}
