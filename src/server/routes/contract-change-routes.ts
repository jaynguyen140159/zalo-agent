// Cập nhật sản phẩm trước/sau khi ký (có lịch sử) và Phụ lục đi theo mã hợp đồng của khách hàng, NCC, freelancer.
import { Hono } from "hono";
import { db } from "../../conversation/database.js";
import { getPortalSessionUser } from "./portal-auth.js";

type RevenueRow = { id: number; set_name: string; unit: string; quantity: number; unit_price_excl_vat: number; discount_percent: number | null; notes: string };
type Contract = { key: string; code: string; label: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

const revenueRows = (projectId: number) =>
  db.prepare("SELECT * FROM pm_project_revenues WHERE project_id = ? ORDER BY id").all(projectId) as RevenueRow[];

const projectContracts = (customerId: number, projectId: number) =>
  (
    db
      .prepare(
        "SELECT id, name, contract_code FROM pm_projects WHERE (customer_id = ? AND ? > 0) OR id = ? ORDER BY id",
      )
      .all(customerId, customerId, projectId) as Array<{ id: number; name: string; contract_code: string }>
  ).map((p) => ({ key: `p:${p.id}`, code: text(p.contract_code), label: p.name }));

const orderContracts = (vendorId: number) =>
  (
    db.prepare("SELECT id, code, title FROM pm_orders WHERE vendor_id = ? ORDER BY id").all(vendorId) as Array<{
      id: number;
      code: string;
      title: string;
    }>
  ).map((o) => ({ key: `o:${o.id}`, code: text(o.code), label: text(o.title) }));

function listAppendices(key: string) {
  const rows = db.prepare("SELECT * FROM pm_appendices WHERE contract_key = ? ORDER BY appendix_no").all(key) as Array<
    Record<string, unknown>
  >;
  return rows.map(({ items_json, ...row }) => ({ ...row, items: JSON.parse(String(items_json)) }));
}

// Danh mục hiện tại của hợp đồng (đã trừ chiết khấu từng dòng), dùng cho phụ lục và biên bản thanh lý
function currentItems(key: string): Array<Record<string, unknown>> {
  const id = Number(key.slice(2));
  return key[0] === "p"
    ? db
        .prepare(
          `SELECT set_name AS name, unit, quantity, ROUND(unit_price_excl_vat * (1 - COALESCE(discount_percent, 0) / 100.0)) AS unit_price,
             vat_percent AS vat_rate, notes FROM pm_project_revenues WHERE project_id = ? ORDER BY id`,
        )
        .all(id)
    : db
        .prepare("SELECT name, unit, quantity, unit_price, vat_rate, COALESCE(spec, '') AS notes FROM pm_order_items WHERE order_id = ? ORDER BY id")
        .all(id);
}

const LIQUIDATED = "Đã thanh lý";
const setStage = (key: string, stage: string) =>
  db.prepare(key[0] === "p" ? "UPDATE pm_projects SET order_stage = ? WHERE id = ?" : "UPDATE pm_orders SET order_stage = ? WHERE id = ?").run(
    stage,
    Number(key.slice(2)),
  );

// Bên mua (khách), ngày ký và các thay đổi chưa đưa vào phụ lục nào, để phụ lục được điền sẵn và kiểm tra thiếu sót
function contractDetails(key: string) {
  const [kind, id] = [key[0], Number(key.slice(2))];
  let party: Record<string, string> | null = null;
  let signed = "";
  if (kind === "p") {
    const q = db.prepare("SELECT * FROM pm_quotations WHERE project_id = ?").get(id) as Record<string, string> | undefined;
    party = {
      name: text(q?.customer_name),
      address: text(q?.customer_address),
      tax_code: text(q?.customer_tax_code),
      phone: text(q?.contact_phone),
      representative: text(q?.contact_name),
      position: text(q?.contact_position),
      bank_account: text(q?.customer_bank_account),
      bank_name: text(q?.customer_bank_name),
    };
    signed = text(q?.contract_date);
  } else {
    signed = text((db.prepare("SELECT order_date FROM pm_orders WHERE id = ?").get(id) as { order_date: string } | undefined)?.order_date);
  }
  const last = db.prepare("SELECT MAX(created_at) AS t FROM pm_appendices WHERE contract_key = ?").get(key) as { t: string | null };
  const revisions = db
    .prepare("SELECT changes_json FROM pm_product_revisions WHERE scope_key = ? AND created_at > ? ORDER BY revision_no")
    .all(key, last.t ?? "") as Array<{ changes_json: string }>;
  const pending = revisions.flatMap((r) =>
    (JSON.parse(r.changes_json) as Array<{ name: string; fields: Array<{ label: string; from: string; to: string }> }>).map(
      (ch) => `- ${ch.name}: ${ch.fields.map((f) => `${f.label} ${f.from || "(trống)"} → ${f.to || "(trống)"}`).join("; ")}`,
    ),
  );
  const liquidation = db.prepare("SELECT * FROM pm_liquidations WHERE contract_key = ?").get(key) ?? null;
  return { party, signed, pending: pending.join("\n"), items: currentItems(key), liquidation };
}

type Line = { id: number; name: string; unit: string; quantity: number; price: number; discount: number; notes: string };
const FIELDS: Array<[keyof Line, string]> = [
  ["name", "Tên"],
  ["quantity", "Số lượng"],
  ["unit", "ĐVT"],
  ["price", "Đơn giá"],
  ["discount", "Chiết khấu (%)"],
  ["notes", "Quy cách"],
];

// Dòng sản phẩm của dự án khách hàng (bảng doanh thu) và của đơn NCC/freelancer đều sửa qua cùng một luồng
const adapters = {
  p: {
    load: (id: number): Line[] =>
      revenueRows(id).map((r) => ({
        id: r.id,
        name: r.set_name,
        unit: r.unit,
        quantity: r.quantity,
        price: r.unit_price_excl_vat,
        discount: Number(r.discount_percent) || 0,
        notes: r.notes,
      })),
    minQuantity: () => 1,
    save: (l: Line) =>
      db
        .prepare("UPDATE pm_project_revenues SET set_name = ?, unit = ?, quantity = ?, unit_price_excl_vat = ?, discount_percent = ?, notes = ? WHERE id = ?")
        .run(l.name, l.unit, l.quantity, l.price, l.discount, l.notes, l.id),
  },
  o: {
    load: (id: number): Line[] =>
      (
        db.prepare("SELECT * FROM pm_order_items WHERE order_id = ? ORDER BY id").all(id) as Array<
          Record<string, string | number>
        >
      ).map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        unit: String(r.unit),
        quantity: Number(r.quantity),
        price: Number(r.unit_price),
        discount: 0,
        notes: String(r.spec ?? ""),
      })),
    // Không cho giảm số lượng thấp hơn phần đã giao / đã nghiệm thu
    minQuantity: (lineId: number) =>
      Number(
        (
          db.prepare("SELECT COALESCE(SUM(quantity), 0) AS d FROM pm_delivery_items WHERE item_id = ?").get(lineId) as {
            d: number;
          }
        ).d,
      ),
    save: (l: Line) =>
      db
        .prepare("UPDATE pm_order_items SET name = ?, unit = ?, quantity = ?, unit_price = ?, spec = ? WHERE id = ?")
        .run(l.name, l.unit, l.quantity, l.price, l.notes, l.id),
  },
};

