// API hồ sơ Nhà cung cấp / Freelancer và giấy tờ đính kèm. Được gắn vào portalRoutes tại /api/vendors.
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Hono } from "hono";
import { dataDir } from "../../config/env.js";
import { db } from "../../conversation/database.js";
import { paymentFromAmount, paymentFromPercent } from "./cost-payment.js";

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const FILE_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
const DOC_TYPES = ["purchase_order", "contract", "delivery", "stock_out", "acceptance", "invoice", "legal", "cccd_front", "cccd_back", "other"];
const STATUSES = ["draft", "sent", "signed"];
// Bước của giấy tờ trong dự án = tình trạng đơn của dự án lúc tải lên (có thể sửa lại)
const STEPS = ["Báo giá", "Đang chỉnh sửa", "Đã ký hợp đồng", "Nghiệm thu", "Đã thanh lý"];
const stepOf = (vendorId: number, projectId: number | null) =>
  projectId
    ? ((db.prepare("SELECT COALESCE(order_stage, 'Báo giá') AS s FROM pm_orders WHERE vendor_id = ? AND project_id = ? ORDER BY id DESC LIMIT 1").get(vendorId, projectId) as { s: string } | undefined)?.s ?? "")
    : "";
const TEXT_FIELDS = [
  "tax_code",
  "id_number",
  "id_issued_date",
  "id_issued_place",
  "address",
  "representative",
  "authorization_note",
  "position",
  "phone",
  "email",
  "bank_account",
  "bank_name",
  "bank_holder",
  "notes",
] as const;

type VendorRow = { id: number; name: string; partner_type: string } & Record<string, unknown>;
type FileRow = { id: number; vendor_id: number; file_name: string; stored_name: string };

const fileDir = () => path.join(dataDir, "vendor-files");
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const partnerType = (value: unknown) => (value === "freelancer" ? "freelancer" : "supplier");
const findVendor = (id: string) =>
  db.prepare("SELECT * FROM pm_vendors WHERE id = ?").get(Number(id)) as VendorRow | undefined;
const findFile = (vendorId: string, fileId: string) =>
  db.prepare("SELECT * FROM pm_vendor_files WHERE id = ? AND vendor_id = ?").get(Number(fileId), Number(vendorId)) as
    | FileRow
    | undefined;
const nameTaken = (name: string, exceptId = 0) =>
  (db.prepare("SELECT id, name FROM pm_vendors").all() as Array<{ id: number; name: string }>).some(
    (v) => v.id !== exceptId && v.name.toLocaleLowerCase("vi") === name.toLocaleLowerCase("vi"),
  );

