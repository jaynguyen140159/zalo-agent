import { KM_BUILD_TAG, KM_FAVICON_LINKS } from "./portal-favicon.js";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { db } from "../../conversation/database.js";
import { allowLoginAttempt } from "../dashboard-auth.js";
import { resolveClientIp } from "../client-ip.js";

export type PortalRole = "admin" | "pm" | "lead" | "executor" | "viewer";

export type PortalUserPublic = {
  id: number;
  username: string;
  phone: string;
  displayName: string;
  role: PortalRole;
  isActive: boolean;
  createdAt: string;
};

export function normalizePortalRole(raw?: string): PortalRole {
  const val = String(raw || "").trim().toLowerCase();
  if (val === "admin") return "admin";
  if (val === "pm") return "pm";
  if (val === "viewer") return "viewer";
  if (val === "executor" || val === "worker") return "executor";
  return "lead";
}

export function canPortalRoleLogin(role: PortalRole): boolean {
  return role === "admin" || role === "pm" || role === "lead" || role === "viewer";
}

export function normalizePhone(raw?: string): string {
  let digits = String(raw || "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+84")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("84") && digits.length >= 10) digits = "0" + digits.slice(2);
  return digits;
}

export function isValidPhone(phone: string): boolean {
  return /^0[35789]\d{8}$/.test(phone);
}

export const PORTAL_SESSION_COOKIE = "km_portal_session";
const PORTAL_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 ngày

let tablesInitialized = false;

export function ensurePortalAuthTables(): void {
  if (tablesInitialized) return;
  db.exec(`
    CREATE TABLE IF NOT EXISTS portal_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      display_name TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'lead',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS portal_sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      secret_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES portal_users(id) ON DELETE CASCADE
    );
  `);
  const cols = new Set(
    (db.prepare("PRAGMA table_info(portal_users)").all() as Array<{ name: string }>).map((c) => c.name),
  );
  if (!cols.has("phone")) {
    db.exec("ALTER TABLE portal_users ADD COLUMN phone TEXT NOT NULL DEFAULT ''");
  }
  tablesInitialized = true;
}

export function syncPortalUserToPmMember(opts: {
  phone: string;
  displayName: string;
  role: PortalRole;
  previousPhone?: string;
}): void {
  const cleanPhone = normalizePhone(opts.phone);
  const prevPhone = normalizePhone(opts.previousPhone);
  if (prevPhone && prevPhone !== cleanPhone) {
    db.prepare("DELETE FROM pm_members WHERE phone = ?").run(prevPhone);
  }
  if (!cleanPhone) return;
  const existing = db.prepare("SELECT id FROM pm_members WHERE phone = ?").get(cleanPhone) as
    | { id: number }
    | undefined;
  if (existing) {
    db.prepare("UPDATE pm_members SET name = ?, role = ? WHERE phone = ?").run(
      opts.displayName,
      opts.role,
      cleanPhone,
    );
  } else {
    db.prepare("INSERT INTO pm_members (phone, name, role, pin) VALUES (?, ?, ?, '')").run(
      cleanPhone,
      opts.displayName,
      opts.role,
    );
  }
}

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashPortalPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPortalPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9._-]{3,32}$/.test(username);
}

export function hasPortalAdmin(): boolean {
  ensurePortalAuthTables();
  const row = db
    .prepare("SELECT count(*) as c FROM portal_users WHERE role = 'admin' AND is_active = 1")
    .get() as { c: number } | undefined;
  return Boolean(row && row.c > 0);
}

export function createPortalSession(userId: number, nowMs = Date.now()): string {
  ensurePortalAuthTables();
  db.prepare("DELETE FROM portal_sessions WHERE expires_at <= ?").run(nowMs);
  const id = randomBytes(16).toString("hex");
  const secret = randomBytes(32).toString("hex");
  db.prepare(
    "INSERT INTO portal_sessions (id, user_id, secret_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
  ).run(id, userId, sha256Hex(secret), nowMs + PORTAL_SESSION_TTL_MS, nowMs);
  return `${id}.${secret}`;
}