function scopeOf(source: { project_id?: unknown; order_id?: unknown }) {
  const orderId = Number(source.order_id) || 0;
  return orderId ? { kind: "o" as const, id: orderId } : { kind: "p" as const, id: Number(source.project_id) || 0 };
}

export const contractChangeRoutes = new Hono()
  .get("/revisions", (c) => {
    const { kind, id } = scopeOf({ project_id: c.req.query("project_id"), order_id: c.req.query("order_id") });
    const rows = db
      .prepare("SELECT * FROM pm_product_revisions WHERE scope_key = ? ORDER BY revision_no DESC")
      .all(`${kind}:${id}`) as Array<Record<string, unknown>>;
    return c.json({
      ok: true,
      revisions: rows.map(({ changes_json, items_json, ...row }) => ({
        ...row,
        changes: JSON.parse(String(changes_json)),
        items: JSON.parse(String(items_json || "[]")),
      })),
    });
  })

  .post("/products", async (c) => {
    const body = await c.req.json<{
      project_id?: number;
      order_id?: number;
      reason?: string;
      items?: Array<Partial<Line>>;
    }>();
    const { kind, id } = scopeOf(body);
    const adapter = adapters[kind];
    const current = adapter.load(id);
    const changes: Array<{ name: string; fields: Array<{ label: string; from: string; to: string }> }> = [];
    const updates: Line[] = [];
    for (const input of body.items ?? []) {
      const old = current.find((r) => r.id === Number(input.id));
      if (!old) return c.json({ ok: false, error: "Có dòng sản phẩm không còn tồn tại, hãy mở lại" }, 400);
      const next: Line = {
        id: old.id,
        name: text(input.name),
        unit: text(input.unit) || old.unit,
        quantity: Number(input.quantity),
        price: Number(input.price),
        discount: kind === "p" ? Math.min(100, Math.max(0, Math.round((Number(input.discount) || 0) * 10000) / 10000)) : 0,
        notes: text(input.notes),
      };
      if (!next.name || !(next.quantity > 0) || !(next.price >= 0)) {
        return c.json({ ok: false, error: "Cần tên sản phẩm, số lượng lớn hơn 0 và đơn giá không âm" }, 400);
      }
      const min = adapter.minQuantity(old.id);
      if (next.quantity < Math.max(min, kind === "p" ? 1 : 0)) {
        return c.json({ ok: false, error: `${old.name}: số lượng không được thấp hơn ${min} (đã giao/nghiệm thu)` }, 400);
      }
      const fields = FIELDS.filter(([f]) => (f !== "discount" || kind === "p") && String(old[f] ?? "") !== String(next[f])).map(([f, label]) => ({
        label,
        from: String(old[f] ?? ""),
        to: String(next[f]),
      }));
      if (fields.length) {
        changes.push({ name: old.name, fields });
        updates.push(next);
      }
    }
    if (!updates.length) return c.json({ ok: false, error: "Chưa có thay đổi nào" }, 400);

    for (const line of updates) adapter.save(line);
    // Chụp danh mục sau chỉnh sửa để ảnh xác nhận của lần này không đổi khi sửa tiếp
    const snapshot = adapter.load(id).map((l) => ({
      name: l.name,
      unit: l.unit,
      quantity: l.quantity,
      unit_price: Math.round(l.price * (1 - l.discount / 100)),
      notes: l.notes,
    }));
    const key = `${kind}:${id}`;
    db.prepare(
      `INSERT INTO pm_product_revisions (scope_key, revision_no, reason, changes_json, items_json, user_name)
       VALUES (?, (SELECT COALESCE(MAX(revision_no), 0) + 1 FROM pm_product_revisions WHERE scope_key = ?), ?, ?, ?, ?)`,
    ).run(
      key,
      key,
      text(body.reason),
      JSON.stringify(changes),
      JSON.stringify(snapshot),
      getPortalSessionUser(c)?.displayName ?? "",
    );
    return c.json({ ok: true });
  })

  // Mọi hợp đồng của cùng một khách hàng (theo dự án) hoặc cùng một NCC/freelancer (theo đơn), kèm phụ lục
  .get("/contracts", (c) => {
    const vendorId = Number(c.req.query("vendor_id")) || 0;
    const projectId = Number(c.req.query("project_id")) || 0;
    let customerId = Number(c.req.query("customer_id")) || 0;
    if (projectId) {
      const p = db.prepare("SELECT customer_id FROM pm_projects WHERE id = ?").get(projectId) as
        | { customer_id: number | null }
        | undefined;
      customerId = Number(p?.customer_id) || 0;
    }
    const contracts: Contract[] = vendorId ? orderContracts(vendorId) : projectContracts(customerId, projectId);
    return c.json({ ok: true, contracts: contracts.map((x) => ({ ...x, ...contractDetails(x.key), appendices: listAppendices(x.key) })) });
  })

  .post("/appendices", async (c) => {
    const body = await c.req.json<{ contract_key?: string; sign_date?: string; content?: string }>();
    const match = /^([po]):(\d+)$/.exec(text(body.contract_key));
    if (!match) return c.json({ ok: false, error: "Hãy chọn hợp đồng" }, 400);
    const [key, kind, id] = [match[0], match[1], Number(match[2])];
    const source = db
      .prepare(kind === "p" ? "SELECT contract_code AS code FROM pm_projects WHERE id = ?" : "SELECT code FROM pm_orders WHERE id = ?")
      .get(id) as { code: string } | undefined;
    if (!text(source?.code)) return c.json({ ok: false, error: "Hợp đồng này chưa có mã, hãy nhập mã hợp đồng trước" }, 400);
    if (!text(body.content)) return c.json({ ok: false, error: "Hãy ghi nội dung thay đổi của phụ lục" }, 400);

    // Chụp lại danh mục tại thời điểm lập: sửa sản phẩm sau đó không làm đổi phụ lục đã lập
    const items = currentItems(key);
    if (!items.length) return c.json({ ok: false, error: "Hợp đồng này chưa có sản phẩm nào để đưa vào phụ lục" }, 400);
    const row = db
      .prepare(
        `INSERT INTO pm_appendices (contract_key, appendix_no, sign_date, content, items_json)
         VALUES (?, (SELECT COALESCE(MAX(appendix_no), 0) + 1 FROM pm_appendices WHERE contract_key = ?), ?, ?, ?) RETURNING id`,
      )
      .get(key, key, text(body.sign_date), text(body.content), JSON.stringify(items)) as { id: number };
    return c.json({ ok: true, id: row.id });
  })

  // Thanh lý hợp đồng: lưu ngày + số tiền đã thanh toán, đưa đơn sang tình trạng "Đã thanh lý"
  .post("/liquidations", async (c) => {
    const body = await c.req.json<{ contract_key?: string; liquidation_date?: string; paid_amount?: number; notes?: string }>();
    const match = /^([po]):(\d+)$/.exec(text(body.contract_key));
    if (!match) return c.json({ ok: false, error: "Hãy chọn hợp đồng" }, 400);
    const key = match[0];
    const source = db
      .prepare(key[0] === "p" ? "SELECT contract_code AS code FROM pm_projects WHERE id = ?" : "SELECT code FROM pm_orders WHERE id = ?")
      .get(Number(match[2])) as { code: string } | undefined;
    if (!text(source?.code)) return c.json({ ok: false, error: "Hợp đồng này chưa có mã, hãy nhập mã hợp đồng trước" }, 400);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text(body.liquidation_date))) return c.json({ ok: false, error: "Hãy chọn ngày thanh lý" }, 400);
    const paid = Number(body.paid_amount);
    if (!(paid >= 0)) return c.json({ ok: false, error: "Số tiền đã thanh toán không hợp lệ" }, 400);
    if (!currentItems(key).length) return c.json({ ok: false, error: "Hợp đồng này chưa có sản phẩm nào" }, 400);
    db.prepare(
      `INSERT INTO pm_liquidations (contract_key, liquidation_date, paid_amount, notes) VALUES (?, ?, ?, ?)
       ON CONFLICT(contract_key) DO UPDATE SET liquidation_date = excluded.liquidation_date,
         paid_amount = excluded.paid_amount, notes = excluded.notes`,
    ).run(key, text(body.liquidation_date), paid, text(body.notes));
    setStage(key, LIQUIDATED);
    return c.json({ ok: true });
  })

  .delete("/liquidations", (c) => {
    const key = text(c.req.query("contract_key"));
    if (!/^[po]:\d+$/.test(key)) return c.json({ ok: false, error: "Hãy chọn hợp đồng" }, 400);
    db.prepare("DELETE FROM pm_liquidations WHERE contract_key = ?").run(key);
    setStage(key, "Nghiệm thu");
    return c.json({ ok: true });
  })

  .delete("/appendices/:id", (c) => {
    db.prepare("DELETE FROM pm_appendices WHERE id = ?").run(Number(c.req.param("id")));
    return c.json({ ok: true });
  });
