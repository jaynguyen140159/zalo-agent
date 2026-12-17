import { KM_FAVICON_PNG, KM_TOUCH_ICON_PNG } from "./portal-favicon.js";
import fs from "node:fs";
import path from "node:path";
import { Hono, type Context } from "hono";
import { getCookie } from "hono/cookie";
import { db } from "../../conversation/database.js";
import {
  canPortalRoleLogin,
  checkPortalLoginRateLimit,
  clearPortalSessionCookie,
  createPortalSession,
  ensurePortalAuthTables,
  getPortalSessionUser,
  hasPortalAdmin,
  hashPortalPassword,
  isValidPhone,
  isValidUsername,
  normalizePhone,
  normalizePortalRole,
  normalizeUsername,
  PORTAL_SESSION_COOKIE,
  renderPortalAuthHtml,
  revokePortalSession,
  setPortalSessionCookie,
  syncPortalUserToPmMember,
  verifyPortalPassword,
} from "./portal-auth.js";
import {
  createAccount,
  datBotToken,
  datLoaiKenh,
  getAccount,
  layBotTokenGiaiMa,
  listAccounts,
  updateAccount,
} from "../../config/account-store.js";
import { isAccountRunning, startAccount, stopAccount } from "../../zalo/account-manager.js";
import { getQrLoginStatus, startQrLogin } from "../../zalo/qr-login-manager.js";
import { taoLinkGoogleCalendarWeb, taoIcalFeed } from "../../google/google-calendar-service.js";
import { quetVaGuiNhacViecTuDong } from "../../notification/auto-reminder-worker.js";
import { getSmtpConfig, guiEmailNhacViec } from "../../notification/email-service.js";
import { sendGroupMentionReminder } from "../../notification/group-mention-reminder.js";
import { applyBotProgressReport } from "../../zalo-bot/bot-progress-reporter.js";
import {
  forwardViaBotClient,
  listBotTargets,
  renameBotThread,
} from "../../zalo-bot/bot-message-forwarder.js";
import { renderPortalHtml } from "./portal-ui-html.js";
import { ensureDraftOrder, vendorOrderRoutes } from "./vendor-order-routes.js";
import { contractChangeRoutes } from "./contract-change-routes.js";
import { customerPaymentRoutes } from "./customer-payment-routes.js";
import { vendorRoutes } from "./vendor-routes.js";
import { docHistoryRoutes } from "./doc-history-routes.js";
import { paymentFromAmount, paymentFromPercent } from "./cost-payment.js";
import { taoZaloBotClient } from "../../zalo-bot/zalo-bot-api-client.js";
import { botTimeZone, getTuning } from "../../config/runtime-tuning-settings.js";
import { findThreadStatus } from "../../conversation/thread-store.js";
import { hasRunningRun } from "../../scheduler/job-run-log-store.js";
import { runScheduledJobTrial } from "../../scheduler/run-scheduled-job-trial.js";
import { parseSchedule, type ScheduleInput } from "../../scheduler/schedule-parser.js";
import { listJobsForAccount } from "../../scheduler/scheduled-job-list-store.js";
import { createJob, deleteJob, getJob, setEnabled } from "../../scheduler/scheduled-job-store.js";
import { checkThreadJobCap } from "../../scheduler/scheduled-job-thread-cap.js";
import { classifyPendingAssetsWithAI } from "../../drive/ai-project-classifier.js";
import {
  addDaysIso,
  BOOKMARK_CUSTOM_STAGES,
  BOOKMARK_READY_STOCK_STAGES,
  calculateKmGiftSchedule,
  calculateProductSchedule,
  type KmGiftFlowType,
  type ProductSlaOptions,
  type ProductStageDef,
} from "../../drive/km-gift-sla.js";
import type { CollectedAssetRow } from "../../drive/asset-collector-store.js";
import { getDriveSettings, syncAssetToDrive, updateDriveSettings } from "../../drive/google-drive-client.js";
import {
  findActivePersonalAccount,
  getZaloGroupMembers,
  listPersonalZaloGroups,
  scanGroupHistoryForAssets,
} from "../../drive/zalo-history-collector.js";

type PortalChecklistItem = {
  id: string;
  text: string;
  done: boolean;
  cancelled?: boolean;
};

function computeChecklistState(
  items: PortalChecklistItem[],
  existingProgress: number,
  targetStatus?: string,
): { progress: number; status: "pending" | "in_progress" | "completed" } {
  if (items.length === 0) {
    const p = Math.min(100, Math.max(0, Number(existingProgress) || 0));
    const st =
      targetStatus === "completed" || targetStatus === "done" || p >= 100
        ? "completed"
        : targetStatus === "pending" || p <= 0
          ? "pending"
          : "in_progress";
    return { progress: st === "completed" ? 100 : st === "pending" ? 0 : p, status: st };
  }

  const doneCount = items.filter((i) => i.done && !i.cancelled).length;
  const cancelledCount = items.filter((i) => i.cancelled).length;
  const activeCount = items.length - cancelledCount;

  if (doneCount === 0 && cancelledCount === 0) {
    return { progress: 0, status: "pending" };
  }
  if (
    (activeCount > 0 && doneCount === activeCount) ||
    (cancelledCount === items.length && (targetStatus === "completed" || targetStatus === "done"))
  ) {
    return { progress: 100, status: "completed" };
  }
  if (doneCount > 0 && doneCount < activeCount) {
    return {
      progress: Math.min(99, Math.max(1, Math.round((doneCount / activeCount) * 100))),
      status: "in_progress",
    };
  }
  if (doneCount === 0 && cancelledCount > 0 && activeCount > 0) {
    if (targetStatus === "in_progress") {
      return {
        progress: Math.min(99, Math.max(1, Math.round((cancelledCount / items.length) * 100))),
        status: "in_progress",
      };
    }
    return { progress: 0, status: "pending" };
  }
  // All cancelled without completed targetStatus
  return targetStatus === "in_progress"
    ? { progress: 50, status: "in_progress" }
    : { progress: 100, status: "completed" };
}

const ALLOWED_BUSINESS_UNITS = new Set(["KM Gift", "KM Brand", "Homeplanner"]);

function normalizeBusinessUnit(raw?: string): string {
  const trimmed = String(raw || "").trim();
  return ALLOWED_BUSINESS_UNITS.has(trimmed) ? trimmed : "KM Gift";
}

function findOrCreateCustomerId(opts: {
  name: string;
  taxCode?: string;
  contactName?: string;
  contactPhone?: string;
}): number | null {
  const cleanName = String(opts.name || "").trim();
  if (!cleanName) return null;
  const existing = db
    .prepare("SELECT id, tax_code, contact_name, contact_phone FROM pm_customers WHERE lower(trim(name)) = lower(trim(?)) LIMIT 1")
    .get(cleanName) as { id: number; tax_code?: string; contact_name?: string; contact_phone?: string } | undefined;
  if (existing) {
    const nextTax = opts.taxCode?.trim() || existing.tax_code || "";
    const nextContact = opts.contactName?.trim() || existing.contact_name || "";
    const nextPhone = opts.contactPhone?.trim() || existing.contact_phone || "";
    if (nextTax !== (existing.tax_code || "") || nextContact !== (existing.contact_name || "") || nextPhone !== (existing.contact_phone || "")) {
      db.prepare(
        "UPDATE pm_customers SET tax_code = ?, contact_name = ?, contact_phone = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?",
      ).run(nextTax, nextContact, nextPhone, existing.id);
    }
    return existing.id;
  }
  const inserted = db
    .prepare(
      `INSERT INTO pm_customers (name, tax_code, contact_name, contact_phone)
       VALUES (?, ?, ?, ?) RETURNING id`,
    )
    .get(
      cleanName,
      (opts.taxCode || "").trim(),
      (opts.contactName || "").trim(),
      (opts.contactPhone || "").trim(),
    ) as { id: number };
  return inserted.id;
}