export function revokePortalSession(token: string | undefined): void {
  if (!token) return;
  const dot = token.indexOf(".");
  if (dot <= 0) return;
  const id = token.slice(0, dot);
  ensurePortalAuthTables();
  db.prepare("DELETE FROM portal_sessions WHERE id = ?").run(id);
}

export function getPortalSessionUser(c: Context, nowMs = Date.now()): PortalUserPublic | null {
  ensurePortalAuthTables();
  const token = getCookie(c, PORTAL_SESSION_COOKIE);
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0 || dot === token.length - 1) return null;
  const id = token.slice(0, dot);
  const secret = token.slice(dot + 1);

  const row = db
    .prepare(
      `SELECT s.secret_hash, s.expires_at, u.id as user_id, u.username, u.phone, u.display_name, u.role, u.is_active, u.created_at
       FROM portal_sessions s
       JOIN portal_users u ON u.id = s.user_id
       WHERE s.id = ?
       LIMIT 1`,
    )
    .get(id) as
    | {
        secret_hash: string;
        expires_at: number;
        user_id: number;
        username: string;
        phone: string;
        display_name: string;
        role: string;
        is_active: number;
        created_at: string;
      }
    | undefined;

  if (!row) return null;
  const role = normalizePortalRole(row.role);
  if (row.expires_at <= nowMs || row.is_active !== 1 || !canPortalRoleLogin(role)) {
    db.prepare("DELETE FROM portal_sessions WHERE id = ?").run(id);
    return null;
  }

  const candidateHash = Buffer.from(sha256Hex(secret), "hex");
  const storedHash = Buffer.from(row.secret_hash, "hex");
  if (candidateHash.length !== storedHash.length || !timingSafeEqual(candidateHash, storedHash)) {
    return null;
  }

  return {
    id: row.user_id,
    username: row.username,
    phone: row.phone || "",
    displayName: row.display_name || row.username,
    role,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
  };
}

export function setPortalSessionCookie(c: Context, token: string): void {
  const proto = c.req.header("x-forwarded-proto") || "";
  const isHttps = proto.toLowerCase().includes("https") || c.req.url.startsWith("https://");
  setCookie(c, PORTAL_SESSION_COOKIE, token, {
    path: "/portal",
    httpOnly: true,
    sameSite: "Lax",
    secure: isHttps,
    maxAge: Math.floor(PORTAL_SESSION_TTL_MS / 1000),
  });
}

export function clearPortalSessionCookie(c: Context): void {
  deleteCookie(c, PORTAL_SESSION_COOKIE, { path: "/portal" });
}

export function checkPortalLoginRateLimit(c: Context): boolean {
  return allowLoginAttempt(resolveClientIp(c));
}

