import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";

export const dynamic = "force-dynamic";
const COOKIE_NAME = "kva_movement_session";
const USERNAME = process.env.APP_LOGIN_USERNAME || "Miraj";
const PASSWORD = process.env.APP_LOGIN_PASSWORD || "mir159";
const SESSION_SECRET = process.env.APP_SESSION_SECRET || `kva-session-${PASSWORD}`;
const MAX_AGE = 60 * 60 * 24 * 7;

function sign(value: string) {
  return createHmac("sha256", SESSION_SECRET).update(value).digest("hex");
}
function validSession(token?: string) {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return session.exp > Date.now() && session.sub === USERNAME;
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json({ authenticated: validSession(req.cookies.get(COOKIE_NAME)?.value) });
}

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    const userOk = typeof username === "string" && username === USERNAME;
    const passOk = typeof password === "string" && password === PASSWORD;
    if (!userOk || !passOk) {
      return NextResponse.json({ success: false, error: "Incorrect username or password." }, { status: 401 });
    }
    const payload = Buffer.from(JSON.stringify({ sub: USERNAME, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
    const token = `${payload}.${sign(payload)}`;
    const response = NextResponse.json({ success: true });
    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: MAX_AGE,
    });
    return response;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid login request." }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
