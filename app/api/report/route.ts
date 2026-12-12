import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

let serverMemoryData: any = null;
const dataDir = path.join(process.cwd(), "data");
const dataFilePath = path.join(dataDir, "report.json");

// Upstash Redis / Vercel KV credentials
const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const REDIS_KEY = "kva_movement_report_data";
const COOKIE_NAME = "kva_movement_session";
const LOGIN_USERNAME = process.env.APP_LOGIN_USERNAME || "Miraj";
const LOGIN_PASSWORD = process.env.APP_LOGIN_PASSWORD || "mir159";
const SESSION_SECRET = process.env.APP_SESSION_SECRET || `kva-session-${LOGIN_PASSWORD}`;
function hasValidSession(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  const a = Buffer.from(signature), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return session.sub === LOGIN_USERNAME && session.exp > Date.now();
  } catch { return false; }
}

// Optional Supabase credentials
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

export async function GET(req: NextRequest) {
  if (!hasValidSession(req)) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  try {
    // 1. Load from Upstash Redis / Vercel KV (Permanent)
    if (REDIS_URL && REDIS_TOKEN) {
      const res = await fetch(`${REDIS_URL}/get/${REDIS_KEY}`, {
        headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
        cache: "no-store",
      });
      const json = await res.json();
      if (json.result) {
        const parsed = typeof json.result === "string" ? JSON.parse(json.result) : json.result;
        return NextResponse.json({ success: true, persistent: true, data: parsed });
      }
      return NextResponse.json({ success: true, persistent: true, data: null });
    }

    // 2. Load from Supabase (Permanent)
    if (SUPABASE_URL && SUPABASE_KEY) {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/movement_reports?id=eq.main&select=data`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
          cache: "no-store",
        }
      );
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        return NextResponse.json({ success: true, persistent: true, data: rows[0].data });
      }
      return NextResponse.json({ success: true, persistent: true, data: null });
    }

    // 3. Local Dev Fallback
    if (fs.existsSync(dataFilePath)) {
      const fileContent = fs.readFileSync(dataFilePath, "utf-8");
      serverMemoryData = JSON.parse(fileContent);
    }
    return NextResponse.json({ success: true, persistent: false, data: serverMemoryData });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!hasValidSession(req)) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  try {
    const payload = await req.json();
    serverMemoryData = payload;

    // 1. Save to Upstash Redis / Vercel KV (Permanent)
    if (REDIS_URL && REDIS_TOKEN) {
      const res = await fetch(`${REDIS_URL}/set/${REDIS_KEY}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${REDIS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to write to Redis database");
      return NextResponse.json({ success: true, persistent: true });
    }

    // 2. Save to Supabase (Permanent)
    if (SUPABASE_URL && SUPABASE_KEY) {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/movement_reports`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({ id: "main", data: payload }),
      });
      if (!res.ok) throw new Error("Failed to write to Supabase database");
      return NextResponse.json({ success: true, persistent: true });
    }

    // 3. Local Dev Fallback
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(dataFilePath, JSON.stringify(payload, null, 2), "utf-8");
    } catch {
      // Ephemeral fallback on serverless
    }

    return NextResponse.json({ success: true, persistent: false });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