export const vendorRoutes = new Hono()
  .get("/", (c) => {
    const vendors = db
      .prepare(
        `SELECT v.*,
           (SELECT COUNT(*) FROM pm_vendor_files f WHERE f.vendor_id = v.id) AS file_count,
           (SELECT COUNT(*) FROM pm_project_costs x WHERE trim(x.vendor_name) = v.name) AS cost_count,
           (SELECT COALESCE(SUM(x.cost_amount * MAX(1, x.quantity)), 0) FROM pm_project_costs x WHERE trim(x.vendor_name) = v.name) AS cost_total
         FROM pm_vendors v ORDER BY v.name ASC`,
      )
      .all();
    // Tên đang gõ tay trong chi phí nhưng chưa thuộc hồ sơ nào
    const unlinked = db
      .prepare(
        `SELECT trim(vendor_name) AS name, COUNT(*) AS cost_count, COALESCE(SUM(cost_amount * MAX(1, quantity)), 0) AS cost_total
         FROM pm_project_costs
         WHERE trim(vendor_name) != '' AND trim(vendor_name) NOT IN (SELECT name FROM pm_vendors)
         GROUP BY trim(vendor_name) ORDER BY name ASC`,
      )
      .all();
    return c.json({ ok: true, vendors, unlinked });
  })

  .get("/:id", (c) => {
    const vendor = findVendor(c.req.param("id"));
    if (!vendor) return c.json({ ok: false, error: "Không tìm thấy đối tác" }, 404);
    const files = db
      .prepare(
        "SELECT id, cost_id, project_id, COALESCE(step, '') AS step, doc_type, status, file_name, file_size, created_at FROM pm_vendor_files WHERE vendor_id = ? ORDER BY id DESC",
      )
      .all(vendor.id);
    const costs = db
      .prepare(
        `SELECT x.id, x.item_name, x.cost_amount * MAX(1, x.quantity) AS cost_amount, x.quantity, x.unit, x.payment_status, x.project_id, COALESCE(x.paid_percent, 0) AS paid_percent, x.paid_amount, p.name AS project_name
         FROM pm_project_costs x LEFT JOIN pm_projects p ON p.id = x.project_id
         WHERE trim(x.vendor_name) = ? ORDER BY x.id DESC`,
      )
      .all(vendor.name);
    return c.json({ ok: true, vendor, files, costs });
  })

  .post("/", async (c) => {
    const body = await c.req.json<Record<string, unknown>>();
    const name = text(body.name);
    if (!name) return c.json({ ok: false, error: "Vui lòng nhập tên nhà cung cấp / freelancer" }, 400);
    if (nameTaken(name)) return c.json({ ok: false, error: "Đã có hồ sơ trùng tên này" }, 409);
    const row = db
      .prepare(
        `INSERT INTO pm_vendors (partner_type, name, ${TEXT_FIELDS.join(", ")})
         VALUES (?, ?, ${TEXT_FIELDS.map(() => "?").join(", ")}) RETURNING id`,
      )
      .get(partnerType(body.partner_type), name, ...TEXT_FIELDS.map((f) => text(body[f]))) as { id: number };
    return c.json({ ok: true, id: row.id });
  })

  .patch("/:id", async (c) => {
    const vendor = findVendor(c.req.param("id"));
    if (!vendor) return c.json({ ok: false, error: "Không tìm thấy đối tác" }, 404);
    const body = await c.req.json<Record<string, unknown>>();
    const name = body.name === undefined ? vendor.name : text(body.name) || vendor.name;
    if (nameTaken(name, vendor.id)) return c.json({ ok: false, error: "Đã có hồ sơ trùng tên này" }, 409);
    const type = body.partner_type === undefined ? vendor.partner_type : partnerType(body.partner_type);
    db.prepare(
      `UPDATE pm_vendors SET partner_type = ?, name = ?, ${TEXT_FIELDS.map((f) => `${f} = ?`).join(", ")},
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`,
    ).run(
      type,
      name,
      ...TEXT_FIELDS.map((f) => (body[f] === undefined ? String(vendor[f] ?? "") : text(body[f]))),
      vendor.id,
    );
    // Đổi tên hồ sơ thì các dòng chi phí đi theo
    if (name !== vendor.name) {
      db.prepare("UPDATE pm_project_costs SET vendor_name = ? WHERE trim(vendor_name) = ?").run(name, vendor.name);
    }
    return c.json({ ok: true });
  })

  // Gộp một tên gõ tay trong chi phí vào hồ sơ này
  // Sửa tổng chi phí của một khoản chi (lưu lại thành đơn giá = tổng / số lượng)
  .patch("/:id/costs/:costId/amount", async (c) => {
    const vendor = findVendor(c.req.param("id"));
    if (!vendor) return c.json({ ok: false, error: "Không tìm thấy đối tác" }, 404);
    const body = await c.req.json<{ total?: number }>();
    const total = Number(body.total);
    if (!Number.isFinite(total) || total < 0) return c.json({ ok: false, error: "Chi phí không hợp lệ" }, 400);
    const res = db
      .prepare("UPDATE pm_project_costs SET cost_amount = ? / MAX(1, quantity) WHERE id = ? AND trim(vendor_name) = ?")
      .run(total, Number(c.req.param("costId")), vendor.name);
    if (!res.changes) return c.json({ ok: false, error: "Không tìm thấy khoản chi" }, 404);
    return c.json({ ok: true });
  })

  // Cập nhật % đã thanh toán của một khoản chi thuộc đối tác này
  .patch("/:id/costs/:costId/payment", async (c) => {
    const vendor = findVendor(c.req.param("id"));
    if (!vendor) return c.json({ ok: false, error: "Không tìm thấy đối tác" }, 404);
    const body = await c.req.json<{ paid_percent?: number; paid_amount?: number }>();
    const costId = Number(c.req.param("costId"));
    let pay: { percent: number; status: string; amount: number | null };
    if (body.paid_amount !== undefined && body.paid_amount !== null) {
      const amount = Number(body.paid_amount);
      if (!Number.isFinite(amount) || amount < 0) return c.json({ ok: false, error: "Số tiền đã trả không hợp lệ" }, 400);
      const cost = db
        .prepare("SELECT cost_amount * MAX(1, quantity) AS line FROM pm_project_costs WHERE id = ? AND trim(vendor_name) = ?")
        .get(costId, vendor.name) as { line: number } | undefined;
      if (!cost) return c.json({ ok: false, error: "Không tìm thấy khoản chi" }, 404);
      pay = paymentFromAmount(amount, Number(cost.line));
    } else {
      const pct = Number(body.paid_percent);
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) return c.json({ ok: false, error: "% thanh toán phải từ 0 đến 100" }, 400);
      pay = { ...paymentFromPercent(pct), amount: null };
    }
    const res = db
      .prepare("UPDATE pm_project_costs SET paid_percent = ?, paid_amount = ?, payment_status = ? WHERE id = ? AND trim(vendor_name) = ?")
      .run(pay.percent, pay.amount, pay.status, costId, vendor.name);
    if (!res.changes) return c.json({ ok: false, error: "Không tìm thấy khoản chi" }, 404);
    return c.json({ ok: true, ...pay });
  })

  .post("/:id/link-name", async (c) => {
    const vendor = findVendor(c.req.param("id"));
    if (!vendor) return c.json({ ok: false, error: "Không tìm thấy đối tác" }, 404);
    const alias = text((await c.req.json<{ name?: string }>()).name);
    if (!alias) return c.json({ ok: false, error: "Thiếu tên cần gộp" }, 400);
    const result = db.prepare("UPDATE pm_project_costs SET vendor_name = ? WHERE trim(vendor_name) = ?").run(vendor.name, alias);
    return c.json({ ok: true, updated: Number(result.changes) });
  })

  .delete("/:id", (c) => {
    const vendor = findVendor(c.req.param("id"));
    if (!vendor) return c.json({ ok: false, error: "Không tìm thấy đối tác" }, 404);
    if (db.prepare("SELECT 1 FROM pm_orders WHERE vendor_id = ?").get(vendor.id)) {
      return c.json({ ok: false, error: "Đối tác còn đơn đặt hàng, hãy xoá đơn trước" }, 409);
    }
    const files = db.prepare("SELECT stored_name FROM pm_vendor_files WHERE vendor_id = ?").all(vendor.id) as FileRow[];
    for (const file of files) fs.rmSync(path.join(fileDir(), file.stored_name), { force: true });
    db.prepare("DELETE FROM pm_vendor_files WHERE vendor_id = ?").run(vendor.id);
    db.prepare("DELETE FROM pm_vendors WHERE id = ?").run(vendor.id);
    return c.json({ ok: true });
  })

  .post("/:id/files", async (c) => {
    const vendor = findVendor(c.req.param("id"));
    if (!vendor) return c.json({ ok: false, error: "Không tìm thấy đối tác" }, 404);
    if (Number(c.req.header("content-length") || 0) > MAX_FILE_BYTES + 64 * 1024) {
      return c.json({ ok: false, error: "File vượt quá 15MB" }, 413);
    }
    const body = await c.req.parseBody();
    const file = body.file;
    if (!(file instanceof File) || file.size === 0) return c.json({ ok: false, error: "Chưa chọn file" }, 400);
    if (file.size > MAX_FILE_BYTES) return c.json({ ok: false, error: "File vượt quá 15MB" }, 413);
    const ext = path.extname(file.name).toLowerCase();
    if (!FILE_TYPES[ext]) return c.json({ ok: false, error: "Chỉ nhận PDF, ảnh, Word hoặc Excel" }, 400);
    const docType = DOC_TYPES.includes(text(body.doc_type)) ? text(body.doc_type) : "other";
    if (docType.startsWith("cccd_") && !FILE_TYPES[ext].startsWith("image/")) {
      return c.json({ ok: false, error: "Ảnh CCCD chỉ nhận JPG, PNG hoặc WEBP" }, 400);
    }
    const status = STATUSES.includes(text(body.status)) ? text(body.status) : "draft";
    const storedName = `${randomUUID()}${ext}`;
    fs.mkdirSync(fileDir(), { recursive: true });
    fs.writeFileSync(path.join(fileDir(), storedName), Buffer.from(await file.arrayBuffer()));
    const costId = Number(text(body.cost_id)) || null;
    const costProject = costId
      ? ((db.prepare("SELECT project_id FROM pm_project_costs WHERE id = ?").get(costId) as { project_id: number } | undefined)?.project_id ?? null)
      : null;
    const projectId = costProject ?? (Number(text(body.project_id)) || null);
    const step = STEPS.includes(text(body.step)) ? text(body.step) : stepOf(vendor.id, projectId);
    db.prepare(
      "INSERT INTO pm_vendor_files (vendor_id, doc_type, status, file_name, stored_name, file_size, cost_id, project_id, step) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(vendor.id, docType, status, path.basename(file.name), storedName, file.size, costId, projectId, step);
    return c.json({ ok: true });
  })

  .patch("/:id/files/:fileId", async (c) => {
    const file = findFile(c.req.param("id"), c.req.param("fileId"));
    if (!file) return c.json({ ok: false, error: "Không tìm thấy giấy tờ" }, 404);
    const body = await c.req.json<{ status?: string; step?: string }>();
    if (body.status !== undefined) {
      if (!STATUSES.includes(text(body.status))) return c.json({ ok: false, error: "Trạng thái không hợp lệ" }, 400);
      db.prepare("UPDATE pm_vendor_files SET status = ? WHERE id = ?").run(text(body.status), file.id);
    }
    if (body.step !== undefined) {
      if (text(body.step) !== "" && !STEPS.includes(text(body.step))) return c.json({ ok: false, error: "Bước không hợp lệ" }, 400);
      db.prepare("UPDATE pm_vendor_files SET step = ? WHERE id = ?").run(text(body.step), file.id);
    }
    return c.json({ ok: true });
  })

  .get("/:id/files/:fileId", (c) => {
    const file = findFile(c.req.param("id"), c.req.param("fileId"));
    const filePath = file && path.join(fileDir(), file.stored_name);
    if (!file || !filePath || !fs.existsSync(filePath)) return c.json({ ok: false, error: "Không tìm thấy file" }, 404);
    const ext = path.extname(file.stored_name);
    const disposition = ext === ".pdf" || FILE_TYPES[ext]?.startsWith("image/") ? "inline" : "attachment";
    return c.body(new Uint8Array(fs.readFileSync(filePath)), 200, {
      "Content-Type": FILE_TYPES[ext] || "application/octet-stream",
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(file.file_name)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    });
  })

  .delete("/:id/files/:fileId", (c) => {
    const file = findFile(c.req.param("id"), c.req.param("fileId"));
    if (!file) return c.json({ ok: false, error: "Không tìm thấy giấy tờ" }, 404);
    fs.rmSync(path.join(fileDir(), file.stored_name), { force: true });
    db.prepare("DELETE FROM pm_vendor_files WHERE id = ?").run(file.id);
    return c.json({ ok: true });
  });
