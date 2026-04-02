import { SignJWT, jwtVerify, JWTPayload } from 'jose';

const ADMIN_COOKIE = 'ocn_admin_auth';
const AUTH_SECRET = process.env.AUTH_SESSION_SECRET ?? 'dev-auth-session-secret-change-me';
const ADMIN_ALLOWED_EMAILS = (process.env.ADMIN_ALLOWED_EMAILS ?? '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export interface AdminSessionPayload extends JWTPayload {
  email: string;
  role: string;
}

function getSecretKey() {
  return new TextEncoder().encode(AUTH_SECRET);
}

export function getAdminCookieName() {
  return ADMIN_COOKIE;
}

export function isAllowedAdminEmail(email: string) {
  if (ADMIN_ALLOWED_EMAILS.length === 0) {
    return false;
  }

  return ADMIN_ALLOWED_EMAILS.includes(email.toLowerCase());
}

export async function signAdminSession(payload: AdminSessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(getSecretKey());
}

export async function verifyAdminSession(token: string) {
  const { payload } = await jwtVerify(token, getSecretKey());
  return payload as unknown as AdminSessionPayload;
}