export function renderPortalAuthHtml(needsSetup: boolean): string {
  const title = needsSetup ? "Thiết lập Admin — Khởi Minh Workspace" : "Đăng nhập — Khởi Minh Workspace";
  const heading = needsSetup ? "Tạo tài khoản Admin lần đầu" : "Đăng nhập Khởi Minh Workspace";
  const subtitle = needsSetup
    ? "Chỉ tạo 1 lần duy nhất. Tài khoản này có toàn quyền đăng nhập và tạo các tài khoản con."
    : "Nhập tài khoản được Admin cấp để truy cập hệ thống quản lý dự án.";

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  ${KM_FAVICON_LINKS}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      background: linear-gradient(115deg,#eee6d6,#faf9f5);
      color: #1A1917;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
      background: #FFFFFF;
      border: 1px solid #E8E5DE;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 8px 30px rgba(26, 25, 23, 0.06);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 22px;
    }
    .brand-mark {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      background: #20211F;
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 14px;
      letter-spacing: 0.03em;
    }
    .brand-name { font-weight: 700; font-size: 15px; color: #1A1917; }
    h1 { font: 400 28px/1.2 Georgia, serif; margin-bottom: 8px; letter-spacing: -0.01em; }
    .sub { font-size: 13px; color: #6B675F; line-height: 1.5; margin-bottom: 22px; }
    .field { margin-bottom: 14px; }
    label { display: block; font-size: 12px; font-weight: 600; color: #4A4741; margin-bottom: 6px; }
    input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #DDD8CE;
      border-radius: 10px;
      font-family: inherit;
      font-size: 14px;
      color: #1A1917;
      background: #FAF9F6;
      outline: none;
      transition: border-color 0.15s, background 0.15s;
    }
    input:focus { border-color: #20211F; background: #fff; }
    .btn {
      width: 100%;
      margin-top: 8px;
      padding: 11px 16px;
      border: none;
      border-radius: 10px;
      background: #20211F;
      color: #fff;
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.15s;
    }
    .btn:hover { opacity: 0.92; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .err {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      background: #FEF2F2;
      border: 1px solid #FECACA;
      color: #B91C1C;
      font-size: 13px;
      display: none;
    }
    .hint { font-size: 11.5px; color: #7C776E; margin-top: 4px; }
  </style>
</head>
<body>
  <div class="auth-card">
    <div class="brand">
      <div class="brand-mark">KM</div>
      <div class="brand-name">Khởi Minh Workspace</div>
    </div>
    <h1>${heading}</h1>
    <p class="sub">${subtitle}</p>
    <form id="auth-form">
      <div class="field">
        <label for="username">${needsSetup ? "Tên đăng nhập Admin" : "Số điện thoại hoặc tên đăng nhập"}</label>
        <input id="username" name="username" type="text" autocomplete="username" placeholder="${needsSetup ? "vd: admin" : "vd: 0912345678 hoặc admin"}" required />
        ${needsSetup ? '<div class="hint">Chữ thường, số, dấu chấm hoặc gạch dưới (3–32 ký tự)</div>' : ""}
      </div>
      ${
        needsSetup
          ? `<div class="field">
        <label for="displayName">Tên hiển thị</label>
        <input id="displayName" name="displayName" type="text" placeholder="vd: Nguyễn Khởi Minh" />
      </div>`
          : ""
      }
      <div class="field">
        <label for="password">Mật khẩu</label>
        <input id="password" name="password" type="password" autocomplete="${needsSetup ? "new-password" : "current-password"}" placeholder="${needsSetup ? "Tối thiểu 8 ký tự" : "Nhập mật khẩu"}" required />
      </div>
      ${
        needsSetup
          ? `<div class="field">
        <label for="confirmPassword">Nhập lại mật khẩu</label>
        <input id="confirmPassword" name="confirmPassword" type="password" autocomplete="new-password" placeholder="Nhập lại mật khẩu" required />
      </div>`
          : ""
      }
      <button class="btn" id="submit-btn" type="submit">${needsSetup ? "Tạo Admin & Đăng nhập" : "Đăng nhập"}</button>
      <div class="err" id="err-box"></div>
    </form>
    <div style="margin-top:14px; text-align:center; font-size:11px; color:#9a958a;">Bản ${KM_BUILD_TAG}</div>
  </div>
  <script>
    const needsSetup = ${needsSetup ? "true" : "false"};
    const form = document.getElementById("auth-form");
    const errBox = document.getElementById("err-box");
    const btn = document.getElementById("submit-btn");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox.style.display = "none";
      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value;

      if (needsSetup) {
        const displayName = document.getElementById("displayName").value.trim();
        const confirmPassword = document.getElementById("confirmPassword").value;
        if (password.length < 8) {
          errBox.textContent = "Mật khẩu phải có ít nhất 8 ký tự.";
          errBox.style.display = "block";
          return;
        }
        if (password !== confirmPassword) {
          errBox.textContent = "Mật khẩu nhập lại không khớp.";
          errBox.style.display = "block";
          return;
        }
        btn.disabled = true;
        try {
          const res = await fetch("/portal/api/auth/setup-admin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, displayName, password }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Không tạo được tài khoản Admin");
          window.location.href = "/portal";
        } catch (err) {
          errBox.textContent = err.message;
          errBox.style.display = "block";
          btn.disabled = false;
        }
      } else {
        btn.disabled = true;
        try {
          const res = await fetch("/portal/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Sai tên đăng nhập hoặc mật khẩu");
          window.location.href = "/portal";
        } catch (err) {
          errBox.textContent = err.message;
          errBox.style.display = "block";
          btn.disabled = false;
        }
      }
    });
  </script>
</body>
</html>`;
}
