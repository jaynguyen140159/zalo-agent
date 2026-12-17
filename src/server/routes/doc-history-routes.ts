// Nhật ký chứng từ đã in / đã tải về: chỉ ghi ai, lúc nào, loại gì, tên file. Gắn vào portalRoutes tại /api/doc-history.
import { Hono } from "hono";
import { db } from "../../conversation/database.js";
import { getPortalSessionUser } from "./portal-auth.js";

const ACTIONS = ["print", "pdf", "word", "excel"];
const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 200) : "");
const id = (value: unknown) => Number(value) || null;

export const docHistoryRoutes = new Hono()
  .get("/", (c) => {
    const column = c.req.query("vendor_id") ? "vendor_id" : "project_id";
    const rows = db
      .prepare(`SELECT id, doc_type, action, file_name, user_name, created_at FROM pm_doc_history WHERE ${column} = ? ORDER BY id DESC LIMIT 200`)
      .all(Number(c.req.query(column)) || 0);
    return c.json({ ok: true, rows });
  })
  .post("/", async (c) => {
    const body = await c.req.json<Record<string, unknown>>();
    const action = text(body.action);
    const docType = text(body.doc_type);
    const projectId = id(body.project_id);
    const vendorId = id(body.vendor_id);
    if (!ACTIONS.includes(action) || !docType || (!projectId && !vendorId)) return c.json({ ok: false, error: "Thiếu thông tin chứng từ" }, 400);
    db.prepare("INSERT INTO pm_doc_history (project_id, vendor_id, doc_type, action, file_name, user_name) VALUES (?, ?, ?, ?, ?, ?)").run(
      projectId,
      vendorId,
      docType,
      action,
      text(body.file_name),
      getPortalSessionUser(c)?.displayName ?? "",
    );
    return c.json({ ok: true });
  });