function parseNonNegativeMarkup(val: unknown, fallback = 0): number {
  if (val === "" || val === null || val === undefined) return fallback;
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function buildEnrichedProjectsAndCustomers() {
  const customerRows = db
    .prepare("SELECT * FROM pm_customers ORDER BY id ASC")
    .all() as Array<{
      id: number;
      name: string;
      tax_code?: string;
      contact_name?: string;
      contact_phone?: string;
      notes?: string;
      created_at?: string;
    }>;
  const customersById = new Map<number, (typeof customerRows)[0]>();
  for (const c of customerRows) customersById.set(c.id, c);

  const rawProjects = db.prepare("SELECT * FROM pm_projects ORDER BY id ASC").all() as Array<{
    id: number;
    name: string;
    description?: string;
    budget?: number;
    status?: string;
    business_unit?: string;
    flow_type?: string;
    deposit_date?: string;
    contract_code?: string;
    customer_id?: number | null;
  }>;

  const allProjects = rawProjects.map((p) => {
    const pTasks = db.prepare("SELECT id, progress, status FROM pm_tasks WHERE project_id = ?").all(p.id) as {
      progress: number;
      status: string;
    }[];
    const tasks_count = pTasks.length;
    const completed_tasks = pTasks.filter((t) => t.progress >= 100 || t.status === "completed").length;
    let overall_progress = 0;
    if (tasks_count > 0) {
      const sumPct = pTasks.reduce((s, t) => s + (t.progress || 0), 0);
      overall_progress = Math.round(sumPct / tasks_count);
    }
    const stages_count =
      (db.prepare("SELECT count(*) as c FROM pm_stages WHERE project_id = ?").get(p.id) as { c: number })?.c || 0;
    const expenses_sum =
      (db.prepare("SELECT COALESCE(SUM(amount), 0) as s FROM pm_expenses WHERE project_id = ?").get(p.id) as { s: number })
        ?.s || 0;

    const pCosts = db
      .prepare(
        "SELECT item_name, vendor_name, cost_amount, quantity, markup_factor, payment_status FROM pm_project_costs WHERE project_id = ? ORDER BY id ASC",
      )
      .all(p.id) as Array<{
      item_name: string;
      vendor_name: string;
      cost_amount: number;
      quantity: number;
      markup_factor: number;
      payment_status: string;
    }>;
    let total_cost = 0;
    let total_quote = 0;
    const itemNames: string[] = [];
    const vendors = new Set<string>();
    for (const cItem of pCosts) {
      const qty = Math.max(1, Number(cItem.quantity) || 1);
      const uCost = Number(cItem.cost_amount) || 0;
      const markup = parseNonNegativeMarkup(cItem.markup_factor, 0);
      total_cost += uCost * qty;
      total_quote += Math.round(uCost * markup) * qty;
      if (cItem.item_name) itemNames.push(cItem.item_name);
      if (cItem.vendor_name) vendors.add(cItem.vendor_name);
    }

    const pRevs = db
      .prepare(
        "SELECT set_name, quantity, unit_price_excl_vat, vat_percent, show_in_quote FROM pm_project_revenues WHERE project_id = ? ORDER BY id ASC",
      )
      .all(p.id) as Array<{
      set_name: string;
      quantity: number;
      unit_price_excl_vat: number;
      vat_percent: number;
      show_in_quote: number;
    }>;

    const qMeta = db
      .prepare(
        "SELECT customer_name, customer_tax_code, contact_name, contact_phone, vat_percent FROM pm_quotations WHERE project_id = ?",
      )
      .get(p.id) as
      | {
          customer_name?: string;
          customer_tax_code?: string;
          contact_name?: string;
          contact_phone?: string;
          vat_percent?: number;
        }
      | undefined;

    const vatPct = qMeta?.vat_percent !== undefined && qMeta?.vat_percent !== null ? Number(qMeta.vat_percent) : 8;
    let total_revenue = total_quote;
    let vat_amount = Math.round((total_quote * vatPct) / 100);
    if (pRevs.length > 0) {
      let revExcl = 0;
      let revVat = 0;
      for (const rItem of pRevs) {
        if (Number(rItem.show_in_quote ?? 1) === 0) continue;
        const rQty = Math.max(1, Number(rItem.quantity) || 1);
        const rUnit = Math.max(0, Number(rItem.unit_price_excl_vat) || 0);
        const rVatPct = Math.max(0, Number(rItem.vat_percent) || 0);
        const rLine = rUnit * rQty;
        revExcl += rLine;
        revVat += Math.round((rLine * rVatPct) / 100);
      }
      total_revenue = revExcl;
      total_quote = revExcl;
      vat_amount = revVat;
    }
    // Lợi nhuận ròng = Doanh thu (chưa VAT) - Tổng chi phí
    const estimated_profit = total_revenue - total_cost;
    const profit_margin_pct = total_revenue > 0 ? Math.round((estimated_profit / total_revenue) * 100) : 0;

    const linkedCustomer = p.customer_id ? customersById.get(Number(p.customer_id)) : undefined;
    const customer_name = (linkedCustomer?.name || qMeta?.customer_name || "").trim();
    const customer_tax_code = (linkedCustomer?.tax_code || qMeta?.customer_tax_code || "").trim();
    const contact_name = (linkedCustomer?.contact_name || qMeta?.contact_name || "").trim();
    const contact_phone = (linkedCustomer?.contact_phone || qMeta?.contact_phone || "").trim();

    const items_preview = itemNames.slice(0, 2).join(", ") + (itemNames.length > 2 ? ` (+${itemNames.length - 2})` : "");
    const vendors_preview =
      Array.from(vendors).slice(0, 2).join(", ") + (vendors.size > 2 ? ` (+${vendors.size - 2})` : "");
    const paidCount = pCosts.filter((c) => String(c.payment_status || "").includes("100%")).length;
    const payment_summary = pCosts.length > 0 ? `${paidCount}/${pCosts.length} Đã TT` : "Chưa có khoản chi";

    return {
      ...p,
      business_unit: normalizeBusinessUnit(p.business_unit),
      customer_id: p.customer_id ?? null,
      customer_name,
      customer_tax_code,
      contact_name,
      contact_phone,
      tasks_count,
      completed_tasks,
      overall_progress,
      stages_count,
      expenses_sum,
      total_cost,
      total_quote,
      total_revenue: total_quote,
      vat_percent: vatPct,
      vat_amount,
      estimated_profit,
      profit_margin_pct,
      cost_items_count: pCosts.length,
      items_preview,
      vendors_preview,
      payment_summary,
    };
  });

  const customers = customerRows.map((cust) => {
    const projs = allProjects.filter((p) => Number(p.customer_id) === Number(cust.id));
    const total_revenue = projs.reduce((s, p) => s + (Number(p.total_revenue) || 0), 0);
    const total_cost = projs.reduce((s, p) => s + (Number(p.total_cost) || 0), 0);
    const total_vat = projs.reduce((s, p) => s + (Number(p.vat_amount) || 0), 0);
    const total_profit = projs.reduce((s, p) => s + (Number(p.estimated_profit) || 0), 0);
    const profit_margin_pct = total_revenue > 0 ? Math.round((total_profit / total_revenue) * 100) : 0;
    const unit_counts = {
      km_gift: projs.filter((p) => p.business_unit === "KM Gift").length,
      km_brand: projs.filter((p) => p.business_unit === "KM Brand").length,
      homeplanner: projs.filter((p) => p.business_unit === "Homeplanner").length,
    };
    return {
      ...cust,
      customer_type: (cust as { customer_type?: string }).customer_type === "retail" ? "retail" : "enterprise",
      projects_count: projs.length,
      unit_counts,
      total_revenue,
      total_cost,
      total_vat,
      total_profit,
      profit_margin_pct,
    };
  });

  return { allProjects, customers };
}

function checkPortalAdminPin(c: Context): boolean {
  if (isPortalAuthBypassed()) return true;
  const sessionUser = getPortalSessionUser(c);
  return Boolean(sessionUser && sessionUser.role === "admin");
}

// Nhân viên VP không được nhận doanh thu tổng hợp và lợi nhuận: cắt ngay ở máy chủ
const HIDDEN_STAT_KEYS = new Set([
  "total_quote", "total_revenue", "vat_amount", "total_vat", "total_profit", "estimated_profit", "profit_margin_pct",
]);

async function hideMoneyTotals(c: Context): Promise<void> {
  const path = c.req.path;
  const isStats = path.endsWith("/api/data") || path.endsWith("/api/customers");
  const isCosts = /\/api\/projects\/\d+\/costs$/.test(path);
  if (c.req.method !== "GET" || (!isStats && !isCosts) || !c.res.ok) return;
  const body = (await c.res.clone().json()) as { summary?: Record<string, unknown> };
  let text: string;
  if (isStats) {
    text = JSON.stringify(body, (key, value) => (HIDDEN_STAT_KEYS.has(key) ? undefined : value));
  } else {
    // Giữ tổng giá trị báo giá của dự án vì hợp đồng và đề nghị tạm ứng cần in ra
    delete body.summary?.estimatedProfit;
    delete body.summary?.profitMarginPct;
    text = JSON.stringify(body);
  }
  c.res = new Response(text, { status: c.res.status, headers: c.res.headers });
}

const isPortalAuthBypassed = () =>
  process.env.NODE_ENV === "test" && process.env.PORTAL_ENFORCE_AUTH !== "1";

export const portalRoutes = new Hono()
  // Bảo vệ toàn bộ /portal/api/* (trừ /api/auth/*) bằng phiên đăng nhập Admin/Tài khoản con
  .use("/api/*", async (c, next) => {
    const reqPath = c.req.path;
    if (
      reqPath.endsWith("/api/auth/status") ||
      reqPath.endsWith("/api/auth/setup-admin") ||
      reqPath.endsWith("/api/auth/login") ||
      reqPath.endsWith("/api/auth/logout")
    ) {
      return next();
    }
    if (isPortalAuthBypassed()) {
      return next();
    }
    const user = getPortalSessionUser(c);
    if (!user) {
      return c.json({ ok: false, error: "Chưa đăng nhập" }, 401);
    }
    // Tài khoản Chỉ xem: chặn mọi thao tác ghi, trừ đổi mật khẩu của chính mình
    if (
      user.role === "viewer" &&
      !["GET", "HEAD", "OPTIONS"].includes(c.req.method) &&
      !reqPath.endsWith("/api/auth/change-password") &&
      !reqPath.endsWith("/api/doc-history") // chỉ ghi nhật ký in chứng từ
    ) {
      return c.json({ ok: false, error: "Tài khoản Chỉ xem không được thêm, sửa hoặc xoá" }, 403);
    }
    if (
      (reqPath.includes("/api/users") ||
        reqPath.includes("/api/admin/") ||
        reqPath.includes("/api/personal-zalo") ||
        reqPath.includes("/api/bot-forwarding")) &&
      user.role !== "admin"
    ) {
      return c.json({ ok: false, error: "Chỉ tài khoản Admin mới có quyền này" }, 403);
    }
    // PM và Admin được xoá; Nhân viên VP chỉ điền và sửa
    if (c.req.method === "DELETE" && user.role !== "admin" && user.role !== "pm") {
      return c.json({ ok: false, error: "Chỉ Admin hoặc PM mới có quyền xoá" }, 403);
    }
    await next();
    if (user.role === "lead") await hideMoneyTotals(c);
  })

  // Hồ sơ Nhà cung cấp / Freelancer (đặt sau middleware đăng nhập ở trên)
  .route("/api/vendors", vendorRoutes)
  .route("/api/doc-history", docHistoryRoutes)
  .route("/api/vendor-orders", vendorOrderRoutes)
  .route("/api/contract-changes", contractChangeRoutes)
  .route("/api/customer-payments", customerPaymentRoutes)

  // Icon tab trình duyệt (công khai, trang đăng nhập cũng dùng)
  .get("/km-icon.png", (c) => c.body(new Uint8Array(KM_FAVICON_PNG), 200, { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" }))
  .get("/km-touch-icon.png", (c) => c.body(new Uint8Array(KM_TOUCH_ICON_PNG), 200, { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" }))

  // Trang Giao Diện Portal (Workspace Hiện Đại) — yêu cầu đăng nhập hoặc thiết lập Admin lần đầu
  .get("/", (c) => {
    if (!isPortalAuthBypassed()) {
      const user = getPortalSessionUser(c);
      if (!user) {
        return c.html(renderPortalAuthHtml(!hasPortalAdmin()));
      }
    }
    c.header("Cache-Control", "no-store, no-cache, must-revalidate");
    return c.html(renderPortalHtml());
  })

  // Trạng thái xác thực Portal
  .get("/api/auth/status", (c) => {
    const user = getPortalSessionUser(c);
    return c.json({
      ok: true,
      needsSetup: !hasPortalAdmin(),
      authenticated: Boolean(user),
      user,
    });
  })

  // Thiết lập tài khoản Admin lần đầu (chỉ cho phép khi chưa có Admin nào trong DB)
  .post("/api/auth/setup-admin", async (c) => {
    ensurePortalAuthTables();
    if (hasPortalAdmin()) {
      return c.json({ ok: false, error: "Tài khoản Admin đã được thiết lập trước đó" }, 403);
    }
    const body = await c.req.json<{ username?: string; displayName?: string; password?: string }>();
    const username = normalizeUsername(body.username || "");
    const displayName = (body.displayName || "").trim() || username;
    const password = String(body.password || "");
    if (!isValidUsername(username)) {
      return c.json({ ok: false, error: "Tên đăng nhập chỉ gồm chữ thường, số, ., _, - (3-32 ký tự)" }, 400);
    }
    if (password.length < 8) {
      return c.json({ ok: false, error: "Mật khẩu Admin phải có ít nhất 8 ký tự" }, 400);
    }
    const passwordHash = hashPortalPassword(password);
    const row = db
      .prepare(
        `INSERT INTO portal_users (username, display_name, password_hash, role, is_active)
         VALUES (?, ?, ?, 'admin', 1) RETURNING id, username, display_name, role, is_active, created_at`,
      )
      .get(username, displayName, passwordHash) as {
      id: number;
      username: string;
      display_name: string;
      role: string;
      is_active: number;
      created_at: string;
    };
    const token = createPortalSession(row.id);
    setPortalSessionCookie(c, token);
    return c.json({
      ok: true,
      user: {
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        role: "admin",
        isActive: true,
        createdAt: row.created_at,
      },
    });
  })

  // Đăng nhập bằng Số điện thoại hoặc Tên đăng nhập (chỉ Admin, PM, Người phụ trách dự án)
  .post("/api/auth/login", async (c) => {
    ensurePortalAuthTables();
    if (!checkPortalLoginRateLimit(c)) {
      return c.json({ ok: false, error: "Thử đăng nhập quá nhiều lần, vui lòng đợi 1 phút" }, 429);
    }
    const body = await c.req.json<{ username?: string; phone?: string; password?: string }>();
    const rawLogin = (body.username || body.phone || "").trim();
    const loginUser = normalizeUsername(rawLogin);
    const loginPhone = normalizePhone(rawLogin);
    const password = String(body.password || "");
    if (!rawLogin || !password) {
      return c.json({ ok: false, error: "Vui lòng nhập số điện thoại (hoặc tên đăng nhập) và mật khẩu" }, 400);
    }
    const row = db
      .prepare(
        "SELECT id, username, phone, display_name, password_hash, role, is_active, created_at FROM portal_users WHERE username = ? OR (phone != '' AND phone = ?) LIMIT 1",
      )
      .get(loginUser, loginPhone) as
      | {
          id: number;
          username: string;
          phone: string;
          display_name: string;
          password_hash: string;
          role: string;
          is_active: number;
          created_at: string;
        }
      | undefined;

    if (!row || row.is_active !== 1) {
      return c.json({ ok: false, error: "Tài khoản hoặc mật khẩu không đúng" }, 401);
    }

    const role = normalizePortalRole(row.role);
    if (!canPortalRoleLogin(role)) {
      return c.json(
        {
          ok: false,
          error: "Tài khoản Người thực hiện dự án không có quyền đăng nhập web — chỉ gửi báo cáo và file qua Zalo.",
        },
        403,
      );
    }

    if (!row.password_hash || !verifyPortalPassword(password, row.password_hash)) {
      return c.json({ ok: false, error: "Tài khoản hoặc mật khẩu không đúng" }, 401);
    }

    const token = createPortalSession(row.id);
    setPortalSessionCookie(c, token);
    return c.json({
      ok: true,
      user: {
        id: row.id,
        username: row.username,
        phone: row.phone || "",
        displayName: row.display_name || row.username,
        role,
        isActive: true,
        createdAt: row.created_at,
      },
    });
  })

  // Đăng xuất
  .post("/api/auth/logout", (c) => {
    revokePortalSession(getCookie(c, PORTAL_SESSION_COOKIE));
    clearPortalSessionCookie(c);
    return c.json({ ok: true });
  })

  // Đổi mật khẩu của chính mình
  .post("/api/auth/change-password", async (c) => {
    const user = getPortalSessionUser(c);
    if (!user) return c.json({ ok: false, error: "Chưa đăng nhập" }, 401);
    const body = await c.req.json<{ currentPassword?: string; newPassword?: string }>();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    if (newPassword.length < 8) {
      return c.json({ ok: false, error: "Mật khẩu mới phải có ít nhất 8 ký tự" }, 400);
    }
    const row = db.prepare("SELECT password_hash FROM portal_users WHERE id = ?").get(user.id) as
      | { password_hash: string }
      | undefined;
    if (!row || !verifyPortalPassword(currentPassword, row.password_hash)) {
      return c.json({ ok: false, error: "Mật khẩu hiện tại không đúng" }, 401);
    }
    db.prepare(
      "UPDATE portal_users SET password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?",
    ).run(hashPortalPassword(newPassword), user.id);
    return c.json({ ok: true });
  })

  // Danh sách nhân sự & tài khoản theo SĐT (chỉ Admin)
  .get("/api/users", (c) => {
    ensurePortalAuthTables();
    const rows = db
      .prepare(
        `SELECT u.id, u.username, u.phone, u.display_name as displayName, u.role, u.is_active as isActive, u.created_at as createdAt,
                COALESCE(m.thread_id, '') as zaloThreadId
         FROM portal_users u
         LEFT JOIN pm_members m ON u.phone != '' AND m.phone = u.phone
         ORDER BY CASE u.role WHEN 'admin' THEN 1 WHEN 'pm' THEN 2 WHEN 'lead' THEN 3 ELSE 4 END, u.id ASC`,
      )
      .all() as Array<{
      id: number;
      username: string;
      phone: string;
      displayName: string;
      role: string;
      isActive: number;
      createdAt: string;
      zaloThreadId: string;
    }>;
    return c.json({
      ok: true,
      users: rows.map((r) => {
        const role = normalizePortalRole(r.role);
        return {
          ...r,
          role,
          canLogin: canPortalRoleLogin(role),
          zaloConnected: Boolean(r.zaloThreadId),
          isActive: r.isActive === 1,
        };
      }),
    });
  })

  // Tạo tài khoản / nhân sự theo SĐT Zalo (chỉ Admin)
  .post("/api/users", async (c) => {
    ensurePortalAuthTables();
    const body = await c.req.json<{
      phone?: string;
      username?: string;
      displayName?: string;
      password?: string;
      role?: string;
    }>();
    const phone = normalizePhone(body.phone || "");
    const role = normalizePortalRole(body.role);
    const canLogin = canPortalRoleLogin(role);
    const username = normalizeUsername(body.username || "") || phone;
    const displayName = (body.displayName || "").trim() || username;
    const password = String(body.password || "");

    if (phone && !isValidPhone(phone)) {
      return c.json({ ok: false, error: "Số điện thoại Việt Nam không hợp lệ (vd: 0912345678)" }, 400);
    }
    if (!phone && role !== "admin") {
      return c.json({ ok: false, error: "Vui lòng nhập Số điện thoại Zalo để quản lý nhân sự" }, 400);
    }
    if (!isValidUsername(username)) {
      return c.json({ ok: false, error: "Tên đăng nhập hoặc SĐT không hợp lệ" }, 400);
    }
    if (canLogin && password.length < 8) {
      return c.json({ ok: false, error: "Vai trò được vào web cần mật khẩu tối thiểu 8 ký tự" }, 400);
    }

    const exists = db
      .prepare("SELECT id FROM portal_users WHERE username = ? OR (? != '' AND phone = ?)")
      .get(username, phone, phone);
    if (exists) {
      return c.json({ ok: false, error: "Số điện thoại hoặc tên đăng nhập này đã tồn tại" }, 409);
    }

    const passwordHash = canLogin ? hashPortalPassword(password) : "";
    const row = db
      .prepare(
        `INSERT INTO portal_users (username, phone, display_name, password_hash, role, is_active)
         VALUES (?, ?, ?, ?, ?, 1) RETURNING id, username, phone, display_name, role, is_active, created_at`,
      )
      .get(username, phone, displayName, passwordHash, role) as {
      id: number;
      username: string;
      phone: string;
      display_name: string;
      role: string;
      is_active: number;
      created_at: string;
    };

    if (phone) {
      syncPortalUserToPmMember({ phone, displayName, role });
    }

    return c.json({
      ok: true,
      user: {
        id: row.id,
        username: row.username,
        phone: row.phone,
        displayName: row.display_name,
        role,
        canLogin,
        isActive: row.is_active === 1,
        createdAt: row.created_at,
      },
    });
  })

  // Cập nhật / Khóa / Đổi mật khẩu / Đổi vai trò nhân sự (chỉ Admin)
  .patch("/api/users/:id", async (c) => {
    const actor = getPortalSessionUser(c);
    const id = Number(c.req.param("id"));
    if (!Number.isInteger(id) || id <= 0) return c.json({ ok: false, error: "ID không hợp lệ" }, 400);
    const body = await c.req.json<{
      phone?: string;
      displayName?: string;
      password?: string;
      isActive?: boolean;
      role?: string;
    }>();
    const existing = db
      .prepare("SELECT id, phone, display_name, role, password_hash FROM portal_users WHERE id = ?")
      .get(id) as
      | { id: number; phone: string; display_name: string; role: string; password_hash: string }
      | undefined;
    if (!existing) return c.json({ ok: false, error: "Không tìm thấy tài khoản" }, 404);
    if (actor && actor.id === id && body.isActive === false) {
      return c.json({ ok: false, error: "Không thể tự khóa tài khoản đang đăng nhập" }, 400);
    }

    const nextRole = body.role !== undefined && (!actor || actor.id !== id)
      ? normalizePortalRole(body.role)
      : normalizePortalRole(existing.role);
    const nextPhone = body.phone !== undefined ? normalizePhone(body.phone) : existing.phone;
    if (nextPhone && !isValidPhone(nextPhone)) {
      return c.json({ ok: false, error: "Số điện thoại Việt Nam không hợp lệ" }, 400);
    }
    const nextName = body.displayName !== undefined ? body.displayName.trim() : existing.display_name;

    if (body.password !== undefined && body.password !== "") {
      if (String(body.password).length < 8) {
        return c.json({ ok: false, error: "Mật khẩu mới phải có ít nhất 8 ký tự" }, 400);
      }
      db.prepare("UPDATE portal_users SET password_hash = ? WHERE id = ?").run(
        hashPortalPassword(String(body.password)),
        id,
      );
    } else if (body.role !== undefined && canPortalRoleLogin(nextRole) && !existing.password_hash) {
      return c.json({ ok: false, error: "Khi nâng quyền lên vai trò vào web cần đặt mật khẩu (>= 8 ký tự)" }, 400);
    }

    db.prepare("UPDATE portal_users SET phone = ?, display_name = ?, role = ? WHERE id = ?").run(
      nextPhone,
      nextName,
      nextRole,
      id,
    );
    if (!canPortalRoleLogin(nextRole)) {
      db.prepare("DELETE FROM portal_sessions WHERE user_id = ?").run(id);
    }

    if (body.isActive !== undefined) {
      db.prepare("UPDATE portal_users SET is_active = ? WHERE id = ?").run(body.isActive ? 1 : 0, id);
      if (!body.isActive) {
        db.prepare("DELETE FROM portal_sessions WHERE user_id = ?").run(id);
      }
    }

    syncPortalUserToPmMember({
      phone: nextPhone,
      displayName: nextName,
      role: nextRole,
      previousPhone: existing.phone,
    });
    return c.json({ ok: true });
  })

  // Xoá nhân sự / tài khoản (chỉ Admin)
  .delete("/api/users/:id", (c) => {
    const actor = getPortalSessionUser(c);
    const id = Number(c.req.param("id"));
    if (!Number.isInteger(id) || id <= 0) return c.json({ ok: false, error: "ID không hợp lệ" }, 400);
    if (actor && actor.id === id) {
      return c.json({ ok: false, error: "Không thể tự xoá tài khoản Admin đang đăng nhập" }, 400);
    }
    const existing = db.prepare("SELECT phone FROM portal_users WHERE id = ?").get(id) as
      | { phone?: string }
      | undefined;
    db.prepare("DELETE FROM portal_sessions WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM portal_users WHERE id = ?").run(id);
    if (existing?.phone) {
      db.prepare("DELETE FROM pm_members WHERE phone = ?").run(existing.phone);
    }
    return c.json({ ok: true });
  })

  // API Đăng nhập / Kiểm tra mã PIN bảo mật
  .post("/api/login", async (c) => {
    const { phone, pin } = await c.req.json<{ phone?: string; pin?: string }>();
    if (!phone) return c.json({ ok: false, error: "Vui lòng nhập số điện thoại" }, 400);

    const cleanPhone = phone.trim();
    const cleanPin = (pin || "").trim();

    if (cleanPhone === "admin") {
      if (cleanPin === "admin" || cleanPin === "123456") {
        return c.json({
          ok: true,
          user: {
            phone: "admin",
            name: "Quản Trị Viên (Tôi)",
            role: "admin",
            isAdmin: true,
            isManager: true,
            isMember: false,
            isViewer: false
          }
        });
      }
      return c.json({ ok: false, error: "Mã PIN của Quản Trị Viên không chính xác (mặc định 123456)" }, 401);
    }

    const member = db.prepare("SELECT * FROM pm_members WHERE phone = ?").get(cleanPhone) as {
      phone: string;
      name: string;
      role: string;
      pin?: string;
    } | undefined;

    if (!member) {
      return c.json({ ok: false, error: "Số điện thoại chưa được đăng ký trong hệ thống" }, 404);
    }

    const expectedPin = member.pin || "123456";
    if (cleanPin && cleanPin !== expectedPin) {
      return c.json({ ok: false, error: "Mã PIN bảo mật không đúng" }, 401);
    }

    const role = member.role || "member";
    return c.json({
      ok: true,
      user: {
        phone: member.phone,
        name: member.name,
        role: role,
        isAdmin: role === "admin",
        isManager: role === "manager" || role === "admin",
        isMember: role === "member",
        isViewer: role === "viewer"
      }
    });
  })

  // API Lấy dữ liệu Portal theo phone và projectId (Enriched với thống kê cho từng dự án)
  .get("/api/data", (c) => {
    const phone = c.req.query("phone") || "admin";
    const projectIdParam = c.req.query("projectId");

    let currentUser = {
      phone: "admin",
      name: "Quản Trị Viên (Tôi)",
      role: "admin",
      isAdmin: true,
      isManager: true,
      isMember: false,
      isViewer: false
    };

    if (phone !== "admin") {
      const mem = db.prepare("SELECT * FROM pm_members WHERE phone = ?").get(phone) as {
        phone: string;
        name: string;
        role: string;
      } | undefined;

      if (mem) {
        currentUser = {
          phone: mem.phone,
          name: mem.name,
          role: mem.role || "member",
          isAdmin: mem.role === "admin",
          isManager: mem.role === "manager" || mem.role === "admin",
          isMember: mem.role === "member",
          isViewer: mem.role === "viewer"
        };
      } else {
        currentUser = {
          phone,
          name: "Người Dùng",
          role: "viewer",
          isAdmin: false,
          isManager: false,
          isMember: false,
          isViewer: true
        };
      }
    }

    const { allProjects, customers } = buildEnrichedProjectsAndCustomers();

    const activeProjectId = Number(projectIdParam) || (allProjects[0]?.id as number) || 1;
    const activeProject = allProjects.find(p => p.id === activeProjectId) || allProjects[0] || null;

    // Giai đoạn của dự án này
    const stages = db.prepare("SELECT * FROM pm_stages WHERE project_id = ? ORDER BY step_order ASC").all(activeProjectId) as {
      id: number;
      step_order: number;
      title: string;
      description?: string;
      status?: string;
    }[];

    // Công việc của dự án này
    const rawTasks = db.prepare("SELECT * FROM pm_tasks WHERE project_id = ? ORDER BY id DESC").all(activeProjectId) as {
      id: number;
      project_id: number;
      stage_id: number;
      title: string;
      description?: string;
      assigned_phone?: string;
      deadline?: string;
      status?: string;
      progress?: number;
      checklist?: string;
      assignees?: string;
    }[];

    // Chi phí phát sinh của dự án này
    const expenses = db.prepare("SELECT * FROM pm_expenses WHERE project_id = ? ORDER BY id DESC").all(activeProjectId) as {
      id: number;
      project_id: number;
      task_id?: number | null;
      title: string;
      amount: number;
      category?: string;
      spent_by?: string;
      spent_at?: string;
      note?: string;
    }[];

    // Danh sách thành viên
    const members = db.prepare("SELECT id, phone, name, role, avatar, thread_id, email FROM pm_members").all() as {
      id: number;
      phone: string;
      name: string;
      role: string;
      avatar?: string;
      thread_id?: string;
      email?: string;
    }[];

    const membersMap = new Map<string, string>();
    members.forEach(m => membersMap.set(m.phone, m.name));

    const taskExpensesMap = new Map<number, number>();
    expenses.forEach(e => {
      if (e.task_id) {
        taskExpensesMap.set(e.task_id, (taskExpensesMap.get(e.task_id) || 0) + (Number(e.amount) || 0));
      }
    });

    const stagesMap = new Map<number, string>();
    stages.forEach(s => stagesMap.set(s.id, s.title));

    const assetRows = db
      .prepare(
        `SELECT id, task_id, project_id, asset_type, title, original_url, local_path, mime_type, sender_name, sent_at
         FROM pm_collected_assets
         WHERE task_id IS NOT NULL OR project_id = ?
         ORDER BY id DESC`,
      )
      .all(activeProjectId) as Array<{
      id: number;
      task_id: number | null;
      project_id: number | null;
      asset_type: string;
      title: string;
      original_url: string;
      local_path: string;
      mime_type: string;
      sender_name: string;
      sent_at: string;
    }>;
    const taskAssetsMap = new Map<number, typeof assetRows>();
    for (const a of assetRows) {
      if (a.task_id) {
        const list = taskAssetsMap.get(a.task_id) || [];
        list.push(a);
        taskAssetsMap.set(a.task_id, list);
      }
    }

    const tasks = rawTasks.map(t => {
      let checklistArr: PortalChecklistItem[] = [];
      try {
        if (t.checklist) checklistArr = JSON.parse(t.checklist);
      } catch {
        checklistArr = [];
      }

      const taskAssets = (taskAssetsMap.get(t.id) || []).map((a) => ({
        id: a.id,
        asset_type: a.asset_type,
        title: a.title,
        sender_name: a.sender_name,
        sent_at: a.sent_at,
        view_url: `/portal/api/assets/${a.id}/view`,
      }));

      return {
        ...t,
        assigned_name: t.assigned_phone ? (membersMap.get(t.assigned_phone) || t.assigned_phone) : "",
        stage_title: stagesMap.get(t.stage_id) || `Bước ${t.stage_id}`,
        checklist: checklistArr,
        zalo_assets: taskAssets,
        expenses_sum: taskExpensesMap.get(t.id) || 0,
        gcal_link: taoLinkGoogleCalendarWeb({
          title: t.title,
          description: t.description,
          deadline: t.deadline,
          stage_title: stagesMap.get(t.stage_id) || ""
        })
      };
    });

    const smtp = getSmtpConfig();
    const smtpConfigured = !!(smtp.host && smtp.user);

    const productRows = db
      .prepare("SELECT * FROM pm_products ORDER BY id ASC")
      .all() as Array<{
        id: number;
        name: string;
        code?: string;
        description?: string;
        image_url?: string;
        default_flow_type?: string;
        custom_stages_json?: string;
        ready_stages_json?: string;
        options_json?: string;
      }>;
    const products = productRows.map((pr) => {
      let custom_stages: ProductStageDef[] = [];
      let ready_stages: ProductStageDef[] = [];
      let options: ProductSlaOptions = {};
      try {
        custom_stages = JSON.parse(pr.custom_stages_json || "[]");
      } catch {
        custom_stages = [];
      }
      try {
        ready_stages = JSON.parse(pr.ready_stages_json || "[]");
      } catch {
        ready_stages = [];
      }
      try {
        options = JSON.parse(pr.options_json || "{}");
      } catch {
        options = {};
      }
      return {
        id: pr.id,
        name: pr.name,
        code: pr.code || "",
        description: pr.description || "",
        image_url: pr.image_url || "",
        default_flow_type: pr.default_flow_type === "ready_stock" ? "ready_stock" : "customised",
        custom_stages,
        ready_stages,
        options,
      };
    });

    const projectProducts = activeProject
      ? (
          db
            .prepare("SELECT * FROM pm_project_products WHERE project_id = ? ORDER BY id ASC")
            .all(activeProject.id) as Array<{
            id: number;
            project_id: number;
            product_id?: number | null;
            product_name: string;
            flow_type?: string;
            start_date?: string;
            options_json?: string;
          }>
        ).map((pp) => {
          let options: ProductSlaOptions = {};
          try {
            options = JSON.parse(pp.options_json || "{}");
          } catch {
            options = {};
          }
          const ppStages = stages.filter((s: any) => Number(s.project_product_id) === Number(pp.id));
          const total_days = ppStages.reduce((sum: number, s: any) => sum + (Number(s.sla_days) || 0), 0);
          const estimated_finish_date =
            ppStages.length > 0 ? String((ppStages[ppStages.length - 1] as any).end_date || "") : pp.start_date || "";
          return {
            id: pp.id,
            project_id: pp.project_id,
            product_id: pp.product_id ?? null,
            product_name: pp.product_name,
            flow_type: pp.flow_type === "ready_stock" ? "ready_stock" : "customised",
            start_date: pp.start_date || activeProject.deposit_date || new Date().toISOString().slice(0, 10),
            options,
            stages_count: ppStages.length,
            total_days,
            estimated_finish_date,
          };
        })
      : [];

    return c.json({
      currentUser,
      projects: allProjects,
      customers,
      products,
      projectProducts,
      activeProject,
      stages,
      tasks,
      expenses,
      members,
      smtpConfigured: currentUser.isAdmin ? smtpConfigured : false
    });
  })

  // API Quản lý Khách hàng (1 Khách hàng -> nhiều Dự án KM Gift / KM Brand / Homeplanner)
  .get("/api/customers", (c) => {
    const { allProjects, customers } = buildEnrichedProjectsAndCustomers();
    return c.json({ ok: true, customers, projects: allProjects });
  })

  .post("/api/customers", async (c) => {
    const body = await c.req.json<{
      name: string;
      customer_type?: "retail" | "enterprise" | string;
      tax_code?: string;
      contact_name?: string;
      contact_phone?: string;
      notes?: string;
      logo_url?: string;
    }>();
    if (!body.name?.trim()) return c.json({ ok: false, error: "Vui lòng nhập tên khách hàng / doanh nghiệp" }, 400);
    const customerType = body.customer_type === "retail" ? "retail" : "enterprise";
    const row = db
      .prepare(
        `INSERT INTO pm_customers (name, customer_type, tax_code, contact_name, contact_phone, notes, logo_url)
         VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *`,
      )
      .get(
        body.name.trim(),
        customerType,
        (body.tax_code || "").trim(),
        (body.contact_name || "").trim(),
        (body.contact_phone || "").trim(),
        (body.notes || "").trim(),
        (body.logo_url || "").trim(),
      ) as { id: number; name: string; customer_type: string; logo_url?: string };
    return c.json({ ok: true, id: row.id, customer: row });
  })

  .patch("/api/customers/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const existing = db.prepare("SELECT * FROM pm_customers WHERE id = ?").get(id) as
      | {
          id: number;
          name: string;
          customer_type?: string;
          tax_code?: string;
          contact_name?: string;
          contact_phone?: string;
          notes?: string;
          logo_url?: string;
        }
      | undefined;
    if (!existing) return c.json({ ok: false, error: "Không tìm thấy khách hàng" }, 404);

    const body = await c.req.json<{
      name?: string;
      customer_type?: "retail" | "enterprise" | string;
      tax_code?: string;
      contact_name?: string;
      contact_phone?: string;
      notes?: string;
      logo_url?: string;
    }>();
    const nextName = body.name !== undefined ? body.name.trim() || existing.name : existing.name;
    const nextType =
      body.customer_type !== undefined
        ? body.customer_type === "retail"
          ? "retail"
          : "enterprise"
        : existing.customer_type === "retail"
          ? "retail"
          : "enterprise";
    const nextTax = body.tax_code !== undefined ? body.tax_code.trim() : existing.tax_code || "";
    const nextContact = body.contact_name !== undefined ? body.contact_name.trim() : existing.contact_name || "";
    const nextPhone = body.contact_phone !== undefined ? body.contact_phone.trim() : existing.contact_phone || "";
    const nextNotes = body.notes !== undefined ? body.notes.trim() : existing.notes || "";
    const nextLogo = body.logo_url !== undefined ? body.logo_url.trim() : existing.logo_url || "";

    db.prepare(
      `UPDATE pm_customers
       SET name = ?, customer_type = ?, tax_code = ?, contact_name = ?, contact_phone = ?, notes = ?, logo_url = ?,
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = ?`,
    ).run(nextName, nextType, nextTax, nextContact, nextPhone, nextNotes, nextLogo, id);

    // Đồng bộ thông tin khách hàng sang bảng báo giá của các dự án thuộc khách hàng này
    const combinedRep = [nextContact, nextPhone].filter(Boolean).join(" - ");
    db.prepare(
      `UPDATE pm_quotations
       SET customer_name = ?, customer_tax_code = ?, contact_name = ?, contact_phone = ?, customer_rep = ?
       WHERE project_id IN (SELECT id FROM pm_projects WHERE customer_id = ?)`,
    ).run(nextName, nextTax, nextContact, nextPhone, combinedRep, id);

    return c.json({ ok: true });
  })

  .delete("/api/customers/:id", (c) => {
    const id = Number(c.req.param("id"));
    db.prepare("UPDATE pm_projects SET customer_id = NULL WHERE customer_id = ?").run(id);
    db.prepare("DELETE FROM pm_customers WHERE id = ?").run(id);
    return c.json({ ok: true });
  })

  // API Danh mục Sản phẩm & Timeline SLA chuẩn (tạo sẵn Bookmark + cho phép tạo/sửa sản phẩm mới)
  .get("/api/products", (c) => {
    const rows = db.prepare("SELECT * FROM pm_products ORDER BY id ASC").all() as Array<{
      id: number;
      name: string;
      code?: string;
      description?: string;
      image_url?: string;
      default_flow_type?: string;
      custom_stages_json?: string;
      ready_stages_json?: string;
      options_json?: string;
    }>;
    const products = rows.map((pr) => {
      let custom_stages: ProductStageDef[] = [];
      let ready_stages: ProductStageDef[] = [];
      let options: ProductSlaOptions = {};
      try {
        custom_stages = JSON.parse(pr.custom_stages_json || "[]");
      } catch {
        custom_stages = [];
      }
      try {
        ready_stages = JSON.parse(pr.ready_stages_json || "[]");
      } catch {
        ready_stages = [];
      }
      try {
        options = JSON.parse(pr.options_json || "{}");
      } catch {
        options = {};
      }
      return {
        id: pr.id,
        name: pr.name,
        code: pr.code || "",
        description: pr.description || "",
        image_url: pr.image_url || "",
        default_flow_type: pr.default_flow_type === "ready_stock" ? "ready_stock" : "customised",
        custom_stages,
        ready_stages,
        options,
      };
    });
    return c.json({ ok: true, products });
  })

  .post("/api/products", async (c) => {
    const body = await c.req.json<{
      name?: string;
      code?: string;
      description?: string;
      image_url?: string;
      default_flow_type?: KmGiftFlowType;
      custom_stages?: ProductStageDef[];
      ready_stages?: ProductStageDef[];
      options?: ProductSlaOptions;
    }>();
    if (!body.name?.trim()) return c.json({ ok: false, error: "Vui lòng nhập tên sản phẩm" }, 400);
    const defaultFlow: KmGiftFlowType = body.default_flow_type === "ready_stock" ? "ready_stock" : "customised";
    const customStages =
      Array.isArray(body.custom_stages) && body.custom_stages.length > 0 ? body.custom_stages : BOOKMARK_CUSTOM_STAGES;
    const readyStages =
      Array.isArray(body.ready_stages) && body.ready_stages.length > 0 ? body.ready_stages : BOOKMARK_READY_STOCK_STAGES;
    const options = body.options || {
      goldPlating: false,
      goldPlatingDays: 5,
      shippingMethod: "official",
      shippingDays: 18,
      woodEngraving: false,
      woodEngravingDays: 2,
    };
    const row = db
      .prepare(
        `INSERT INTO pm_products (name, code, description, image_url, default_flow_type, custom_stages_json, ready_stages_json, options_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .get(
        body.name.trim(),
        (body.code || "").trim(),
        (body.description || "").trim(),
        (body.image_url || "").trim(),
        defaultFlow,
        JSON.stringify(customStages),
        JSON.stringify(readyStages),
        JSON.stringify(options),
      ) as { id: number };
    return c.json({ ok: true, id: row.id });
  })

  .patch("/api/products/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const existing = db.prepare("SELECT * FROM pm_products WHERE id = ?").get(id) as
      | {
          id: number;
          name: string;
          code?: string;
          description?: string;
          image_url?: string;
          default_flow_type?: string;
          custom_stages_json?: string;
          ready_stages_json?: string;
          options_json?: string;
        }
      | undefined;
    if (!existing) return c.json({ ok: false, error: "Không tìm thấy sản phẩm" }, 404);
    const body = await c.req.json<{
      name?: string;
      code?: string;
      description?: string;
      image_url?: string;
      default_flow_type?: KmGiftFlowType;
      custom_stages?: ProductStageDef[];
      ready_stages?: ProductStageDef[];
      options?: ProductSlaOptions;
    }>();
    const nextName = body.name !== undefined ? body.name.trim() || existing.name : existing.name;
    const nextCode = body.code !== undefined ? body.code.trim() : existing.code || "";
    const nextDesc = body.description !== undefined ? body.description.trim() : existing.description || "";
    const nextImg = body.image_url !== undefined ? body.image_url.trim() : existing.image_url || "";
    const nextFlow =
      body.default_flow_type !== undefined
        ? body.default_flow_type === "ready_stock"
          ? "ready_stock"
          : "customised"
        : existing.default_flow_type === "ready_stock"
          ? "ready_stock"
          : "customised";
    const nextCustomJson =
      body.custom_stages !== undefined ? JSON.stringify(body.custom_stages) : existing.custom_stages_json || "[]";
    const nextReadyJson =
      body.ready_stages !== undefined ? JSON.stringify(body.ready_stages) : existing.ready_stages_json || "[]";
    const nextOptsJson = body.options !== undefined ? JSON.stringify(body.options) : existing.options_json || "{}";

    db.prepare(
      `UPDATE pm_products
       SET name = ?, code = ?, description = ?, image_url = ?, default_flow_type = ?,
           custom_stages_json = ?, ready_stages_json = ?, options_json = ?,
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = ?`,
    ).run(nextName, nextCode, nextDesc, nextImg, nextFlow, nextCustomJson, nextReadyJson, nextOptsJson, id);
    return c.json({ ok: true });
  })

  .delete("/api/products/:id", (c) => {
    const id = Number(c.req.param("id"));
    db.prepare("DELETE FROM pm_products WHERE id = ?").run(id);
    return c.json({ ok: true });
  })

  // API Chọn sản phẩm trong Dự án & tự động tạo / tính lại SLA + Giai đoạn cho từng sản phẩm
  .post("/api/projects/:id/products", async (c) => {
    const projectId = Number(c.req.param("id"));
    const proj = db.prepare("SELECT id, deposit_date FROM pm_projects WHERE id = ?").get(projectId) as
      | { id: number; deposit_date?: string }
      | undefined;
    if (!proj) return c.json({ ok: false, error: "Không tìm thấy dự án" }, 404);

    const body = await c.req.json<{
      productId?: number | null;
      productName?: string;
      flowType?: KmGiftFlowType;
      startDate?: string;
      options?: ProductSlaOptions;
    }>();

    let prodRow:
      | {
          id: number;
          name: string;
          default_flow_type?: string;
          custom_stages_json?: string;
          ready_stages_json?: string;
          options_json?: string;
        }
      | undefined;
    if (body.productId) {
      prodRow = db.prepare("SELECT * FROM pm_products WHERE id = ?").get(Number(body.productId)) as typeof prodRow;
    }

    const productName = (body.productName || prodRow?.name || "").trim();
    if (!productName) return c.json({ ok: false, error: "Vui lòng chọn hoặc nhập tên sản phẩm" }, 400);

    const flowType: KmGiftFlowType =
      body.flowType === "ready_stock" || (!body.flowType && prodRow?.default_flow_type === "ready_stock")
        ? "ready_stock"
        : "customised";
    const startDate = (body.startDate || proj.deposit_date || new Date().toISOString().slice(0, 10)).trim();

    let defaultOpts: ProductSlaOptions = {};
    let customStages: ProductStageDef[] = BOOKMARK_CUSTOM_STAGES;
    let readyStages: ProductStageDef[] = BOOKMARK_READY_STOCK_STAGES;
    try {
      if (prodRow?.options_json) defaultOpts = JSON.parse(prodRow.options_json);
    } catch {
      defaultOpts = {};
    }
    try {
      const parsed = prodRow?.custom_stages_json ? JSON.parse(prodRow.custom_stages_json) : [];
      if (Array.isArray(parsed) && parsed.length > 0) customStages = parsed;
    } catch {
      customStages = BOOKMARK_CUSTOM_STAGES;
    }
    try {
      const parsed = prodRow?.ready_stages_json ? JSON.parse(prodRow.ready_stages_json) : [];
      if (Array.isArray(parsed) && parsed.length > 0) readyStages = parsed;
    } catch {
      readyStages = BOOKMARK_READY_STOCK_STAGES;
    }

    const mergedOpts: ProductSlaOptions = { ...defaultOpts, ...(body.options || {}) };
    const ppRow = db
      .prepare(
        `INSERT INTO pm_project_products (project_id, product_id, product_name, flow_type, start_date, options_json)
         VALUES (?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .get(
        projectId,
        prodRow?.id ?? null,
        productName,
        flowType,
        startDate,
        JSON.stringify(mergedOpts),
      ) as { id: number };

    const { stages, totalDays, estimatedFinishDate } = calculateProductSchedule({
      flowType,
      depositDate: startDate,
      customStages,
      readyStages,
      options: mergedOpts,
    });

    const insStage = db.prepare(
      `INSERT INTO pm_stages (project_id, project_product_id, step_order, title, description, sla_days, phase, start_date, end_date, vendor_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    );
    const insTask = db.prepare(
      `INSERT INTO pm_tasks (project_id, stage_id, title, description, assigned_phone, deadline, progress, status, checklist)
       VALUES (?, ?, ?, ?, NULL, ?, 0, 'pending', ?)`,
    );

    const createdStages: Array<{ id: number; title: string; slaDays: number; startDate: string; endDate: string; vendorName: string }> = [];
    for (const st of stages) {
      const sRow = insStage.get(
        projectId,
        ppRow.id,
        st.stepOrder,
        st.title,
        `SLA: ${st.slaDays} ngày (${st.startDate} → ${st.endDate})`,
        st.slaDays,
        st.phase,
        st.startDate,
        st.endDate,
        st.vendorName || "",
      ) as { id: number };
      const checklistJson = JSON.stringify(
        (st.defaultChecklist || []).map((txt, idx) => ({
          id: `ck_${sRow.id}_${idx + 1}`,
          text: txt,
          done: false,
        })),
      );
      insTask.run(
        projectId,
        sRow.id,
        st.defaultTaskTitle || st.title,
        `[${productName}] Mốc SLA: ${st.startDate} → ${st.endDate} (${st.slaDays} ngày)`,
        st.endDate,
        checklistJson,
      );
      createdStages.push({
        id: sRow.id,
        title: st.title,
        slaDays: st.slaDays,
        startDate: st.startDate,
        endDate: st.endDate,
        vendorName: st.vendorName || "",
      });
    }

    return c.json({
      ok: true,
      id: ppRow.id,
      totalDays,
      estimatedFinishDate,
      stages: createdStages,
    });
  })

  .post("/api/projects/:id/products/:ppId/recalculate-sla", async (c) => {
    const projectId = Number(c.req.param("id"));
    const ppId = Number(c.req.param("ppId"));
    const pp = db
      .prepare("SELECT * FROM pm_project_products WHERE id = ? AND project_id = ?")
      .get(ppId, projectId) as
      | {
          id: number;
          project_id: number;
          product_id?: number | null;
          product_name: string;
          flow_type?: string;
          start_date?: string;
          options_json?: string;
        }
      | undefined;
    if (!pp) return c.json({ ok: false, error: "Không tìm thấy sản phẩm trong dự án" }, 404);

    const body = await c.req.json<{
      startDate?: string;
      flowType?: KmGiftFlowType;
      options?: ProductSlaOptions;
      rebuildStages?: boolean;
      stageSlaUpdates?: Array<{ id: number; slaDays: number; title?: string; vendorName?: string }>;
    }>();

    let prevOpts: ProductSlaOptions = {};
    try {
      prevOpts = JSON.parse(pp.options_json || "{}");
    } catch {
      prevOpts = {};
    }
    const nextStart = (body.startDate ?? pp.start_date ?? new Date().toISOString().slice(0, 10)).trim();
    const nextFlow: KmGiftFlowType =
      body.flowType !== undefined
        ? body.flowType === "ready_stock"
          ? "ready_stock"
          : "customised"
        : pp.flow_type === "ready_stock"
          ? "ready_stock"
          : "customised";
    const nextOpts: ProductSlaOptions = body.options !== undefined ? { ...prevOpts, ...body.options } : prevOpts;

    db.prepare(
      "UPDATE pm_project_products SET start_date = ?, flow_type = ?, options_json = ? WHERE id = ? AND project_id = ?",
    ).run(nextStart, nextFlow, JSON.stringify(nextOpts), ppId, projectId);

    if (body.rebuildStages) {
      let prodRow:
        | { custom_stages_json?: string; ready_stages_json?: string }
        | undefined;
      if (pp.product_id) {
        prodRow = db
          .prepare("SELECT custom_stages_json, ready_stages_json FROM pm_products WHERE id = ?")
          .get(pp.product_id) as typeof prodRow;
      }
      let customStages: ProductStageDef[] = BOOKMARK_CUSTOM_STAGES;
      let readyStages: ProductStageDef[] = BOOKMARK_READY_STOCK_STAGES;
      try {
        const parsed = prodRow?.custom_stages_json ? JSON.parse(prodRow.custom_stages_json) : [];
        if (Array.isArray(parsed) && parsed.length > 0) customStages = parsed;
      } catch {
        customStages = BOOKMARK_CUSTOM_STAGES;
      }
      try {
        const parsed = prodRow?.ready_stages_json ? JSON.parse(prodRow.ready_stages_json) : [];
        if (Array.isArray(parsed) && parsed.length > 0) readyStages = parsed;
      } catch {
        readyStages = BOOKMARK_READY_STOCK_STAGES;
      }

      const oldStages = db
        .prepare("SELECT id FROM pm_stages WHERE project_id = ? AND project_product_id = ?")
        .all(projectId, ppId) as Array<{ id: number }>;
      for (const os of oldStages) {
        db.prepare("DELETE FROM pm_tasks WHERE stage_id = ? AND project_id = ?").run(os.id, projectId);
      }
      db.prepare("DELETE FROM pm_stages WHERE project_id = ? AND project_product_id = ?").run(projectId, ppId);

      const { stages, totalDays, estimatedFinishDate } = calculateProductSchedule({
        flowType: nextFlow,
        depositDate: nextStart,
        customStages,
        readyStages,
        options: nextOpts,
      });

      const insStage = db.prepare(
        `INSERT INTO pm_stages (project_id, project_product_id, step_order, title, description, sla_days, phase, start_date, end_date, vendor_name)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      );
      const insTask = db.prepare(
        `INSERT INTO pm_tasks (project_id, stage_id, title, description, assigned_phone, deadline, progress, status, checklist)
         VALUES (?, ?, ?, ?, NULL, ?, 0, 'pending', ?)`,
      );

      const rebuilt: Array<{ id: number; title: string; slaDays: number; startDate: string; endDate: string; vendorName: string }> = [];
      for (const st of stages) {
        const sRow = insStage.get(
          projectId,
          ppId,
          st.stepOrder,
          st.title,
          `SLA: ${st.slaDays} ngày (${st.startDate} → ${st.endDate})`,
          st.slaDays,
          st.phase,
          st.startDate,
          st.endDate,
          st.vendorName || "",
        ) as { id: number };
        const checklistJson = JSON.stringify(
          (st.defaultChecklist || []).map((txt, idx) => ({
            id: `ck_${sRow.id}_${idx + 1}`,
            text: txt,
            done: false,
          })),
        );
        insTask.run(
          projectId,
          sRow.id,
          st.defaultTaskTitle || st.title,
          `[${pp.product_name}] Mốc SLA: ${st.startDate} → ${st.endDate} (${st.slaDays} ngày)`,
          st.endDate,
          checklistJson,
        );
        rebuilt.push({
          id: sRow.id,
          title: st.title,
          slaDays: st.slaDays,
          startDate: st.startDate,
          endDate: st.endDate,
          vendorName: st.vendorName || "",
        });
      }

      return c.json({ ok: true, startDate: nextStart, totalDays, estimatedFinishDate, stages: rebuilt });
    }

    if (Array.isArray(body.stageSlaUpdates)) {
      const updSla = db.prepare(
        "UPDATE pm_stages SET sla_days = ?, title = COALESCE(?, title), vendor_name = COALESCE(?, vendor_name) WHERE id = ? AND project_id = ? AND project_product_id = ?",
      );
      for (const u of body.stageSlaUpdates) {
        updSla.run(
          Math.max(0, Number(u.slaDays) || 0),
          u.title && u.title.trim() ? u.title.trim() : null,
          u.vendorName !== undefined ? u.vendorName.trim() : null,
          u.id,
          projectId,
          ppId,
        );
      }
    }

    const stages = db
      .prepare("SELECT * FROM pm_stages WHERE project_id = ? AND project_product_id = ? ORDER BY step_order ASC, id ASC")
      .all(projectId, ppId) as Array<{ id: number; title: string; sla_days?: number }>;

    const updates: Array<{ id: number; title: string; startDate: string; endDate: string; slaDays: number }> = [];
    let cursor = nextStart;
    let totalDays = 0;
    for (const st of stages) {
      const sla = Math.max(0, Number(st.sla_days) || 0);
      const startDate = cursor;
      const endDate = addDaysIso(startDate, sla);
      updates.push({ id: st.id, title: st.title, startDate, endDate, slaDays: sla });
      cursor = endDate;
      totalDays += sla;
    }

    const updStage = db.prepare("UPDATE pm_stages SET start_date = ?, end_date = ?, description = ? WHERE id = ?");
    const updTask = db.prepare("UPDATE pm_tasks SET deadline = ? WHERE stage_id = ? AND project_id = ?");
    for (const u of updates) {
      updStage.run(u.startDate, u.endDate, `SLA: ${u.slaDays} ngày (${u.startDate} → ${u.endDate})`, u.id);
      updTask.run(u.endDate, u.id, projectId);
    }

    return c.json({ ok: true, startDate: nextStart, totalDays, estimatedFinishDate: cursor, stages: updates });
  })

  .delete("/api/projects/:id/products/:ppId", (c) => {
    const projectId = Number(c.req.param("id"));
    const ppId = Number(c.req.param("ppId"));
    const oldStages = db
      .prepare("SELECT id FROM pm_stages WHERE project_id = ? AND project_product_id = ?")
      .all(projectId, ppId) as Array<{ id: number }>;
    for (const os of oldStages) {
      db.prepare("DELETE FROM pm_tasks WHERE stage_id = ? AND project_id = ?").run(os.id, projectId);
    }
    db.prepare("DELETE FROM pm_stages WHERE project_id = ? AND project_product_id = ?").run(projectId, ppId);
    db.prepare("DELETE FROM pm_project_products WHERE id = ? AND project_id = ?").run(ppId, projectId);
    return c.json({ ok: true });
  })

  // API Gửi tin nhắn Zalo tùy chọn (Test Bot Trợ Lý Jay)
  .post("/api/zalo/send-test", async (c) => {
    const { targetThread, message } = await c.req.json<{ targetThread: string; message: string }>();
    if (!targetThread || !message?.trim()) {
      return c.json({ ok: false, error: "Thiếu thread người nhận hoặc nội dung tin nhắn" }, 400);
    }

    const token = layBotTokenGiaiMa("bot-tro-ly-jay");
    if (!token) return c.json({ ok: false, error: "Chưa cấu hình token Bot Trợ Lý Jay" }, 500);

    const client = taoZaloBotClient({ token });
    await client.sendMessage(targetThread.trim(), message.trim());
    return c.json({ ok: true, message: `Đã gửi tin nhắn Zalo thành công đến ${targetThread}!` });
  })

  // API Tạo dự án mới (Admin only)
  .post("/api/projects", async (c) => {
    const { name, description, budget } = await c.req.json<{
      name: string;
      description?: string;
      budget?: number;
    }>();

    if (!name?.trim()) return c.json({ ok: false, error: "Thiếu tên dự án" }, 400);

    const proj = db.prepare("INSERT INTO pm_projects (name, description, budget, status) VALUES (?, ?, ?, ?) RETURNING id")
      .get(name.trim(), description || "", Number(budget) || 0, "active") as { id: number };

    return c.json({ ok: true, id: proj.id });
  })

  // API Tạo dự án Khởi Minh Gift / KM Brand / Homeplanner theo quy trình chuẩn + Tự tính SLA từ Ngày Tạm Ứng
  .post("/api/projects/km-gift-template", async (c) => {
    const body = await c.req.json<{
      name: string;
      businessUnit?: string;
      flowType?: KmGiftFlowType;
      depositDate?: string;
      budget?: number;
      customerId?: number | null;
      customerName?: string;
      useTemplate?: boolean;
    }>();

    if (!body.name?.trim()) return c.json({ ok: false, error: "Vui lòng nhập tên dự án" }, 400);
    const flowType: KmGiftFlowType = body.flowType === "ready_stock" ? "ready_stock" : "customised";
    const businessUnit = normalizeBusinessUnit(body.businessUnit);
    const depositDate = body.depositDate?.trim() || new Date().toISOString().slice(0, 10);

    let resolvedCustomerId: number | null = body.customerId ? Number(body.customerId) : null;
    if (!resolvedCustomerId) {
      const candidateName = (body.customerName || "").trim() || body.name.split(" - ")[0]!.trim() || body.name.trim();
      resolvedCustomerId = findOrCreateCustomerId({ name: candidateName });
    }

    const proj = db
      .prepare(
        `INSERT INTO pm_projects (name, description, budget, status, business_unit, flow_type, deposit_date, customer_id)
         VALUES (?, ?, ?, 'active', ?, ?, ?, ?) RETURNING id`,
      )
      .get(
        body.name.trim(),
        `Quy trình ${businessUnit} (${flowType === "ready_stock" ? "Hàng có sẵn" : "Customised / Không có sẵn"})`,
        Number(body.budget) || 0,
        businessUnit,
        flowType,
        depositDate,
        resolvedCustomerId,
      ) as { id: number };

    if (resolvedCustomerId) {
      const cust = db
        .prepare("SELECT name, tax_code, contact_name, contact_phone FROM pm_customers WHERE id = ?")
        .get(resolvedCustomerId) as
        | { name: string; tax_code?: string; contact_name?: string; contact_phone?: string }
        | undefined;
      if (cust) {
        const rep = [cust.contact_name || "", cust.contact_phone || ""].filter(Boolean).join(" - ");
        db.prepare(
          `INSERT OR IGNORE INTO pm_quotations (
             project_id, customer_name, customer_tax_code, contact_name, contact_phone, customer_rep,
             quote_date, title, client_tier, default_markup, vat_percent
           )
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Tùy chỉnh', 0, 8)`,
        ).run(
          proj.id,
          cust.name,
          cust.tax_code || "",
          cust.contact_name || "",
          cust.contact_phone || "",
          rep,
          depositDate,
          `BÁO GIÁ ${body.name.trim().toUpperCase()}`,
        );
      }
    }

    if (body.useTemplate === true) {
      const schedule = calculateKmGiftSchedule({ flowType, depositDate });
      const stageStmt = db.prepare(
        `INSERT INTO pm_stages (project_id, step_order, title, description, sla_days, phase, start_date, end_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      );
      const taskStmt = db.prepare(
        `INSERT INTO pm_tasks (project_id, stage_id, title, description, deadline, progress, status, checklist)
         VALUES (?, ?, ?, ?, ?, 0, 'pending', ?)`,
      );

      for (const st of schedule) {
        const stageRow = stageStmt.get(
          proj.id,
          st.stepOrder,
          st.title,
          `SLA chuẩn: ${st.slaDays} ngày`,
          st.slaDays,
          st.phase,
          st.startDate,
          st.endDate,
        ) as { id: number };
        const checklistJson = JSON.stringify(
          st.defaultChecklist.map((txt, idx) => ({
            id: `${proj.id}_${st.stepOrder}_${idx + 1}`,
            text: txt,
            done: false,
          })),
        );
        taskStmt.run(
          proj.id,
          stageRow.id,
          st.defaultTaskTitle,
          `Mốc SLA: ${st.startDate} → ${st.endDate} (${st.slaDays} ngày)`,
          st.endDate,
          checklistJson,
        );
      }
    }

    return c.json({ ok: true, id: proj.id });
  })

  // API Tính lại toàn bộ deadline giai đoạn & công việc khi đổi Ngày Tạm Ứng hoặc SLA từng bước
  .post("/api/projects/:id/recalculate-sla", async (c) => {
    const projectId = Number(c.req.param("id"));
    const body = await c.req.json<{
      depositDate?: string;
      flowType?: KmGiftFlowType;
      stageSlaUpdates?: Array<{ id: number; slaDays: number }>;
    }>();

    const proj = db.prepare("SELECT * FROM pm_projects WHERE id = ?").get(projectId) as
      | { id: number; deposit_date?: string; flow_type?: string }
      | undefined;
    if (!proj) return c.json({ ok: false, error: "Không tìm thấy dự án" }, 404);

    const nextDeposit = body.depositDate ?? proj.deposit_date ?? new Date().toISOString().slice(0, 10);
    const nextFlow: KmGiftFlowType =
      body.flowType === "ready_stock" || (body.flowType === undefined && proj.flow_type === "ready_stock")
        ? "ready_stock"
        : "customised";

    db.prepare("UPDATE pm_projects SET deposit_date = ?, flow_type = ? WHERE id = ?").run(
      nextDeposit,
      nextFlow,
      projectId,
    );

    if (Array.isArray(body.stageSlaUpdates)) {
      const updSla = db.prepare("UPDATE pm_stages SET sla_days = ? WHERE id = ? AND project_id = ?");
      for (const u of body.stageSlaUpdates) {
        updSla.run(Math.max(0, Number(u.slaDays) || 0), u.id, projectId);
      }
    }

    const stages = db
      .prepare("SELECT * FROM pm_stages WHERE project_id = ? ORDER BY step_order ASC, id ASC")
      .all(projectId) as Array<{
      id: number;
      step_order: number;
      title: string;
      sla_days?: number;
      phase?: string;
      project_product_id?: number | null;
    }>;

    // Tính SLA xuôi về sau từ ngày bắt đầu / ký HĐ / tạm ứng.
    // Mỗi sản phẩm là một dây chuyền riêng, cùng bắt đầu từ ngày đó và chạy song song; chỉ các bước trong cùng một sản phẩm nối đuôi nhau.
    const updates: Array<{ id: number; startDate: string; endDate: string; slaDays: number }> = [];
    const cursors = new Map<number, string>();
    for (const st of stages) {
      const lane = Number(st.project_product_id) || 0;
      const sla = Number(st.sla_days) || 0;
      const startDate = cursors.get(lane) ?? nextDeposit;
      const endDate = addDaysIso(startDate, sla);
      updates.push({ id: st.id, startDate, endDate, slaDays: sla });
      cursors.set(lane, endDate);
    }

    const updStageStmt = db.prepare(
      "UPDATE pm_stages SET start_date = ?, end_date = ?, description = ? WHERE id = ?",
    );
    const updTaskStmt = db.prepare(
      "UPDATE pm_tasks SET deadline = ? WHERE stage_id = ? AND project_id = ?",
    );

    for (const u of updates) {
      updStageStmt.run(u.startDate, u.endDate, `SLA: ${u.slaDays} ngày (${u.startDate} → ${u.endDate})`, u.id);
      updTaskStmt.run(u.endDate, u.id, projectId);
    }

    return c.json({ ok: true, depositDate: nextDeposit, stages: updates });
  })

  // Xem / tải file & ảnh đính kèm từ Zalo theo ID asset
  .get("/api/assets/:assetId/view", (c) => {
    const assetId = Number(c.req.param("assetId"));
    if (!Number.isInteger(assetId) || assetId <= 0) return c.text("Invalid asset", 400);
    const row = db
      .prepare("SELECT local_path, original_url, mime_type, title FROM pm_collected_assets WHERE id = ?")
      .get(assetId) as
      | { local_path?: string; original_url?: string; mime_type?: string; title?: string }
      | undefined;
    if (!row) return c.text("Not found", 404);
    if (row.local_path && fs.existsSync(row.local_path)) {
      const buf = fs.readFileSync(row.local_path);
      return c.body(buf, 200, {
        "Content-Type": row.mime_type || "application/octet-stream",
      });
    }
    if (row.original_url) {
      return c.redirect(row.original_url);
    }
    return c.text("File unavailable", 404);
  })

  // --- API CHI PHÍ HẠNG MỤC & TẠO BÁO GIÁ TỰ ĐỘNG (COST x HỆ SỐ) ---
  .patch("/api/projects/:id", async (c) => {
    const projectId = Number(c.req.param("id"));
    const body = await c.req.json<{
      contract_code?: string;
      name?: string;
      budget?: number;
      business_unit?: string;
      customer_id?: number | null;
      order_stage?: string;
    }>();
    if (body.order_stage !== undefined) {
      if (!["Báo giá", "Đang chỉnh sửa", "Đã ký hợp đồng", "Nghiệm thu", "Đã thanh lý"].includes(body.order_stage)) {
        return c.json({ ok: false, error: "Tình trạng đơn không hợp lệ" }, 400);
      }
      db.prepare("UPDATE pm_projects SET order_stage = ? WHERE id = ?").run(body.order_stage, projectId);
    }
    if (body.contract_code !== undefined) {
      db.prepare("UPDATE pm_projects SET contract_code = ? WHERE id = ?").run(body.contract_code.trim(), projectId);
    }
    if (body.name !== undefined && body.name.trim()) {
      db.prepare("UPDATE pm_projects SET name = ? WHERE id = ?").run(body.name.trim(), projectId);
    }
    if (body.budget !== undefined) {
      db.prepare("UPDATE pm_projects SET budget = ? WHERE id = ?").run(Number(body.budget) || 0, projectId);
    }
    if (body.business_unit !== undefined) {
      const existingProj = db
        .prepare("SELECT business_unit FROM pm_projects WHERE id = ?")
        .get(projectId) as { business_unit?: string } | undefined;
      const currentBu = normalizeBusinessUnit(existingProj?.business_unit);
      const nextBu = normalizeBusinessUnit(body.business_unit);
      if (nextBu !== currentBu) {
        return c.json(
          { ok: false, error: "Không hỗ trợ đổi mảng kinh doanh của dự án đã tạo" },
          400,
        );
      }
    }
    if (body.customer_id !== undefined) {
      const cid = body.customer_id ? Number(body.customer_id) : null;
      db.prepare("UPDATE pm_projects SET customer_id = ? WHERE id = ?").run(cid, projectId);
      if (cid) {
        const cust = db
          .prepare("SELECT name, tax_code, contact_name, contact_phone FROM pm_customers WHERE id = ?")
          .get(cid) as
          | { name: string; tax_code?: string; contact_name?: string; contact_phone?: string }
          | undefined;
        if (cust) {
          const rep = [cust.contact_name || "", cust.contact_phone || ""].filter(Boolean).join(" - ");
          db.prepare(
            `UPDATE pm_quotations
             SET customer_name = ?, customer_tax_code = ?, contact_name = ?, contact_phone = ?, customer_rep = ?
             WHERE project_id = ?`,
          ).run(cust.name, cust.tax_code || "", cust.contact_name || "", cust.contact_phone || "", rep, projectId);
        }
      }
    }
    return c.json({ ok: true });
  })

  .delete("/api/projects/:id", (c) => {
    const projectId = Number(c.req.param("id"));
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return c.json({ ok: false, error: "ID dự án không hợp lệ" }, 400);
    }
    const exists = db.prepare("SELECT id FROM pm_projects WHERE id = ?").get(projectId);
    if (!exists) {
      return c.json({ ok: false, error: "Không tìm thấy dự án" }, 404);
    }
    db.prepare("DELETE FROM pm_expenses WHERE project_id = ?").run(projectId);
    db.prepare("DELETE FROM pm_project_costs WHERE project_id = ?").run(projectId);
    db.prepare("DELETE FROM pm_project_revenues WHERE project_id = ?").run(projectId);
    db.prepare("DELETE FROM pm_quotations WHERE project_id = ?").run(projectId);
    db.prepare("DELETE FROM pm_product_revisions WHERE scope_key = ?").run(`p:${projectId}`);
    db.prepare("DELETE FROM pm_appendices WHERE contract_key = ?").run(`p:${projectId}`);
    db.prepare("DELETE FROM pm_liquidations WHERE contract_key = ?").run(`p:${projectId}`);
    db.prepare("DELETE FROM pm_customer_payments WHERE project_id = ?").run(projectId);
    db.prepare("DELETE FROM pm_tasks WHERE project_id = ?").run(projectId);
    db.prepare("DELETE FROM pm_stages WHERE project_id = ?").run(projectId);
    db.prepare("DELETE FROM pm_project_products WHERE project_id = ?").run(projectId);
    db.prepare("DELETE FROM pm_projects WHERE id = ?").run(projectId);
    return c.json({ ok: true });
  })

  .get("/api/projects/:id/costs", (c) => {
    const projectId = Number(c.req.param("id"));
    const proj = db.prepare("SELECT id, name, contract_code, customer_id FROM pm_projects WHERE id = ?").get(projectId) as
      | { id: number; name: string; contract_code?: string; customer_id?: number | null }
      | undefined;
    const linkedCust = proj?.customer_id
      ? (db
          .prepare("SELECT name, tax_code, contact_name, contact_phone FROM pm_customers WHERE id = ?")
          .get(proj.customer_id) as
          | { name: string; tax_code?: string; contact_name?: string; contact_phone?: string }
          | undefined)
      : undefined;
    const costs = db
      .prepare(
        `SELECT pc.id, pc.project_id, pc.stage_id, pc.product_id, s.title as stage_title, pc.category, pc.item_name,
                pc.vendor_name, pc.cost_amount, pc.quantity, pc.unit, pc.duration_days, pc.markup_factor,
                pc.description_specs, pc.payment_status, COALESCE(pc.paid_percent, 0) AS paid_percent, pc.paid_amount, pc.contract_ref, pc.attachment_name,
                CASE WHEN pc.attachment_data IS NOT NULL AND pc.attachment_data != '' THEN 1 ELSE 0 END as has_attachment,
                COALESCE(pc.show_in_quote, 1) as show_in_quote,
                COALESCE(pc.product_image, '') as product_image,
                COALESCE(pc.vat_rate, '') as vat_rate
         FROM pm_project_costs pc
         LEFT JOIN pm_stages s ON pc.stage_id = s.id
         WHERE pc.project_id = ?
         ORDER BY pc.id ASC`,
      )
      .all(projectId) as Array<{
        id: number;
        project_id: number;
        stage_id: number | null;
        product_id?: number | null;
        vat_rate?: string;
        stage_title?: string;
        category: string;
        item_name: string;
        vendor_name: string;
        cost_amount: number;
        quantity: number;
        unit: string;
        duration_days: number;
        markup_factor: number;
        description_specs: string;
        payment_status: string;
        contract_ref: string;
        attachment_name: string;
        has_attachment: number;
        show_in_quote: number;
        product_image: string;
      }>;

    const rawQ = db.prepare("SELECT * FROM pm_quotations WHERE project_id = ?").get(projectId) as
      | Record<string, any>
      | undefined;
    const quotation = {
      project_id: projectId,
      customer_name: String(rawQ?.customer_name || linkedCust?.name || ""),
      customer_tax_code: String(rawQ?.customer_tax_code || linkedCust?.tax_code || ""),
      contact_name: String(rawQ?.contact_name || linkedCust?.contact_name || ""),
      contact_phone: String(rawQ?.contact_phone || linkedCust?.contact_phone || ""),
      contact_position: String(rawQ?.contact_position || ""),
      customer_address: String(rawQ?.customer_address || ""),
      customer_bank_account: String(rawQ?.customer_bank_account || ""),
      customer_bank_name: String(rawQ?.customer_bank_name || ""),
      customer_invoice_email: String(rawQ?.customer_invoice_email || ""),
      contract_date: String(rawQ?.contract_date || ""),
      delivery_date: String(rawQ?.delivery_date || ""),
      customer_rep: String(
        rawQ?.customer_rep ||
          [linkedCust?.contact_name || "", linkedCust?.contact_phone || ""].filter(Boolean).join(" - "),
      ),
      quote_date: String(rawQ?.quote_date || new Date().toISOString().slice(0, 10)),
      title: String(rawQ?.title || "BÁO GIÁ SẢN PHẨM & DỊCH VỤ"),
      client_tier: String(rawQ?.client_tier || "Tùy chỉnh"),
      default_markup: parseNonNegativeMarkup(rawQ?.default_markup, 0),
      vat_percent: rawQ?.vat_percent !== undefined && rawQ?.vat_percent !== null ? Number(rawQ.vat_percent) : 8,
      notes: String(rawQ?.notes || ""),
      advance_percent: Number(rawQ?.advance_percent ?? 50),
      payment_terms: String(
        rawQ?.payment_terms ||
          `Tạm ứng ${Number(rawQ?.advance_percent ?? 50)}% giá trị đơn hàng ngay sau khi ký HĐ/xác nhận đặt hàng và thanh toán ${100 - Number(rawQ?.advance_percent ?? 50)}% còn lại sau khi nghiệm thu bàn giao.`,
      ),
      bank_info: String(
        rawQ?.bank_info ||
          "- Hình thức thanh toán: Chuyển khoản\n- Thông tin tài khoản thụ hưởng:\n- Tên chủ tài khoản: Công ty cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh\n- Số tài khoản: 6699666366666\n- Tại: Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm",
      ),
      bank_qr_url: String(rawQ?.bank_qr_url || ""),
      display_mode: String(rawQ?.display_mode || "selected"),
    };

    let totalCost = 0;
    let allQuoteExclVat = 0;
    let selectedQuoteExclVat = 0;
    let selectedCount = 0;
    const enriched = costs.map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unitCost = Number(item.cost_amount) || 0;
      const factor = parseNonNegativeMarkup(item.markup_factor, quotation.default_markup);
      const lineCost = unitCost * qty;
      const quoteUnitPrice = Math.round(unitCost * factor);
      const quoteLineTotal = quoteUnitPrice * qty;
      totalCost += lineCost;
      allQuoteExclVat += quoteLineTotal;
      if (Number(item.show_in_quote ?? 1) !== 0) {
        selectedQuoteExclVat += quoteLineTotal;
        selectedCount++;
      }
      return {
        ...item,
        line_cost: lineCost,
        quote_unit_price: quoteUnitPrice,
        quote_line_total: quoteLineTotal,
      };
    });

    const rawRevenues = db
      .prepare(
        `SELECT id, project_id, set_name, unit, quantity, unit_price_excl_vat, vat_percent,
                COALESCE(show_in_quote, 1) as show_in_quote, COALESCE(notes, '') as notes,
                COALESCE(discount_percent, 0) as discount_percent, COALESCE(product_image, '') as product_image
         FROM pm_project_revenues
         WHERE project_id = ?
         ORDER BY id ASC`,
      )
      .all(projectId) as Array<{
      id: number;
      project_id: number;
      set_name: string;
      unit: string;
      quantity: number;
      unit_price_excl_vat: number;
      vat_percent: number;
      show_in_quote: number;
      notes: string;
      discount_percent: number;
    }>;

    let revAllExclVat = 0;
    let revSelectedExclVat = 0;
    let revSelectedVat = 0;
    let revAllVat = 0;
    let revSelectedCount = 0;
    const enrichedRevenues = rawRevenues.map((r) => {
      const qty = Math.max(1, Number(r.quantity) || 1);
      const unitExcl = Math.max(0, Number(r.unit_price_excl_vat) || 0);
      const rVatPct = Math.max(0, Number(r.vat_percent) || 0);
      const discountPct = Math.max(0, Math.min(100, Number(r.discount_percent) || 0));
      // Đơn giá sau chiết khấu (làm tròn đồng) - cố định theo đúng mẫu Đơn đặt hàng KMCST
      const unitAfterDiscount = discountPct > 0 ? Math.round(unitExcl * (1 - discountPct / 100)) : unitExcl;
      const lineExcl = unitAfterDiscount * qty;
      const lineVat = Math.round((lineExcl * rVatPct) / 100);
      const lineIncl = lineExcl + lineVat;
      revAllExclVat += lineExcl;
      revAllVat += lineVat;
      if (Number(r.show_in_quote ?? 1) !== 0) {
        revSelectedExclVat += lineExcl;
        revSelectedVat += lineVat;
        revSelectedCount++;
      }
      return {
        ...r,
        discount_percent: discountPct,
        unit_after_discount: unitAfterDiscount,
        line_excl_vat: lineExcl,
        line_vat: lineVat,
        line_incl_vat: lineIncl,
      };
    });

    const hasIndependentRevenues = enrichedRevenues.length > 0;
    const vatPct = Number(quotation.vat_percent) || 0;
    const totalQuoteExclVat = hasIndependentRevenues
      ? quotation.display_mode === "selected"
        ? revSelectedExclVat
        : revAllExclVat
      : quotation.display_mode === "selected"
        ? selectedQuoteExclVat
        : allQuoteExclVat;
    const vatAmount = hasIndependentRevenues
      ? quotation.display_mode === "selected"
        ? revSelectedVat
        : revAllVat
      : Math.round((totalQuoteExclVat * vatPct) / 100);
    const totalQuoteInclVat = totalQuoteExclVat + vatAmount;
    // Lợi nhuận ròng = Doanh thu (chưa VAT) - Tổng chi phí (2 bảng hoàn toàn độc lập)
    const estimatedProfit = totalQuoteExclVat - totalCost;
    const profitMarginPct = totalQuoteExclVat > 0 ? Math.round((estimatedProfit / totalQuoteExclVat) * 100) : 0;

    const knownCustomers = db
      .prepare("SELECT id, name, tax_code, contact_name, contact_phone, logo_url FROM pm_customers ORDER BY name ASC")
      .all() as Array<{ id: number; name: string; tax_code?: string; contact_name?: string; contact_phone?: string; logo_url?: string }>;
    let customerLogoUrl = "";
    if (proj && (proj as { customer_id?: number }).customer_id) {
      const mc = knownCustomers.find((cu) => cu.id === Number((proj as { customer_id?: number }).customer_id));
      if (mc?.logo_url) customerLogoUrl = mc.logo_url;
    }
    if (!customerLogoUrl && quotation.customer_name) {
      const qn = String(quotation.customer_name).trim().toLowerCase();
      const mc = knownCustomers.find((cu) => String(cu.name || "").trim().toLowerCase() === qn);
      if (mc?.logo_url) customerLogoUrl = mc.logo_url;
    }
    const vendorRows = db
      .prepare("SELECT DISTINCT trim(vendor_name) as v FROM pm_project_costs WHERE trim(vendor_name) != '' ORDER BY v ASC")
      .all() as Array<{ v: string }>;
    const memberNames = db
      .prepare("SELECT DISTINCT trim(name) as v FROM pm_members WHERE trim(name) != '' ORDER BY v ASC")
      .all() as Array<{ v: string }>;
    const profileNames = db.prepare("SELECT name as v FROM pm_vendors ORDER BY name ASC").all() as Array<{ v: string }>;
    const knownVendors = Array.from(
      new Set([...profileNames.map((r) => r.v), ...vendorRows.map((r) => r.v), ...memberNames.map((r) => r.v)]),
    );

    return c.json({
      ok: true,
      contract_code: proj?.contract_code || "",
      customer_logo_url: customerLogoUrl,
      revenueSource: hasIndependentRevenues ? "revenues" : "costs",
      revenues: enrichedRevenues,
      costs: enriched,
      quotation,
      knownCustomers,
      knownVendors,
      summary: {
        totalCost,
        totalRevenue: totalQuoteExclVat,
        totalQuoteExclVat,
        allQuoteExclVat: hasIndependentRevenues ? revAllExclVat : allQuoteExclVat,
        selectedQuoteExclVat: hasIndependentRevenues ? revSelectedExclVat : selectedQuoteExclVat,
        selectedCount: hasIndependentRevenues ? revSelectedCount : selectedCount,
        totalCount: hasIndependentRevenues ? enrichedRevenues.length : enriched.length,
        vatAmount,
        totalQuoteInclVat,
        estimatedProfit,
        profitMarginPct,
      },
    });
  })

  // API Quản lý Bảng Doanh thu độc lập theo SET (KM-01)
  .post("/api/projects/:id/revenues", async (c) => {
    const projectId = Number(c.req.param("id"));
    const body = await c.req.json<{
      id?: number;
      set_name?: string;
      unit?: string;
      quantity?: number;
      unit_price_excl_vat?: number;
      vat_percent?: number;
      show_in_quote?: number;
      notes?: string;
      discount_percent?: number;
      product_image?: string;
    }>();
    if (!body.set_name?.trim()) return c.json({ ok: false, error: "Vui lòng nhập tên SET / Hạng mục doanh thu" }, 400);

    const qty = Math.max(1, Number(body.quantity) || 1);
    const unitPrice = Math.max(0, Number(body.unit_price_excl_vat) || 0);
    const vatPct = Math.max(0, Math.min(30, body.vat_percent !== undefined ? Number(body.vat_percent) || 0 : 8));
    const showQuote = body.show_in_quote !== undefined ? (Number(body.show_in_quote) ? 1 : 0) : 1;

    if (body.id) {
      // Không gửi discount_percent thì giữ nguyên chiết khấu đã lưu (tránh client cũ ghi đè về 0)
      const prevDiscount = db
        .prepare("SELECT COALESCE(discount_percent, 0) as d FROM pm_project_revenues WHERE id = ? AND project_id = ?")
        .get(body.id, projectId) as { d: number } | undefined;
      const discountPct =
        body.discount_percent !== undefined
          ? Math.max(0, Math.min(100, Number(body.discount_percent) || 0))
          : Number(prevDiscount?.d) || 0;
      db.prepare(
        `UPDATE pm_project_revenues
         SET set_name = ?, unit = ?, quantity = ?, unit_price_excl_vat = ?, vat_percent = ?, show_in_quote = ?, notes = ?, discount_percent = ?,
             product_image = COALESCE(?, product_image)
         WHERE id = ? AND project_id = ?`,
      ).run(
        body.set_name.trim(),
        (body.unit || "bộ").trim(),
        qty,
        unitPrice,
        vatPct,
        showQuote,
        (body.notes || "").trim(),
        discountPct,
        typeof body.product_image === "string" ? body.product_image : null,
        body.id,
        projectId,
      );
      return c.json({ ok: true, id: body.id });
    }

    const newDiscountPct = Math.max(0, Math.min(100, Number(body.discount_percent) || 0));
    const row = db
      .prepare(
        `INSERT INTO pm_project_revenues (project_id, set_name, unit, quantity, unit_price_excl_vat, vat_percent, show_in_quote, notes, discount_percent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .get(
        projectId,
        body.set_name.trim(),
        (body.unit || "bộ").trim(),
        qty,
        unitPrice,
        vatPct,
        showQuote,
        (body.notes || "").trim(),
        newDiscountPct,
      ) as { id: number };
    return c.json({ ok: true, id: row.id });
  })

  .delete("/api/projects/revenues/:revId", (c) => {
    const revId = Number(c.req.param("revId"));
    db.prepare("DELETE FROM pm_project_revenues WHERE id = ?").run(revId);
    return c.json({ ok: true });
  })

  .get("/api/projects/costs/:costId/attachment", (c) => {
    const costId = Number(c.req.param("costId"));
    const row = db
      .prepare("SELECT attachment_name, attachment_data FROM pm_project_costs WHERE id = ?")
      .get(costId) as { attachment_name?: string; attachment_data?: string } | undefined;
    if (!row?.attachment_data) {
      return c.text("Không tìm thấy chứng từ đính kèm", 404);
    }
    const fileName = row.attachment_name || `chung-tu-${costId}`;
    const m = row.attachment_data.match(/^data:([^;]+);base64,(.+)$/);
    if (m) {
      const buf = Buffer.from(m[2]!, "base64");
      return new Response(buf, {
        headers: {
          "Content-Type": m[1] || "application/octet-stream",
          "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        },
      });
    }
    return c.text("Định dạng file đính kèm không hợp lệ", 400);
  })

  .post("/api/projects/:id/costs", async (c) => {
    const projectId = Number(c.req.param("id"));
    const body = await c.req.json<{
      id?: number;
      stage_id?: number | null;
      product_id?: number | null;
      category?: string;
      item_name: string;
      vendor_name?: string;
      cost_amount?: number;
      quantity?: number;
      unit?: string;
      duration_days?: number;
      markup_factor?: number;
      description_specs?: string;
      payment_status?: string;
      paid_percent?: number;
      paid_amount?: number | null;
      contract_ref?: string;
      attachment_name?: string;
      attachment_data?: string;
      show_in_quote?: number;
      product_image?: string;
      vat_rate?: string;
    }>();

    if (!body.item_name?.trim()) return c.json({ ok: false, error: "Thiếu tên hạng mục" }, 400);
    const lineTotal = (Number(body.cost_amount) || 0) * Math.max(1, Number(body.quantity) || 1);
    const pay =
      body.paid_amount !== undefined && body.paid_amount !== null
        ? paymentFromAmount(body.paid_amount, lineTotal)
        : { ...paymentFromPercent(body.paid_percent, body.payment_status), amount: null as number | null };

    const normalizeVatRate = (v: unknown): string => {
      const s = String(v ?? "").trim().toLowerCase();
      if (s === "none" || s === "0") return "none";
      const n = Number(s.replace(",", "."));
      // Cho nhập % VAT bất kỳ (0–100, tối đa 2 số lẻ)
      return s !== "" && Number.isFinite(n) && n > 0 && n <= 100 ? String(Math.round(n * 100) / 100) : "";
    };

    if (body.id) {
      const existing = db
        .prepare("SELECT product_id, attachment_name, attachment_data, show_in_quote, product_image, vat_rate FROM pm_project_costs WHERE id = ? AND project_id = ?")
        .get(body.id, projectId) as
        | { product_id?: number | null; attachment_name?: string; attachment_data?: string; show_in_quote?: number; product_image?: string; vat_rate?: string }
        | undefined;
      const attName = body.attachment_name !== undefined ? body.attachment_name : existing?.attachment_name || "";
      const attData = body.attachment_data !== undefined ? body.attachment_data : existing?.attachment_data || "";
      const prodImg = body.product_image !== undefined ? body.product_image : existing?.product_image || "";
      const prodId = body.product_id !== undefined ? (body.product_id ? Number(body.product_id) : null) : existing?.product_id ?? null;
      const vatRate = body.vat_rate !== undefined ? normalizeVatRate(body.vat_rate) : normalizeVatRate(existing?.vat_rate);
      const showQuote =
        body.show_in_quote !== undefined ? (Number(body.show_in_quote) ? 1 : 0) : existing?.show_in_quote ?? 1;

      db.prepare(
        `UPDATE pm_project_costs
         SET stage_id = ?, product_id = ?, category = ?, item_name = ?, vendor_name = ?, cost_amount = ?, quantity = ?, unit = ?,
             duration_days = ?, markup_factor = ?, description_specs = ?, payment_status = ?, paid_percent = ?, paid_amount = ?, contract_ref = ?,
             attachment_name = ?, attachment_data = ?, show_in_quote = ?, product_image = ?, vat_rate = ?
         WHERE id = ? AND project_id = ?`,
      ).run(
        body.stage_id ?? null,
        prodId,
        body.category || "Sản xuất",
        body.item_name.trim(),
        body.vendor_name || "",
        Number(body.cost_amount) || 0,
        Math.max(1, Number(body.quantity) || 1),
        body.unit || "bộ",
        Number(body.duration_days) || 0,
        parseNonNegativeMarkup(body.markup_factor, 0),
        body.description_specs || "",
        pay.status,
        pay.percent,
        pay.amount,
        body.contract_ref || "",
        attName,
        attData,
        showQuote,
        prodImg,
        vatRate,
        body.id,
        projectId,
      );
      ensureDraftOrder(Number(body.id));
      return c.json({ ok: true, id: body.id });
    }

    const row = db
      .prepare(
        `INSERT INTO pm_project_costs
          (project_id, stage_id, product_id, category, item_name, vendor_name, cost_amount, quantity, unit, duration_days, markup_factor, description_specs, payment_status, paid_percent, paid_amount, contract_ref, attachment_name, attachment_data, show_in_quote, product_image, vat_rate)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .get(
        projectId,
        body.stage_id ?? null,
        body.product_id ? Number(body.product_id) : null,
        body.category || "Sản xuất",
        body.item_name.trim(),
        body.vendor_name || "",
        Number(body.cost_amount) || 0,
        Math.max(1, Number(body.quantity) || 1),
        body.unit || "bộ",
        Number(body.duration_days) || 0,
        parseNonNegativeMarkup(body.markup_factor, 0),
        body.description_specs || "",
        pay.status,
        pay.percent,
        pay.amount,
        body.contract_ref || "",
        body.attachment_name || "",
        body.attachment_data || "",
        body.show_in_quote !== undefined ? (Number(body.show_in_quote) ? 1 : 0) : 1,
        body.product_image || "",
        normalizeVatRate(body.vat_rate),
      ) as { id: number };

    ensureDraftOrder(row.id);
    return c.json({ ok: true, id: row.id });
  })

  .post("/api/projects/:id/costs/quote-selection", async (c) => {
    const projectId = Number(c.req.param("id"));
    const body = await c.req.json<{ showInQuote?: number | boolean }>();
    const flag = body.showInQuote ? 1 : 0;
    db.prepare("UPDATE pm_project_costs SET show_in_quote = ? WHERE project_id = ?").run(flag, projectId);
    return c.json({ ok: true, show_in_quote: flag });
  })

  .delete("/api/projects/costs/:costId", (c) => {
    const costId = Number(c.req.param("costId"));
    db.prepare("DELETE FROM pm_project_costs WHERE id = ?").run(costId);
    return c.json({ ok: true });
  })

  .post("/api/projects/:id/quotation", async (c) => {
    const projectId = Number(c.req.param("id"));
    const body = await c.req.json<{
      contract_code?: string;
      customer_name?: string;
      customer_tax_code?: string;
      contact_name?: string;
      contact_phone?: string;
      customer_rep?: string;
      quote_date?: string;
      title?: string;
      client_tier?: string;
      default_markup?: number;
      vat_percent?: number;
      notes?: string;
      payment_terms?: string;
      bank_info?: string;
      bank_qr_url?: string;
      display_mode?: string;
      applyMarkupToAll?: boolean;
      contact_position?: string;
      customer_address?: string;
      customer_bank_account?: string;
      customer_bank_name?: string;
      customer_invoice_email?: string;
      contract_date?: string;
      delivery_date?: string;
      advance_percent?: number;
    }>();

    if (body.contract_code !== undefined) {
      db.prepare("UPDATE pm_projects SET contract_code = ? WHERE id = ?").run(body.contract_code.trim(), projectId);
    }

    const existing = db.prepare("SELECT * FROM pm_quotations WHERE project_id = ?").get(projectId) as
      | Record<string, any>
      | undefined;

    const custNameToSync = String(body.customer_name ?? existing?.customer_name ?? "").trim();
    if (custNameToSync) {
      const cid = findOrCreateCustomerId({
        name: custNameToSync,
        taxCode: String(body.customer_tax_code ?? existing?.customer_tax_code ?? ""),
        contactName: String(body.contact_name ?? existing?.contact_name ?? ""),
        contactPhone: String(body.contact_phone ?? existing?.contact_phone ?? ""),
      });
      if (cid) {
        db.prepare("UPDATE pm_projects SET customer_id = ? WHERE id = ?").run(cid, projectId);
      }
    }

    const defaultMarkup =
      body.default_markup !== undefined
        ? parseNonNegativeMarkup(body.default_markup, 0)
        : parseNonNegativeMarkup(existing?.default_markup, 0);
    const customerRepCombined =
      body.customer_rep !== undefined
        ? body.customer_rep
        : [body.contact_name || "", body.contact_phone || ""].filter(Boolean).join(" - ");

    db.prepare(
      `INSERT INTO pm_quotations (
         project_id, customer_name, customer_tax_code, contact_name, contact_phone, customer_rep,
         quote_date, title, client_tier, default_markup, vat_percent, notes,
         payment_terms, bank_info, bank_qr_url, display_mode
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(project_id) DO UPDATE SET
         customer_name = excluded.customer_name,
         customer_tax_code = excluded.customer_tax_code,
         contact_name = excluded.contact_name,
         contact_phone = excluded.contact_phone,
         customer_rep = excluded.customer_rep,
         quote_date = excluded.quote_date,
         title = excluded.title,
         client_tier = excluded.client_tier,
         default_markup = excluded.default_markup,
         vat_percent = excluded.vat_percent,
         notes = excluded.notes,
         payment_terms = excluded.payment_terms,
         bank_info = excluded.bank_info,
         bank_qr_url = excluded.bank_qr_url,
         display_mode = excluded.display_mode,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
    ).run(
      projectId,
      body.customer_name ?? existing?.customer_name ?? "",
      body.customer_tax_code ?? existing?.customer_tax_code ?? "",
      body.contact_name ?? existing?.contact_name ?? "",
      body.contact_phone ?? existing?.contact_phone ?? "",
      customerRepCombined,
      body.quote_date ?? existing?.quote_date ?? new Date().toISOString().slice(0, 10),
      body.title ?? existing?.title ?? "BÁO GIÁ SẢN PHẨM & DỊCH VỤ",
      body.client_tier ?? existing?.client_tier ?? "Tùy chỉnh",
      defaultMarkup,
      body.vat_percent ?? existing?.vat_percent ?? 8,
      body.notes ?? existing?.notes ?? "",
      body.payment_terms ?? existing?.payment_terms ?? "",
      body.bank_info ?? existing?.bank_info ?? "",
      body.bank_qr_url ?? existing?.bank_qr_url ?? "",
      body.display_mode ?? existing?.display_mode ?? "selected",
    );

    // Thông tin Bên A + ngày ký HĐ / ngày bàn giao (chỉ ghi đè trường client thực sự gửi lên)
    db.prepare(
      `UPDATE pm_quotations SET
         contact_position = ?, customer_address = ?, customer_bank_account = ?, customer_bank_name = ?,
         customer_invoice_email = ?, contract_date = ?, delivery_date = ?, advance_percent = ?
       WHERE project_id = ?`,
    ).run(
      String(body.contact_position ?? existing?.contact_position ?? "").trim(),
      String(body.customer_address ?? existing?.customer_address ?? "").trim(),
      String(body.customer_bank_account ?? existing?.customer_bank_account ?? "").trim(),
      String(body.customer_bank_name ?? existing?.customer_bank_name ?? "").trim(),
      String(body.customer_invoice_email ?? existing?.customer_invoice_email ?? "").trim(),
      String(body.contract_date ?? existing?.contract_date ?? "").trim(),
      String(body.delivery_date ?? existing?.delivery_date ?? "").trim(),
      Math.round(Math.max(0, Math.min(100, Number(body.advance_percent ?? existing?.advance_percent ?? 50) || 0))),
      projectId,
    );

    if (body.applyMarkupToAll) {
      db.prepare("UPDATE pm_project_costs SET markup_factor = ? WHERE project_id = ?").run(defaultMarkup, projectId);
    }

    if (body.customer_name !== undefined && body.customer_name.trim()) {
      const matchedCustId = findOrCreateCustomerId({
        name: body.customer_name,
        taxCode: body.customer_tax_code,
        contactName: body.contact_name,
        contactPhone: body.contact_phone,
      });
      if (matchedCustId) {
        db.prepare("UPDATE pm_projects SET customer_id = ? WHERE id = ?").run(matchedCustId, projectId);
      }
    }

    return c.json({ ok: true });
  })

  .get("/api/projects/:id/quotation/print", (c) => {
    const projectId = Number(c.req.param("id"));
    const isDownloadDoc = c.req.query("download") === "doc";
    const proj = db.prepare("SELECT * FROM pm_projects WHERE id = ?").get(projectId) as
      | { id: number; name: string; business_unit?: string; contract_code?: string }
      | undefined;
    if (!proj) return c.text("Không tìm thấy dự án", 404);

    const costs = db
      .prepare("SELECT * FROM pm_project_costs WHERE project_id = ? ORDER BY id ASC")
      .all(projectId) as Array<{
      id: number;
      item_name: string;
      cost_amount: number;
      quantity: number;
      unit: string;
      duration_days: number;
      markup_factor: number;
      description_specs: string;
      show_in_quote?: number;
      product_image?: string;
    }>;

    const qRaw = db.prepare("SELECT * FROM pm_quotations WHERE project_id = ?").get(projectId) as
      | Record<string, any>
      | undefined;
    const q = {
      customer_name: String(qRaw?.customer_name || "Quý Đối tác"),
      customer_tax_code: String(qRaw?.customer_tax_code || ""),
      contact_name: String(qRaw?.contact_name || ""),
      contact_phone: String(qRaw?.contact_phone || ""),
      customer_rep: String(qRaw?.customer_rep || ""),
      quote_date: String(qRaw?.quote_date || new Date().toISOString().slice(0, 10)),
      title: String(qRaw?.title || `BÁO GIÁ ${proj.name.toUpperCase()}`),
      default_markup: parseNonNegativeMarkup(qRaw?.default_markup, 0),
      vat_percent: qRaw?.vat_percent !== undefined && qRaw?.vat_percent !== null ? Number(qRaw.vat_percent) : 8,
      notes: String(qRaw?.notes || ""),
      payment_terms: String(
        qRaw?.payment_terms ||
          "Tạm ứng 50% giá trị đơn hàng ngay sau khi đặt hàng và thanh toán phần còn lại sau khi nghiệm thu bàn giao.",
      ),
      bank_info: String(
        qRaw?.bank_info ||
          "- Hình thức thanh toán: Chuyển khoản\n- Thông tin tài khoản thụ hưởng:\n- Tên chủ tài khoản: Công ty cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh\n- Số tài khoản: 6699666366666\n- Tại: Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm",
      ),
      bank_qr_url: String(qRaw?.bank_qr_url || ""),
      display_mode: String(c.req.query("mode") || qRaw?.display_mode || "selected"),
    };

    const escHtml = (s: unknown) =>
      String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    let subTotal = 0;
    const calculatedItems = costs.map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unitPrice = Math.round(
        (Number(item.cost_amount) || 0) * parseNonNegativeMarkup(item.markup_factor, q.default_markup),
      );
      const lineTotal = unitPrice * qty;
      subTotal += lineTotal;
      return { ...item, qty, unitPrice, lineTotal };
    });

    const renderQuoteItemRow = (item: (typeof calculatedItems)[0], idx: number, includeImgCol: boolean) => {
      const specs = escHtml(item.description_specs).replace(/\n/g, "<br>");
      const imgCell = includeImgCol
        ? `<td style="text-align:center; vertical-align:middle; width:82px;">${item.product_image ? `<img src="${escHtml(item.product_image)}" alt="${escHtml(item.item_name)}" width="64" height="64" style="width:64px; height:64px; object-fit:cover; border-radius:6px; border:1px solid #CBD5E1; display:block; margin:0 auto;">` : '<span style="color:#94A3B8; font-size:11px;">—</span>'}</td>`
        : "";
      return `<tr>
        <td style="text-align:center;">${idx + 1}</td>
        ${imgCell}
        <td><strong>${escHtml(item.item_name)}</strong>${specs ? `<div style="font-size:12px; color:#475569; margin-top:4px;">${specs}</div>` : ""}</td>
        <td style="text-align:center;">${escHtml(item.unit || "bộ")}</td>
        <td style="text-align:center;">${item.qty.toLocaleString("vi-VN")}</td>
        <td style="text-align:right; font-family:monospace;">${item.unitPrice.toLocaleString("vi-VN")}</td>
        <td style="text-align:right; font-family:monospace; font-weight:700;">${item.lineTotal.toLocaleString("vi-VN")}</td>
        <td style="font-size:12px; color:#475569;">${item.duration_days ? `Dự kiến ${item.duration_days} ngày` : ""}</td>
      </tr>`;
    };

    let hasAnyImage = false;
    let rowsHtml = "";
    let quoteSubTotal = subTotal;
    if (q.display_mode === "selected") {
      // Chỉ báo giá những sản phẩm/hạng mục được tick ở cột Báo giá (loại hẳn mục bỏ chọn)
      const selectedItems = calculatedItems.filter((it) => Number(it.show_in_quote ?? 1) !== 0);
      quoteSubTotal = selectedItems.reduce((s, x) => s + x.lineTotal, 0);
      hasAnyImage = selectedItems.some((it) => Boolean(it.product_image && it.product_image.trim()));
      rowsHtml =
        selectedItems.length > 0
          ? selectedItems.map((item, idx) => renderQuoteItemRow(item, idx, hasAnyImage)).join("")
          : `<tr><td colspan="7" style="text-align:center; color:#64748B; padding:16px;">Chưa có hạng mục nào được tick chọn đưa vào Báo giá.</td></tr>`;
    } else if (q.display_mode === "hidden") {
      // Báo giá ẩn chi tiết: chỉ hiện 1 dòng tổng hợp gói dịch vụ hoặc các mục cho phép hiện
      const visibleItems = calculatedItems.filter((it) => Number(it.show_in_quote ?? 1) === 1);
      const hiddenTotal = calculatedItems
        .filter((it) => Number(it.show_in_quote ?? 1) === 0)
        .reduce((s, x) => s + x.lineTotal, 0);
      if (visibleItems.length === 0 || (hiddenTotal === 0 && calculatedItems.length > 0 && visibleItems.length === calculatedItems.length)) {
        rowsHtml = `<tr>
          <td style="text-align:center;">1</td>
          <td><strong>Trọn gói triển khai dự án: ${escHtml(proj.name)}</strong><div style="font-size:12px; color:#475569; margin-top:4px;">Bao gồm toàn bộ hạng mục thiết kế, sản xuất &amp; hoàn thiện theo yêu cầu.</div></td>
          <td style="text-align:center;">gói</td>
          <td style="text-align:center;">1</td>
          <td style="text-align:right; font-family:monospace;">${subTotal.toLocaleString("vi-VN")}</td>
          <td style="text-align:right; font-family:monospace; font-weight:700;">${subTotal.toLocaleString("vi-VN")}</td>
          <td style="font-size:12px; color:#475569;">Theo tiến độ HĐ</td>
        </tr>`;
      } else {
        hasAnyImage = visibleItems.some((it) => Boolean(it.product_image && it.product_image.trim()));
        rowsHtml = visibleItems.map((item, idx) => renderQuoteItemRow(item, idx, hasAnyImage)).join("");
        if (hiddenTotal > 0) {
          rowsHtml += `<tr>
            <td style="text-align:center;">${visibleItems.length + 1}</td>
            ${hasAnyImage ? '<td style="text-align:center; color:#94A3B8; font-size:11px;">—</td>' : ""}
            <td><strong>Chi phí triển khai, vận hành &amp; hoàn thiện dự án (Gói gộp)</strong></td>
            <td style="text-align:center;">gói</td>
            <td style="text-align:center;">1</td>
            <td style="text-align:right; font-family:monospace;">${hiddenTotal.toLocaleString("vi-VN")}</td>
            <td style="text-align:right; font-family:monospace; font-weight:700;">${hiddenTotal.toLocaleString("vi-VN")}</td>
            <td style="font-size:12px; color:#475569;"></td>
          </tr>`;
        }
      }
    } else {
      hasAnyImage = calculatedItems.some((it) => Boolean(it.product_image && it.product_image.trim()));
      rowsHtml = calculatedItems.map((item, idx) => renderQuoteItemRow(item, idx, hasAnyImage)).join("");
    }

    const vatPct = Number(q.vat_percent) || 0;
    const vatAmt = Math.round((quoteSubTotal * vatPct) / 100);
    const grandTotal = quoteSubTotal + vatAmt;
    const contactDisplay = [q.contact_name, q.contact_phone].filter(Boolean).join(" — ") || q.customer_rep || "-";
    const paymentTermsHtml = escHtml(q.payment_terms).replace(/\n/g, "<br>");
    const bankInfoHtml = escHtml(q.bank_info).replace(/\n/g, "<br>");
    const notesHtml = q.notes ? `<div style="margin-top:8px;"><strong>Ghi chú thêm:</strong> ${escHtml(q.notes).replace(/\n/g, "<br>")}</div>` : "";
    const qrImgHtml = q.bank_qr_url
      ? `<div style="text-align:center;"><img src="${escHtml(q.bank_qr_url)}" alt="QR Thanh toán" style="width:110px; height:110px; object-fit:contain; border:1px solid #CBD5E1; border-radius:6px; background:#fff; padding:4px;"></div>`
      : "";

    const htmlDoc = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>${escHtml(q.title)} - Khởi Minh CST</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0F172A; margin: 0; padding: 24px; background: #F8FAFC; }
    .sheet { max-width: 860px; margin: 0 auto; background: #fff; padding: 32px 36px; border: 1px solid #E2E8F0; border-radius: 8px; }
    .header { display: flex; justify-content: space-between; gap: 20px; border-bottom: 2px solid #2563EB; padding-bottom: 16px; margin-bottom: 20px; }
    .co-name { font-size: 15px; font-weight: 800; color: #2563EB; margin-bottom: 6px; }
    .co-meta { font-size: 12px; color: #475569; line-height: 1.55; }
    .cust-box { font-size: 12.5px; color: #0F172A; line-height: 1.65; min-width: 260px; }
    h1 { text-align: center; font-size: 19px; font-weight: 800; margin: 10px 0 6px; color: #0F172A; }
    .intro { font-size: 13px; color: #334155; margin-bottom: 16px; text-align: center; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 13px; }
    th { background: #EFF6FF; color: #0F172A; font-weight: 700; border: 1px solid #CBD5E1; padding: 9px 10px; text-align: left; }
    td { border: 1px solid #CBD5E1; padding: 9px 10px; vertical-align: top; }
    .totals { width: 340px; margin-left: auto; font-size: 13.5px; margin-bottom: 20px; }
    .totals td { border: none; padding: 5px 8px; }
    .totals tr.grand td { border-top: 2px solid #2563EB; font-weight: 800; font-size: 15px; color: #2563EB; padding-top: 8px; }
    .pay-box { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; font-size: 12.5px; color: #334155; background: #F8FAFC; padding: 14px 16px; border-radius: 6px; border: 1px solid #E2E8F0; line-height: 1.6; }
    .print-bar { display: flex; justify-content: flex-end; gap: 10px; margin-bottom: 14px; }
    .btn { background: #2563EB; color: #fff; border: none; padding: 9px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; text-decoration: none; font-size: 13px; }
    .btn-soft { background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; padding: 0; } .print-bar { display: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    ${isDownloadDoc ? "" : `<div class="print-bar"><a class="btn btn-soft" href="?download=doc&mode=${encodeURIComponent(q.display_mode)}">💾 Lưu file Báo Giá (.doc)</a><button class="btn" onclick="window.print()">🖨️ In / Xuất PDF</button></div>`}
    <div class="header">
      <div>
        <div class="co-name">CÔNG TY CỔ PHẦN TƯ VẤN, DỊCH VỤ VÀ THƯƠNG MẠI KHỞI MINH (KHOI MINH CST)</div>
        <div class="co-meta">
          VPGD: 102/6 Lê Thánh Tông, Hoàn Kiếm, Hà Nội<br>
          Showroom: 6/38 Phố Huế, Cửa Nam, Hà Nội<br>
          Liên hệ: 0906.251.666
        </div>
      </div>
      <div class="cust-box">
        <div><strong>Khách hàng:</strong> ${escHtml(q.customer_name)}</div>
        ${q.customer_tax_code ? `<div><strong>MST:</strong> ${escHtml(q.customer_tax_code)}</div>` : ""}
        <div><strong>Đại diện:</strong> ${escHtml(contactDisplay)}</div>
        ${proj.contract_code ? `<div><strong>Mã HĐ dự án:</strong> ${escHtml(proj.contract_code)}</div>` : ""}
        <div><strong>Ngày báo giá:</strong> ${escHtml(q.quote_date)}</div>
      </div>
    </div>
    <h1>${escHtml(q.title)} (CHƯA BAO GỒM ${vatPct}% VAT)</h1>
    <div class="intro">Kính gửi: ${escHtml(q.customer_name)}, Chúng tôi xin gửi đến Quý Đối tác bảng báo giá chi tiết như sau:</div>
    <table>
      <thead>
        <tr>
          <th style="width:42px; text-align:center;">No.</th>
          ${hasAnyImage ? '<th style="width:82px; text-align:center;">HÌNH ẢNH</th>' : ""}
          <th>MÔ TẢ HẠNG MỤC &amp; QUY CÁCH</th>
          <th style="width:65px; text-align:center;">ĐƠN VỊ</th>
          <th style="width:65px; text-align:center;">SL</th>
          <th style="width:110px; text-align:right;">ĐƠN GIÁ (VND)</th>
          <th style="width:120px; text-align:right;">THÀNH TIỀN</th>
          <th style="width:110px;">GHI CHÚ</th>
        </tr>
      </thead>
      <tbody>${rowsHtml || `<tr><td colspan="${hasAnyImage ? 8 : 7}" style="text-align:center; color:#64748B;">Chưa có hạng mục nào</td></tr>`}</tbody>
    </table>
    <table class="totals">
      <tr><td>Tổng doanh thu (Chưa VAT):</td><td style="text-align:right; font-weight:700;">${quoteSubTotal.toLocaleString("vi-VN")} ₫</td></tr>
      <tr><td>Thuế GTGT (${vatPct}%):</td><td style="text-align:right;">${vatAmt.toLocaleString("vi-VN")} ₫</td></tr>
      <tr class="grand"><td>TỔNG THANH TOÁN:</td><td style="text-align:right;">${grandTotal.toLocaleString("vi-VN")} ₫</td></tr>
    </table>
    <div class="pay-box">
      <div style="flex:1;">
        <div><strong>Điều khoản thanh toán:</strong><br>${paymentTermsHtml}</div>
        <div style="margin-top:8px;"><strong>Thông tin tài khoản thanh toán:</strong><br>${bankInfoHtml}</div>
        ${notesHtml}
      </div>
      ${qrImgHtml}
    </div>
  </div>
</body>
</html>`;

    if (isDownloadDoc) {
      const safeName = (proj.name || `du-an-${projectId}`).replace(/[^a-zA-Z0-9\u00C0-\u1EF9_-]+/g, "-");
      return new Response(`\ufeff${htmlDoc}`, {
        status: 200,
        headers: {
          "Content-Type": "application/msword; charset=utf-8",
          "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(`BaoGia-${safeName}.doc`)}`,
        },
      });
    }
    return c.html(htmlDoc);
  })

  // API Tạo công việc mới
  .post("/api/tasks", async (c) => {
    try {
      const { project_id, stage_id, title, description, assigned_phone, deadline, progress, checklist } = await c.req.json<{
        project_id: number;
        stage_id?: number | null;
        title: string;
        description?: string;
        assigned_phone?: string;
        deadline?: string;
        progress?: number;
        checklist?: Array<string | { id?: string; text: string; done?: boolean }>;
      }>();

      if (!title?.trim()) return c.json({ ok: false, error: "Vui lòng nhập tên đầu mục công việc" }, 400);

      const parsedChecklist = Array.isArray(checklist)
        ? checklist
            .map((item, idx) => {
              const txt = typeof item === "string" ? item.trim() : String(item?.text || "").trim();
              if (!txt) return null;
              return {
                id: typeof item === "object" && item?.id ? item.id : `ck_${Date.now()}_${idx + 1}`,
                text: txt,
                done: typeof item === "object" ? Boolean(item.done) : false,
              };
            })
            .filter(Boolean)
        : [];

      const res = db.prepare(`
        INSERT INTO pm_tasks (project_id, stage_id, title, description, assigned_phone, deadline, progress, status, checklist)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING id
      `).get(
        Number(project_id) || 1,
        stage_id ? Number(stage_id) : 0,
        title.trim(),
        description || "",
        assigned_phone || "",
        deadline || "",
        Number(progress) || 0,
        (Number(progress) >= 100) ? "completed" : "pending",
        JSON.stringify(parsedChecklist),
      ) as { id: number };

      return c.json({ ok: true, id: res.id });
    } catch (err) {
      return c.json({ ok: false, error: err instanceof Error ? err.message : "Lỗi lưu đầu việc" }, 500);
    }
  })

  // API Cập nhật công việc (kéo thả Kanban, đổi hạn, sửa tên...)
  .patch("/api/tasks/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json();

    const current = db.prepare("SELECT * FROM pm_tasks WHERE id = ?").get(id) as {
      stage_id: number;
      progress: number;
      status: string;
    } | undefined;

    if (!current) return c.json({ ok: false, error: "Không tìm thấy công việc" }, 404);

    const newStage = (body.stage_id !== undefined) ? Number(body.stage_id) : current.stage_id;
    let newProgress = (body.progress !== undefined) ? Number(body.progress) : current.progress;
    let newStatus = body.status || current.status;

    if (newProgress >= 100) newStatus = "completed";
    else if (newProgress <= 0 && !body.status) newStatus = "pending";

    db.prepare(`
      UPDATE pm_tasks
      SET stage_id = ?,
          title = COALESCE(?, title),
          description = COALESCE(?, description),
          assigned_phone = COALESCE(?, assigned_phone),
          deadline = COALESCE(?, deadline),
          progress = ?,
          status = ?,
          updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = ?
    `).run(
      newStage,
      body.title ?? null,
      body.description ?? null,
      body.assigned_phone ?? null,
      body.deadline ?? null,
      newProgress,
      newStatus,
      id
    );

    return c.json({ ok: true });
  })

  // API Tương tác Checklist việc nhỏ bên trong công việc
  .post("/api/tasks/:id/checklist", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json<{
      action: "add" | "toggle" | "delete" | "cancel" | "bulk_update";
      text?: string;
      itemId?: string;
      items?: PortalChecklistItem[];
      targetStatus?: string;
    }>();
    const { action, text, itemId } = body;

    const task = db.prepare("SELECT checklist, progress FROM pm_tasks WHERE id = ?").get(id) as {
      checklist?: string;
      progress: number;
    } | undefined;

    if (!task) return c.json({ ok: false, error: "Không tìm thấy công việc" }, 404);

    let items: PortalChecklistItem[] = [];
    try {
      if (task.checklist) items = JSON.parse(task.checklist);
    } catch {
      items = [];
    }

    if (action === "add" && text?.trim()) {
      items.push({ id: Date.now().toString(), text: text.trim(), done: false, cancelled: false });
    } else if (action === "toggle" && itemId) {
      const it = items.find(i => String(i.id) === String(itemId));
      if (it) {
        if (it.cancelled) {
          it.cancelled = false;
          it.done = true;
        } else {
          it.done = !it.done;
          it.cancelled = false;
        }
      }
    } else if (action === "cancel" && itemId) {
      const it = items.find(i => String(i.id) === String(itemId));
      if (it) {
        it.cancelled = !it.cancelled;
        if (it.cancelled) it.done = false;
      }
    } else if (action === "bulk_update") {
      if (body.targetStatus === "pending") {
        items = items.map(i => ({ ...i, done: false, cancelled: false }));
      } else if (Array.isArray(body.items) && body.items.length > 0) {
        const byId = new Map(body.items.map(x => [String(x.id), x]));
        items = items.map(i => {
          const upd = byId.get(String(i.id));
          if (!upd) return i;
          const isCancelled = Boolean(upd.cancelled);
          return {
            ...i,
            done: isCancelled ? false : Boolean(upd.done),
            cancelled: isCancelled,
          };
        });
      }
    } else if (action === "delete" && itemId) {
      items = items.filter(i => String(i.id) !== String(itemId));
    }

    const { progress: newProgress, status: newStatus } = computeChecklistState(
      items,
      task.progress,
      body.targetStatus,
    );

    db.prepare(`
      UPDATE pm_tasks
      SET checklist = ?,
          progress = ?,
          status = ?,
          updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = ?
    `).run(JSON.stringify(items), newProgress, newStatus, id);

    return c.json({ ok: true, checklist: items, progress: newProgress, status: newStatus });
  })

  // API Người phụ trách báo tiến độ cho Bot -> Bot đối chiếu đầu mục con & tự kéo thanh tiến độ
  .post("/api/tasks/:id/bot-report", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json<{ reportText: string; senderName?: string }>();
    const res = applyBotProgressReport({
      taskId: id,
      reportText: body.reportText || "",
      senderName: body.senderName,
    });
    return c.json(res, res.ok ? 200 : 400);
  })

  // API Ghi nhận chi phí gắn liền trực tiếp với công việc
  .post("/api/tasks/:id/expense", async (c) => {
    const id = Number(c.req.param("id"));
    const { title, amount, category, spent_by, note } = await c.req.json<{
      title: string;
      amount: number;
      category?: string;
      spent_by?: string;
      note?: string;
    }>();

    if (!title?.trim() || !amount) return c.json({ ok: false, error: "Thiếu tiêu đề hoặc số tiền" }, 400);

    const task = db.prepare("SELECT project_id FROM pm_tasks WHERE id = ?").get(id) as {
      project_id: number;
    } | undefined;

    if (!task) return c.json({ ok: false, error: "Không tìm thấy công việc" }, 404);

    db.prepare(`
      INSERT INTO pm_expenses (project_id, task_id, title, amount, category, spent_by, note)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      task.project_id,
      id,
      title.trim(),
      Number(amount) || 0,
      category || "Khác",
      spent_by || "",
      note || ""
    );

    return c.json({ ok: true });
  })

  // API Xóa công việc
  .delete("/api/tasks/:id", (c) => {
    const id = Number(c.req.param("id"));
    db.prepare("DELETE FROM pm_tasks WHERE id = ?").run(id);
    db.prepare("DELETE FROM pm_expenses WHERE task_id = ?").run(id);
    return c.json({ ok: true });
  })

  // API Tạo bước / giai đoạn mới
  .post("/api/stages", async (c) => {
    const { project_id, project_product_id, title, description, sla_days, start_date, end_date } = await c.req.json<{
      project_id: number;
      project_product_id?: number | null;
      title: string;
      description?: string;
      sla_days?: number;
      start_date?: string;
      end_date?: string;
    }>();

    if (!title?.trim()) return c.json({ ok: false, error: "Thiếu tên bước" }, 400);

    const pid = Number(project_id) || 1;
    const ppid = project_product_id ? Number(project_product_id) : null;
    const maxOrder = ppid
      ? (
          db
            .prepare("SELECT MAX(step_order) as m FROM pm_stages WHERE project_id = ? AND project_product_id = ?")
            .get(pid, ppid) as { m: number | null }
        )?.m || 0
      : (db.prepare("SELECT MAX(step_order) as m FROM pm_stages WHERE project_id = ?").get(pid) as { m: number | null })
          ?.m || 0;

    const res = db
      .prepare(
        `INSERT INTO pm_stages (project_id, project_product_id, step_order, title, description, sla_days, start_date, end_date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'todo')
         RETURNING id`,
      )
      .get(
        pid,
        ppid,
        maxOrder + 1,
        title.trim(),
        description || "",
        Math.max(0, Number(sla_days) || 0),
        start_date || "",
        end_date || "",
      ) as { id: number };

    return c.json({ ok: true, id: res.id });
  })

  .delete("/api/stages/:id", (c) => {
    const stageId = Number(c.req.param("id"));
    db.prepare("DELETE FROM pm_tasks WHERE stage_id = ?").run(stageId);
    db.prepare("DELETE FROM pm_stages WHERE id = ?").run(stageId);
    return c.json({ ok: true });
  })

  // API Ghi nhận chi phí chung của dự án
  .post("/api/expenses", async (c) => {
    const { project_id, title, amount, category, spent_by, note } = await c.req.json<{
      project_id: number;
      title: string;
      amount: number;
      category?: string;
      spent_by?: string;
      note?: string;
    }>();

    if (!title?.trim() || !amount) return c.json({ ok: false, error: "Thiếu tiêu đề hoặc số tiền" }, 400);

    db.prepare(`
      INSERT INTO pm_expenses (project_id, task_id, title, amount, category, spent_by, note)
      VALUES (?, NULL, ?, ?, ?, ?, ?)
    `).run(
      Number(project_id) || 1,
      title.trim(),
      Number(amount) || 0,
      category || "Khác",
      spent_by || "",
      note || ""
    );

    return c.json({ ok: true });
  })

  // API Thêm thành viên mới (Admin only)
  .post("/api/members", async (c) => {
    const { phone, name, email, role, pin } = await c.req.json<{
      phone: string;
      name: string;
      email?: string;
      role?: string;
      pin?: string;
    }>();

    if (!phone?.trim() || !name?.trim()) {
      return c.json({ ok: false, error: "Thiếu số điện thoại hoặc tên" }, 400);
    }

    db.prepare(`
      INSERT INTO pm_members (phone, name, email, role, pin)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(phone) DO UPDATE SET
        name = excluded.name,
        email = excluded.email,
        role = excluded.role,
        pin = excluded.pin
    `).run(phone.trim(), name.trim(), email || "", role || "member", pin || "123456");

    return c.json({ ok: true });
  })

  // API Thay đổi vai trò thành viên (Admin only)
  .post("/api/members/role", async (c) => {
    const { phone, role } = await c.req.json<{ phone: string; role: string }>();
    if (!phone || !role) return c.json({ ok: false, error: "Thiếu tham số" }, 400);

    db.prepare("UPDATE pm_members SET role = ? WHERE phone = ?").run(role, phone);
    return c.json({ ok: true });
  })

  // API iCal Feed đồng bộ Google Calendar
  .get("/api/calendar.ics", (c) => {
    const tasks = db.prepare("SELECT * FROM pm_tasks ORDER BY id DESC").all() as any[];
    const icsContent = taoIcalFeed(tasks);
    return new Response(icsContent, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="zalo-project-calendar.ics"',
        "Cache-Control": "no-cache"
      }
    });
  })

  // API Quét nhắc việc khẩn cấp tức thời (Admin only)
  .post("/api/sync-reminders", async (c) => {
    const result = await quetVaGuiNhacViecTuDong();
    return c.json({ ok: true, ...result });
  })

  // API Gửi email thử nghiệm (Admin only)
  .post("/api/test-email", async (c) => {
    const { email } = await c.req.json<{ email: string }>();
    if (!email) return c.json({ ok: false, error: "Thiếu địa chỉ email" }, 400);

    const res = await guiEmailNhacViec({
      to: email,
      taskTitle: "Thử nghiệm kết nối SMTP từ Cổng Quản Lý Zalo Agent",
      name: "Quản Trị Viên"
    });

    return c.json(res);
  })

  // API Gửi tin nhắn Zalo nhắc việc tức thì cho 1 công việc
  .post("/api/remind/:taskId", async (c) => {
    const taskId = Number(c.req.param("taskId"));
    const task = db.prepare("SELECT * FROM pm_tasks WHERE id = ?").get(taskId) as {
      id: number;
      title: string;
      assigned_phone: string;
      deadline: string;
    } | undefined;

    if (!task) return c.json({ ok: false, error: "Không tìm thấy công việc" }, 404);

    let targetThread = "";
    if (task.assigned_phone) {
      const mem = db.prepare("SELECT thread_id FROM pm_members WHERE phone = ?").get(task.assigned_phone) as { thread_id?: string } | undefined;
      if (mem?.thread_id) targetThread = mem.thread_id;
    }

    if (!targetThread) {
      const adminMem = db.prepare("SELECT thread_id FROM pm_members WHERE phone = 'admin'").get() as { thread_id?: string } | undefined;
      targetThread = adminMem?.thread_id || "";
    }

    if (!targetThread) {
      return c.json({ ok: false, error: "Chưa có cuộc trò chuyện Zalo 1-1 nào kết nối với bot" }, 400);
    }

    const token = layBotTokenGiaiMa("bot-tro-ly-jay");
    if (!token) return c.json({ ok: false, error: "Chưa có token bot" }, 500);

    const client = taoZaloBotClient({ token });
    const msg = `🔔 [NHẮC VIỆC KHẨN CẤP // ZALO AGENT STUDIO]\n` +
      `📌 Công việc: ${task.title}\n` +
      `⏰ Hạn chót: ${task.deadline ? task.deadline.replace("T", " ") : "Chưa đặt"}\n` +
      `🔗 Xem trên Cổng Portal: http://127.0.0.1:3901/portal`;

    await client.sendMessage(targetThread, msg);
    return c.json({ ok: true, message: `Đã gửi tin nhắn nhắc việc qua Zalo đến thread ${targetThread}` });
  })

  // =========================================================================
  // API TIẾN ĐỘ THEO DÕI CÔNG VIỆC (WORK TRACKER & GANTT)
  // =========================================================================
  .get("/api/work-tracker", (c) => {
    try {
      const settings = db.prepare("SELECT * FROM pm_work_tracker_settings WHERE id = 1").get() || {
        project_start_date: '2026-11-09',
        today_date: '2026-11-10',
        title: 'THEO DÕI TIẾN ĐỘ CÔNG VIỆC',
        weeks_count: 7
      };
      const members = db.prepare("SELECT * FROM pm_work_tracker_members ORDER BY member_order ASC").all();
      const tasks = db.prepare("SELECT * FROM pm_work_tracker_tasks ORDER BY task_order ASC, id ASC").all();
      return c.json({ ok: true, settings, members, tasks });
    } catch (err: any) {
      return c.json({ ok: false, error: err.message || "Lỗi lấy dữ liệu tiến độ" }, 500);
    }
  })

  .post("/api/work-tracker/task", async (c) => {
    try {
      const body = await c.req.json<{
        id?: number;
        title: string;
        assigned_member_id?: number;
        start_date?: string;
        end_date?: string;
        duration_days?: number;
        progress?: number;
        status?: string;
        notes?: string;
      }>();

      if (!body.title) return c.json({ ok: false, error: "Vui lòng nhập tên công việc" }, 400);

      if (body.id) {
        db.prepare(`
          UPDATE pm_work_tracker_tasks
          SET title = ?, assigned_member_id = ?, start_date = ?, end_date = ?, duration_days = ?, progress = ?, status = ?, notes = ?, updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
          WHERE id = ?
        `).run(
          body.title,
          body.assigned_member_id ?? null,
          body.start_date || "",
          body.end_date || "",
          body.duration_days || 0,
          body.progress ?? 0,
          body.status || "pending",
          body.notes || "",
          body.id
        );
      } else {
        const maxOrder = db.prepare("SELECT COALESCE(MAX(task_order), 0) as m FROM pm_work_tracker_tasks").get() as { m: number };
        const nextOrder = (maxOrder?.m || 0) + 1;
        db.prepare(`
          INSERT INTO pm_work_tracker_tasks (task_order, title, assigned_member_id, start_date, end_date, duration_days, progress, status, notes)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          nextOrder,
          body.title,
          body.assigned_member_id ?? null,
          body.start_date || "",
          body.end_date || "",
          body.duration_days || 0,
          body.progress ?? 0,
          body.status || "pending",
          body.notes || ""
        );
      }

      return c.json({ ok: true });
    } catch (err: any) {
      return c.json({ ok: false, error: err.message || "Lỗi lưu công việc" }, 500);
    }
  })

  .delete("/api/work-tracker/task/:id", (c) => {
    try {
      const id = c.req.param("id");
      db.prepare("DELETE FROM pm_work_tracker_tasks WHERE id = ?").run(id);
      return c.json({ ok: true });
    } catch (err: any) {
      return c.json({ ok: false, error: err.message || "Lỗi xóa công việc" }, 500);
    }
  })

  .post("/api/work-tracker/members", async (c) => {
    try {
      const { members } = await c.req.json<{
        members: Array<{ id: number; name: string; color_name?: string; color_hex: string }>;
      }>();

      if (!members || !Array.isArray(members)) {
        return c.json({ ok: false, error: "Dữ liệu không hợp lệ" }, 400);
      }

      const stmt = db.prepare("UPDATE pm_work_tracker_members SET name = ?, color_name = ?, color_hex = ? WHERE id = ?");
      for (const m of members) {
        stmt.run(m.name, m.color_name || "", m.color_hex, m.id);
      }

      return c.json({ ok: true });
    } catch (err: any) {
      return c.json({ ok: false, error: err.message || "Lỗi lưu thành viên" }, 500);
    }
  })

  .post("/api/work-tracker/settings", async (c) => {
    try {
      const { project_start_date, today_date, title } = await c.req.json<{
        project_start_date?: string;
        today_date?: string;
        title?: string;
      }>();

      db.prepare(`
        UPDATE pm_work_tracker_settings
        SET project_start_date = COALESCE(?, project_start_date),
            today_date = COALESCE(?, today_date),
            title = COALESCE(?, title)
        WHERE id = 1
      `).run(project_start_date || null, today_date || null, title || null);

      return c.json({ ok: true });
    } catch (err: any) {
      return c.json({ ok: false, error: err.message || "Lỗi cập nhật cấu hình" }, 500);
    }
  })

  // API Phục vụ Trang Trình Chiếu Slide Thuyết Trình Khởi Minh
  .get("/pitch", (c) => {
    try {
      const html = fs.readFileSync(path.join(process.cwd(), "presentation", "index.html"), "utf-8");
      return c.html(html);
    } catch {
      return c.text("Chưa tìm thấy file slide thuyết trình.");
    }
  })

  // Phục vụ ảnh chụp thực tế cho slide
  .get("/screenshots/:name", (c) => {
    try {
      const name = c.req.param("name");
      const filePath = path.join("/Users/m1/screenshots", name);
      if (fs.existsSync(filePath)) {
        const buf = fs.readFileSync(filePath);
        return new Response(buf, {
          headers: { "Content-Type": "image/png" }
        });
      }
      return c.text("Ảnh không tồn tại", 404);
    } catch {
      return c.text("Lỗi đọc ảnh", 500);
    }
  })

  // --- API TÀI KHOẢN CÁ NHÂN, QUÉT LỊCH SỬ, AI PHÂN LOẠI & GOOGLE DRIVE ---
  .get("/api/personal-status", (c) => {
    const active = findActivePersonalAccount();
    const drive = getDriveSettings();
    return c.json({
      ok: true,
      personalAccount: active ? { accountId: active.accountId, name: active.name, connected: true } : { connected: false },
      drive: {
        rootFolderName: drive.root_folder_name,
        rootFolderId: drive.root_folder_id,
        hasToken: Boolean(drive.access_token || drive.refresh_token),
        autoSync: Boolean(drive.auto_sync),
        defaultGroupId: drive.default_group_id,
      },
    });
  })

  .get("/api/zalo-groups", async (c) => {
    try {
      const data = await listPersonalZaloGroups();
      return c.json({ ok: true, ...data });
    } catch (err: any) {
      return c.json({ ok: false, connected: false, error: err?.message || "Chưa kết nối tài khoản Zalo cá nhân", groups: [] });
    }
  })

  .get("/api/zalo-groups/:groupId/members", async (c) => {
    try {
      const groupId = c.req.param("groupId");
      const members = await getZaloGroupMembers(groupId);
      return c.json({ ok: true, members });
    } catch (err: any) {
      return c.json({ ok: false, error: err?.message || "Không lấy được danh sách thành viên", members: [] }, 400);
    }
  })

  .post("/api/scan-history", async (c) => {
    try {
      const body = await c.req.json<{
        groupId: string;
        groupName?: string;
        count?: number;
        classify?: boolean;
        syncDrive?: boolean;
      }>();
      if (!body.groupId) return c.json({ ok: false, error: "Thiếu groupId" }, 400);

      const scan = await scanGroupHistoryForAssets({
        groupId: body.groupId,
        groupName: body.groupName,
        count: body.count ?? 60,
      });

      let classify = { processed: 0, classified: 0 };
      if (body.classify !== false) {
        try {
          classify = await classifyPendingAssetsWithAI(30);
        } catch (err: any) {
          return c.json({ ok: true, scan, classify, warning: `Đã quét lịch sử nhưng AI phân loại lỗi: ${err?.message}` });
        }
      }

      let synced = 0;
      if (body.syncDrive) {
        const rows = db
          .prepare("SELECT id FROM pm_collected_assets WHERE status = 'classified' LIMIT 30")
          .all() as { id: number }[];
        for (const r of rows) {
          const res = await syncAssetToDrive(r.id);
          if (res.ok) synced++;
        }
      }

      return c.json({ ok: true, scan, classify, synced });
    } catch (err: any) {
      return c.json({ ok: false, error: err?.message || "Lỗi quét lịch sử nhóm" }, 500);
    }
  })

  .get("/api/assets", (c) => {
    const project = c.req.query("project") || "";
    const type = c.req.query("type") || "";
    const status = c.req.query("status") || "";

    const where: string[] = [];
    const args: string[] = [];
    if (project) {
      where.push("project_name = ?");
      args.push(project);
    }
    if (type) {
      where.push("asset_type = ?");
      args.push(type);
    }
    if (status) {
      where.push("status = ?");
      args.push(status);
    }

    const sql = `SELECT * FROM pm_collected_assets ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY sent_at DESC, id DESC LIMIT 200`;
    const assets = db.prepare(sql).all(...args) as CollectedAssetRow[];
    const projects = db
      .prepare("SELECT project_name, COUNT(*) as count FROM pm_collected_assets GROUP BY project_name ORDER BY count DESC")
      .all() as { project_name: string; count: number }[];
    return c.json({ ok: true, assets, projects });
  })

  .patch("/api/assets/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json<{ project_name?: string; title?: string }>();
    db.prepare(
      `UPDATE pm_collected_assets
       SET project_name = COALESCE(?, project_name),
           title = COALESCE(?, title),
           status = CASE WHEN status = 'pending' THEN 'classified' ELSE status END
       WHERE id = ?`,
    ).run(body.project_name || null, body.title || null, id);
    return c.json({ ok: true });
  })

  .post("/api/ai-classify", async (c) => {
    try {
      const result = await classifyPendingAssetsWithAI(30);
      return c.json({ ok: true, ...result });
    } catch (err: any) {
      return c.json({ ok: false, error: err?.message || "AI phân loại thất bại" }, 500);
    }
  })

  .post("/api/drive/settings", async (c) => {
    const body = await c.req.json<{
      root_folder_name?: string;
      root_folder_id?: string;
      access_token?: string;
      refresh_token?: string;
      client_id?: string;
      client_secret?: string;
      auto_sync?: number;
      default_group_id?: string;
    }>();
    const updated = updateDriveSettings(body);
    return c.json({
      ok: true,
      drive: {
        rootFolderName: updated.root_folder_name,
        rootFolderId: updated.root_folder_id,
        hasToken: Boolean(updated.access_token || updated.refresh_token),
        autoSync: Boolean(updated.auto_sync),
        defaultGroupId: updated.default_group_id,
      },
    });
  })

  .post("/api/drive/sync", async (c) => {
    try {
      const body = await c.req.json<{ assetId?: number }>().catch(() => ({} as { assetId?: number }));
      if (body.assetId) {
        const res = await syncAssetToDrive(body.assetId);
        return c.json(res, res.ok ? 200 : 400);
      }

      const rows = db
        .prepare("SELECT id FROM pm_collected_assets WHERE status IN ('classified', 'pending', 'error') LIMIT 30")
        .all() as { id: number }[];
      let synced = 0;
      let failed = 0;
      let lastError = "";
      for (const r of rows) {
        const res = await syncAssetToDrive(r.id);
        if (res.ok) synced++;
        else {
          failed++;
          lastError = res.error || lastError;
        }
      }
      return c.json({ ok: failed === 0 || synced > 0, synced, failed, lastError });
    } catch (err: any) {
      return c.json({ ok: false, error: err?.message || "Lỗi đồng bộ Drive" }, 500);
    }
  })

  .post("/api/remind-group", async (c) => {
    try {
      const body = await c.req.json<{
        groupId: string;
        memberName: string;
        memberUid?: string;
        text: string;
      }>();
      if (!body.groupId || !body.text) {
        return c.json({ ok: false, error: "Cần chọn nhóm và nhập nội dung nhắc việc" }, 400);
      }
      const res = await sendGroupMentionReminder({
        groupId: body.groupId,
        memberName: body.memberName || "",
        memberUid: body.memberUid,
        text: body.text,
      });
      return c.json(res, res.ok ? 200 : 400);
    } catch (err: any) {
      return c.json({ ok: false, error: err?.message || "Gửi nhắc việc nhóm thất bại" }, 500);
    }
  })

  // --- API CHUYỂN TIẾP TIN NHẮN ZALO BOT SANG NHÓM KHÁC (CHỈ QUYỀN ADMIN) ---
  .get("/api/bot-forwarding", (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const accountId = c.req.query("accountId") || "bot-tro-ly-jay";
    const targets = listBotTargets(accountId);
    const rules = db
      .prepare("SELECT * FROM pm_bot_forward_rules WHERE account_id = ? ORDER BY id DESC")
      .all(accountId);
    return c.json({ ok: true, accountId, targets, rules });
  })

  .post("/api/bot-forwarding/rename", async (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const body = await c.req.json<{ accountId?: string; threadId: string; displayName: string }>();
    if (!body.threadId || !body.displayName?.trim()) {
      return c.json({ ok: false, error: "Thiếu threadId hoặc tên mới" }, 400);
    }
    renameBotThread(body.accountId || "bot-tro-ly-jay", body.threadId, body.displayName);
    return c.json({ ok: true });
  })

  .post("/api/bot-forwarding/send", async (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const body = await c.req.json<{
      accountId?: string;
      targetThreadIds: string[];
      message: string;
      senderLabel?: string;
    }>();
    if (!Array.isArray(body.targetThreadIds) || body.targetThreadIds.length === 0 || !body.message?.trim()) {
      return c.json({ ok: false, error: "Cần chọn ít nhất 1 nhóm/người nhận và nhập nội dung" }, 400);
    }
    const header = body.senderLabel?.trim() ? `[${body.senderLabel.trim()}]:\n` : "";
    const res = await forwardViaBotClient({
      accountId: body.accountId || "bot-tro-ly-jay",
      targetThreadIds: body.targetThreadIds,
      text: `${header}${body.message.trim()}`,
    });
    return c.json({ ok: res.sentCount > 0, ...res }, res.sentCount > 0 ? 200 : 400);
  })

  .post("/api/bot-forwarding/rules", async (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const body = await c.req.json<{
      accountId?: string;
      source_thread_id: string;
      target_thread_id: string;
      keyword_filter?: string;
      prefix_label?: string;
    }>();
    if (!body.source_thread_id || !body.target_thread_id || body.source_thread_id === body.target_thread_id) {
      return c.json({ ok: false, error: "Cần chọn nhóm nguồn và nhóm đích khác nhau" }, 400);
    }
    const row = db
      .prepare(
        `INSERT INTO pm_bot_forward_rules (account_id, source_thread_id, target_thread_id, keyword_filter, prefix_label, enabled)
         VALUES (?, ?, ?, ?, ?, 1) RETURNING id`,
      )
      .get(
        body.accountId || "bot-tro-ly-jay",
        body.source_thread_id,
        body.target_thread_id,
        body.keyword_filter || "",
        body.prefix_label || "",
      ) as { id: number };
    return c.json({ ok: true, id: row.id });
  })

  .delete("/api/bot-forwarding/rules/:id", (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const id = Number(c.req.param("id"));
    db.prepare("DELETE FROM pm_bot_forward_rules WHERE id = ?").run(id);
    return c.json({ ok: true });
  })

  .delete("/api/bot-forwarding/targets/:threadId", (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const threadId = decodeURIComponent(c.req.param("threadId"));
    const accountId = c.req.query("accountId") || "bot-tro-ly-jay";
    db.prepare("DELETE FROM threads WHERE account_id = ? AND thread_id = ?").run(accountId, threadId);
    db.prepare("DELETE FROM pm_bot_forward_rules WHERE account_id = ? AND (source_thread_id = ? OR target_thread_id = ?)").run(
      accountId,
      threadId,
      threadId,
    );
    return c.json({ ok: true });
  })

  // --- HẸN LỊCH GỬI TIN NHẮN TỰ ĐỘNG VÀO NHÓM QUA ZALO BOT (DÙNG CHUNG ENGINE SCHEDULER) ---
  .get("/api/bot-schedules", (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const accountId = c.req.query("accountId") || "bot-tro-ly-jay";
    const targets = listBotTargets(accountId);
    const nameMap = new Map(targets.map((t) => [t.threadId, t.displayName]));
    const jobs = listJobsForAccount(accountId).map((j) => ({
      ...j,
      targetDisplayName: nameMap.get(j.threadId) || j.threadId,
    }));
    return c.json({ ok: true, accountId, timezone: botTimeZone(), jobs });
  })

  .post("/api/bot-schedules", async (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const body = await c.req.json<{
      accountId?: string;
      targetThreadIds: string[];
      message: string;
      senderLabel?: string;
      name?: string;
      schedule: ScheduleInput;
    }>();
    const accountId = body.accountId || "bot-tro-ly-jay";
    if (!Array.isArray(body.targetThreadIds) || body.targetThreadIds.length === 0 || !body.message?.trim()) {
      return c.json({ ok: false, error: "Cần chọn ít nhất 1 nhóm/người nhận và nhập nội dung tin nhắn" }, 400);
    }
    const tz = botTimeZone();
    const minIntervalMinutes = getTuning("SCHEDULER_MIN_INTERVAL_MINUTES");
    const parsedSched = parseSchedule(body.schedule, { timeZone: tz, minIntervalMinutes });
    if (!parsedSched.ok) {
      return c.json({ ok: false, error: parsedSched.error }, 400);
    }

    const header = body.senderLabel?.trim() ? `[${body.senderLabel.trim()}]:\n` : "";
    const payloadText = `${header}${body.message.trim()}`;
    const targets = listBotTargets(accountId);
    const targetMap = new Map(targets.map((t) => [t.threadId, t]));

    const createdJobs = [];
    const errors: string[] = [];
    for (const tid of body.targetThreadIds) {
      const st = findThreadStatus(accountId, tid);
      if (!st) {
        errors.push(`${tid}: Nhóm chưa từng kết nối với Bot (${accountId})`);
        continue;
      }
      const cap = checkThreadJobCap(accountId, tid);
      if (!cap.ok) {
        errors.push(`${targetMap.get(tid)?.displayName || tid}: ${cap.reason}`);
        continue;
      }
      const targetName = targetMap.get(tid)?.displayName || tid;
      const baseTitle = body.name?.trim() || body.message.trim().replace(/\s+/g, " ").slice(0, 42);
      const jobName =
        body.targetThreadIds.length > 1 ? `${baseTitle} (${targetName})`.slice(0, 80) : baseTitle.slice(0, 80);
      const job = createJob({
        accountId,
        threadId: tid,
        threadType: targetMap.get(tid)?.threadType ?? (tid.startsWith("zgr-") ? 1 : 0),
        name: jobName,
        kind: "message",
        payload: payloadText,
        schedule: parsedSched.schedule,
        createdBy: "portal",
      });
      createdJobs.push({ ...job, targetDisplayName: targetName });
    }

    if (createdJobs.length === 0) {
      return c.json({ ok: false, error: errors[0] || "Không tạo được lịch hẹn nào", errors }, 400);
    }
    return c.json({ ok: true, createdCount: createdJobs.length, jobs: createdJobs, errors, timezone: tz });
  })

  .patch("/api/bot-schedules/:id", async (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const id = c.req.param("id");
    const body = (await c.req.json().catch(() => null)) as {
      accountId?: string;
      threadId?: string;
      enabled?: boolean;
    } | null;
    const accountId = body?.accountId || "bot-tro-ly-jay";
    const threadId = body?.threadId || "";
    if (!threadId) return c.json({ ok: false, error: "Thiếu threadId" }, 400);
    const job = getJob(accountId, threadId, id);
    if (!job) return c.json({ ok: false, error: "Không tìm thấy lịch hẹn" }, 404);
    if (body?.enabled === true && !job.enabled) {
      const cap = checkThreadJobCap(accountId, threadId);
      if (!cap.ok) return c.json({ ok: false, error: cap.reason }, 400);
    }
    if (body?.enabled !== undefined) setEnabled(accountId, threadId, id, Boolean(body.enabled));
    return c.json({ ok: true, job: getJob(accountId, threadId, id) });
  })

  .post("/api/bot-schedules/:id/run", async (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const id = c.req.param("id");
    const body = (await c.req.json().catch(() => null)) as { accountId?: string; threadId?: string } | null;
    const accountId = body?.accountId || "bot-tro-ly-jay";
    const threadId = body?.threadId || "";
    if (!threadId) return c.json({ ok: false, error: "Thiếu threadId" }, 400);
    const job = getJob(accountId, threadId, id);
    if (!job) return c.json({ ok: false, error: "Không tìm thấy lịch hẹn" }, 404);
    if (hasRunningRun(id)) return c.json({ ok: false, error: "Lịch hẹn đang chạy, thử lại sau ít phút" }, 409);
    const run = await runScheduledJobTrial(job);
    return c.json({ ok: true, run: run ?? null });
  })

  .delete("/api/bot-schedules/:id", (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const id = c.req.param("id");
    const accountId = c.req.query("accountId") || "bot-tro-ly-jay";
    const threadId = c.req.query("threadId") || "";
    if (!threadId) return c.json({ ok: false, error: "Thiếu threadId" }, 400);
    if (!deleteJob(accountId, threadId, id)) return c.json({ ok: false, error: "Không tìm thấy lịch hẹn" }, 404);
    return c.json({ ok: true });
  })

  // --- QUẢN LÝ & ĐĂNG NHẬP QR TÀI KHOẢN ZALO CÁ NHÂN NGAY TRÊN PORTAL (CHỈ QUYỀN ADMIN) ---
  .post("/api/personal-zalo/qr-start", (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền lấy QR kết nối" }, 403);
    }
    let acc = listAccounts().find((a) => a.loai === "ca_nhan");
    if (!acc) {
      const id = getAccount("zalo-ca-nhan") ? `zalo-ca-nhan-${Date.now()}` : "zalo-ca-nhan";
      acc = createAccount({ id, label: "Zalo Cá Nhân", agentId: "tro-ly-nhac-viec" });
      acc =
        updateAccount(acc.id, {
          enabled: true,
          respondToGroups: true,
          groupRequireMention: true,
          groupPassiveListen: true,
          allowlist: { mode: "all", userIds: [] },
        }) ?? acc;
    } else if (!acc.enabled) {
      acc = updateAccount(acc.id, { enabled: true }) ?? acc;
    }
    startQrLogin(acc.id);
    return c.json({ ok: true, accountId: acc.id, ...getQrLoginStatus(acc.id) });
  })

  .get("/api/personal-zalo/qr-status", (c) => {
    const acc = listAccounts().find((a) => a.loai === "ca_nhan");
    const active = findActivePersonalAccount();
    if (!acc) {
      return c.json({
        ok: true,
        status: active ? "success" : "idle",
        personalAccount: active
          ? { accountId: active.accountId, name: active.name, connected: true }
          : { connected: false },
      });
    }
    return c.json({
      ok: true,
      accountId: acc.id,
      ...getQrLoginStatus(acc.id),
      personalAccount: active
        ? { accountId: active.accountId, name: active.name, connected: true }
        : { connected: false },
    });
  })

  .post("/api/personal-zalo/disconnect", (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền thao tác" }, 403);
    }
    const acc = listAccounts().find((a) => a.loai === "ca_nhan");
    if (acc) {
      stopAccount(acc.id);
    }
    return c.json({ ok: true });
  })

  // --- QUẢN LÝ & ĐIỀU CHỈNH ZALO BOT (CHỈ QUYỀN ADMIN) ---
  .get("/api/admin/zalo-bots", (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền truy cập" }, 403);
    }
    const bots = listAccounts()
      .filter((a) => a.loai === "bot")
      .map((a) => ({
        id: a.id,
        label: a.label,
        enabled: a.enabled,
        running: isAccountRunning(a.id),
        coBotToken: a.coBotToken,
        respondToGroups: a.respondToGroups,
        groupRequireMention: a.groupRequireMention,
        groupPassiveListen: a.groupPassiveListen,
        typingIndicatorEnabled: a.typingIndicatorEnabled,
      }));
    return c.json({ ok: true, bots });
  })

  .post("/api/admin/zalo-bots/update", async (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền điều chỉnh Bot" }, 403);
    }
    const body = await c.req.json<{
      id: string;
      label?: string;
      enabled?: boolean;
      respondToGroups?: boolean;
      groupRequireMention?: boolean;
      groupPassiveListen?: boolean;
      typingIndicatorEnabled?: boolean;
      botToken?: string;
    }>();
    if (!body.id || !getAccount(body.id)) {
      return c.json({ ok: false, error: "Không tìm thấy tài khoản Bot" }, 404);
    }

    if (body.botToken && body.botToken.trim()) {
      const cleanToken = body.botToken.trim();
      try {
        await taoZaloBotClient({ token: cleanToken }).getMe();
      } catch (err: any) {
        return c.json({ ok: false, error: `Token Zalo Bot không hợp lệ: ${err?.message || err}` }, 400);
      }
      datBotToken(body.id, cleanToken);
    }

    const updated = updateAccount(body.id, {
      ...(body.label !== undefined && body.label.trim() ? { label: body.label.trim() } : {}),
      ...(body.enabled !== undefined ? { enabled: Boolean(body.enabled) } : {}),
      ...(body.respondToGroups !== undefined ? { respondToGroups: Boolean(body.respondToGroups) } : {}),
      ...(body.groupRequireMention !== undefined ? { groupRequireMention: Boolean(body.groupRequireMention) } : {}),
      ...(body.groupPassiveListen !== undefined ? { groupPassiveListen: Boolean(body.groupPassiveListen) } : {}),
      ...(body.typingIndicatorEnabled !== undefined ? { typingIndicatorEnabled: Boolean(body.typingIndicatorEnabled) } : {}),
    });

    if (updated?.enabled) {
      stopAccount(updated.id);
      await startAccount(updated.id).catch(() => {});
    } else if (updated) {
      stopAccount(updated.id);
    }

    return c.json({
      ok: true,
      bot: updated
        ? {
            id: updated.id,
            label: updated.label,
            enabled: updated.enabled,
            running: isAccountRunning(updated.id),
            coBotToken: updated.coBotToken,
            respondToGroups: updated.respondToGroups,
            groupRequireMention: updated.groupRequireMention,
            groupPassiveListen: updated.groupPassiveListen,
            typingIndicatorEnabled: updated.typingIndicatorEnabled,
          }
        : null,
    });
  })

  .post("/api/admin/zalo-bots/create", async (c) => {
    if (!checkPortalAdminPin(c)) {
      return c.json({ ok: false, error: "Chỉ Quản trị viên (Admin) mới có quyền thêm Bot" }, 403);
    }
    const body = await c.req.json<{ label?: string; botToken?: string }>();
    const cleanLabel = (body.label || "").trim();
    const cleanToken = (body.botToken || "").trim();
    if (!cleanLabel || !cleanToken) {
      return c.json({ ok: false, error: "Cần nhập đủ Tên Bot và Token Zalo Bot" }, 400);
    }
    try {
      await taoZaloBotClient({ token: cleanToken }).getMe();
    } catch (err: any) {
      return c.json({ ok: false, error: `Token Zalo Bot không hợp lệ: ${err?.message || err}` }, 400);
    }

    const baseSlug = cleanLabel
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    let id = baseSlug ? (baseSlug.startsWith("bot-") ? baseSlug : `bot-${baseSlug}`) : `bot-${Date.now()}`;
    if (getAccount(id)) {
      id = `${id}-${Date.now().toString().slice(-4)}`;
    }

    createAccount({ id, label: cleanLabel, agentId: "tro-ly-nhac-viec" });
    datLoaiKenh(id, "bot");
    datBotToken(id, cleanToken);
    updateAccount(id, {
      enabled: true,
      respondToGroups: true,
      groupRequireMention: true,
      groupPassiveListen: true,
      allowlist: { mode: "all", userIds: [] },
    });
    await startAccount(id).catch(() => {});
    return c.json({ ok: true, id });
  });

