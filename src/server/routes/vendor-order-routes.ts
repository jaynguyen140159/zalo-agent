// Đơn đặt hàng gửi nhà cung cấp và các đợt giao. Biên bản bàn giao + phiếu xuất kho cùng đọc từ một đợt giao.
import { Hono } from "hono";
import { db } from "../../conversation/database.js";

type OrderRow = { id: number; vendor_id: number } & Record<string, unknown>;
type ItemRow = { id: number; name: string; unit: string; quantity: number; unit_price: number; vat_rate: number };
type ItemInput = { progress?: string; deliverable?: string; name?: string; unit?: string; quantity?: number; unit_price?: number; vat_rate?: number };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const num = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const round = (value: number) => Math.round(value * 1000) / 1000;
const findOrder = (id: string) => db.prepare("SELECT * FROM pm_orders WHERE id = ?").get(Number(id)) as OrderRow | undefined;
const hasDelivery = (orderId: number) => Boolean(db.prepare("SELECT 1 FROM pm_deliveries WHERE order_id = ?").get(orderId));

function loadOrder(order: OrderRow) {
  const items = db.prepare("SELECT * FROM pm_order_items WHERE order_id = ? ORDER BY id").all(order.id) as ItemRow[];
  const rows = db.prepare("SELECT * FROM pm_deliveries WHERE order_id = ? ORDER BY id").all(order.id) as Array<{
    id: number;
    delivery_date: string;
  }>;
  const deliveries = rows.map((d) => ({
    ...d,
    items: db.prepare("SELECT item_id, quantity FROM pm_delivery_items WHERE delivery_id = ?").all(d.id) as Array<{
      item_id: number;
      quantity: number;
    }>,
  }));
  const delivered = (itemId: number) =>
    round(deliveries.flatMap((d) => d.items).reduce((sum, x) => sum + (x.item_id === itemId ? x.quantity : 0), 0));
  const project = db.prepare("SELECT name FROM pm_projects WHERE id = ?").get(num(order.project_id)) as
    | { name: string }
    | undefined;
  return {
    ...order,
    project_name: project?.name ?? "",
    items: items.map((i) => ({ ...i, delivered: delivered(i.id) })),
    deliveries,
  };
}

function parseItems(input: unknown): ItemInput[] | null {
  if (!Array.isArray(input)) return null;
  const items = (input as ItemInput[]).filter((i) => text(i.name));
  const valid = items.every((i) => num(i.quantity) > 0 && num(i.unit_price) >= 0 && num(i.vat_rate) >= 0);
  return items.length > 0 && valid ? items : null;
}

function saveItems(orderId: number, items: ItemInput[]) {
  // Quy cách nhập ở "Cập nhật sản phẩm" không có trong form sửa đơn: giữ lại theo tên hàng khi ghi lại danh sách
  const specs = new Map(
    (db.prepare("SELECT name, spec FROM pm_order_items WHERE order_id = ?").all(orderId) as Array<{ name: string; spec: string | null }>).map(
      (r) => [r.name, r.spec ?? ""],
    ),
  );
  db.prepare("DELETE FROM pm_order_items WHERE order_id = ?").run(orderId);
  const insert = db.prepare(
    "INSERT INTO pm_order_items (order_id, name, unit, quantity, unit_price, vat_rate, progress, deliverable, spec) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  for (const i of items) {
    insert.run(orderId, text(i.name), text(i.unit), round(num(i.quantity)), num(i.unit_price), num(i.vat_rate), text(i.progress), text(i.deliverable), specs.get(text(i.name)) ?? "");
  }
}

const orderValues = (body: Record<string, unknown>) => [
  num(body.project_id) || null,
  text(body.code),
  text(body.order_date),
  text(body.delivery_date),
  text(body.delivery_address),
  text(body.payment_terms),
  text(body.title),
];
// Nhà cung cấp: DDH-<id>. Freelancer: số thứ tự trong năm ký, dạng 01/2026/HĐDV-KM
function autoCode(vendor: { id: number; partner_type: string }, orderId: number, orderDate: string) {
  if (vendor.partner_type !== "freelancer") return `DDH-${orderId}`;
  const suffix = `/${orderDate.slice(0, 4) || new Date().getFullYear()}/HĐDV-KM`;
  const rows = db.prepare("SELECT code FROM pm_orders WHERE code LIKE ?").all(`%${suffix}`) as Array<{ code: string }>;
  const next = Math.max(0, ...rows.map((r) => parseInt(r.code, 10) || 0)) + 1;
  return `${String(next).padStart(2, "0")}${suffix}`;
}
const ITEMS_ERROR = "Mỗi đơn cần ít nhất một mặt hàng, số lượng lớn hơn 0";

// Đơn còn là bản nháp: ở "Báo giá" và chưa có đợt giao nào
const isDraftOrder = (orderId: number) =>
  Boolean(
    db
      .prepare(
        `SELECT 1 FROM pm_orders o WHERE o.id = ? AND COALESCE(o.order_stage, 'Báo giá') = 'Báo giá'
           AND NOT EXISTS (SELECT 1 FROM pm_deliveries d WHERE d.order_id = o.id)`,
      )
      .get(orderId),
  );

type CostForOrder = { id: number; project_id: number; item_name: string; vendor_name: string; cost_amount: number; quantity: number; unit: string; vat_rate: string };
function costItem(cost: CostForOrder) {
  const rate = ["8", "10"].includes(text(cost.vat_rate)) ? Number(cost.vat_rate) : 0;
  return {
    name: text(cost.item_name),
    unit: text(cost.unit) || "cái",
    quantity: Math.max(1, num(cost.quantity)),
    unit_price: Math.round(num(cost.cost_amount) / (1 + rate / 100)),
    vat_rate: rate,
  };
}

// Khoản chi đã gắn vào đơn nháp: sửa khoản chi thì dòng trong đơn đổi theo; đổi NCC thì tách khỏi đơn cũ
function syncDraftItem(cost: CostForOrder) {
  const row = db.prepare("SELECT i.id, i.order_id, o.vendor_id FROM pm_order_items i JOIN pm_orders o ON o.id = i.order_id WHERE i.cost_id = ?").get(cost.id) as
    | { id: number; order_id: number; vendor_id: number }
    | undefined;
  if (!row || !isDraftOrder(row.order_id)) return;
  const vendor = db.prepare("SELECT name FROM pm_vendors WHERE id = ?").get(row.vendor_id) as { name: string } | undefined;
  if (!text(cost.item_name) || vendor?.name.trim() !== text(cost.vendor_name)) {
    db.prepare("DELETE FROM pm_order_items WHERE id = ?").run(row.id);
    if (!(db.prepare("SELECT 1 FROM pm_order_items WHERE order_id = ?").get(row.order_id))) db.prepare("DELETE FROM pm_orders WHERE id = ?").run(row.order_id);
    db.prepare("UPDATE pm_project_costs SET order_id = NULL, auto_order_done = 0 WHERE id = ?").run(cost.id);
    return;
  }
  const i = costItem(cost);
  db.prepare("UPDATE pm_order_items SET name = ?, unit = ?, quantity = ?, unit_price = ?, vat_rate = ? WHERE id = ?").run(i.name, i.unit, i.quantity, i.unit_price, i.vat_rate, row.id);
}

// Khoản chi có tên NCC/freelancer thì tự có hồ sơ (nếu chưa có) và tự lập đơn nháp ở giai đoạn Báo giá. Các khoản cùng
// đối tác và dự án gom vào một đơn nháp; xoá đơn đi rồi thì không tự tạo lại.
export function ensureDraftOrder(costId: number): number | null {
  const cost = db
    .prepare("SELECT id, project_id, item_name, vendor_name, cost_amount, quantity, unit, vat_rate FROM pm_project_costs WHERE id = ?")
    .get(costId) as CostForOrder | undefined;
  if (!cost) return null;
  syncDraftItem(cost);
  const fresh = db.prepare("SELECT order_id, COALESCE(auto_order_done, 0) AS done FROM pm_project_costs WHERE id = ?").get(costId) as { order_id: number | null; done: number };
  if (fresh.order_id !== null || fresh.done) return fresh.order_id;
  if (!text(cost.item_name) || !text(cost.vendor_name) || !(num(cost.cost_amount) > 0)) return null;
  let vendor = db.prepare("SELECT id, partner_type FROM pm_vendors WHERE trim(name) = ?").get(text(cost.vendor_name)) as
    | { id: number; partner_type: string }
    | undefined;
  if (!vendor) {
    const created = db.prepare("INSERT INTO pm_vendors (partner_type, name) VALUES ('supplier', ?) RETURNING id, partner_type").get(text(cost.vendor_name)) as {
      id: number;
      partner_type: string;
    };
    vendor = created;
  }
  const item = costItem(cost);
  const insert = db.prepare("INSERT INTO pm_order_items (order_id, name, unit, quantity, unit_price, vat_rate, cost_id) VALUES (?, ?, ?, ?, ?, ?, ?)");
  const open = db
    .prepare(
      `SELECT id FROM pm_orders WHERE vendor_id = ? AND project_id = ? AND COALESCE(order_stage, 'Báo giá') = 'Báo giá'
         AND NOT EXISTS (SELECT 1 FROM pm_deliveries d WHERE d.order_id = pm_orders.id) ORDER BY id DESC LIMIT 1`,
    )
    .get(vendor.id, cost.project_id) as { id: number } | undefined;
  let orderId = open?.id;
  if (!orderId) {
    const today = new Date().toISOString().slice(0, 10);
    orderId = (db.prepare("INSERT INTO pm_orders (vendor_id, project_id, order_date) VALUES (?, ?, ?) RETURNING id").get(vendor.id, cost.project_id, today) as { id: number }).id;
    db.prepare("UPDATE pm_orders SET code = ? WHERE id = ?").run(autoCode(vendor, orderId, today), orderId);
  }
  insert.run(orderId, item.name, item.unit, item.quantity, item.unit_price, item.vat_rate, cost.id);
  db.prepare("UPDATE pm_project_costs SET order_id = ?, auto_order_done = 1 WHERE id = ?").run(orderId, cost.id);
  return orderId;
}

export const vendorOrderRoutes = new Hono()
  .get("/", (c) => {
    const rows = db
      .prepare("SELECT * FROM pm_orders WHERE vendor_id = ? ORDER BY id DESC")
      .all(num(c.req.query("vendor_id"))) as OrderRow[];
    const projects = db.prepare("SELECT id, name FROM pm_projects ORDER BY id DESC").all();
    return c.json({ ok: true, orders: rows.map(loadOrder), projects });
  })

  // Tình trạng chứng từ của từng khoản chi trong một dự án
  .get("/cost-links", (c) => {
    const links = db
      .prepare(
        `SELECT x.id AS cost_id, v.id AS vendor_id, v.partner_type, o.id AS order_id, o.code AS order_code, COALESCE(o.order_stage, 'Báo giá') AS order_stage,
           (SELECT COALESCE(SUM(quantity), 0) FROM pm_order_items i WHERE i.order_id = o.id) AS ordered,
           (SELECT COALESCE(SUM(di.quantity), 0) FROM pm_delivery_items di
              JOIN pm_deliveries d ON d.id = di.delivery_id WHERE d.order_id = o.id) AS delivered,
           (SELECT COUNT(*) FROM pm_vendor_files f WHERE f.cost_id = x.id) AS file_count
         FROM pm_project_costs x
         LEFT JOIN pm_vendors v ON v.name = trim(x.vendor_name)
         LEFT JOIN pm_orders o ON o.id = x.order_id
         WHERE x.project_id = ?`,
      )
      .all(num(c.req.query("project_id")));
    return c.json({ ok: true, links });
  })

  .post("/", async (c) => {
    const body = await c.req.json<Record<string, unknown>>();
    const vendor = db.prepare("SELECT id, partner_type FROM pm_vendors WHERE id = ?").get(num(body.vendor_id)) as
      | { id: number; partner_type: string }
      | undefined;
    if (!vendor) return c.json({ ok: false, error: "Không tìm thấy nhà cung cấp" }, 404);
    const items = parseItems(body.items);
    if (!items) return c.json({ ok: false, error: ITEMS_ERROR }, 400);
    const row = db
      .prepare(
        `INSERT INTO pm_orders (vendor_id, project_id, code, order_date, delivery_date, delivery_address, payment_terms, title)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .get(vendor.id, ...orderValues(body)) as { id: number };
    saveItems(row.id, items);
    // Nối các khoản chi nguồn với đơn (chỉ khoản đúng tên nhà cung cấp và chưa thuộc đơn nào)
    const link = db.prepare(
      `UPDATE pm_project_costs SET order_id = ?
       WHERE id = ? AND order_id IS NULL AND trim(vendor_name) = (SELECT name FROM pm_vendors WHERE id = ?)`,
    );
    for (const costId of Array.isArray(body.cost_ids) ? body.cost_ids : []) link.run(row.id, num(costId), vendor.id);
    if (!text(body.code)) db.prepare("UPDATE pm_orders SET code = ? WHERE id = ?").run(autoCode(vendor, row.id, text(body.order_date)), row.id);
    return c.json({ ok: true, id: row.id });
  })

  // Tình trạng đơn của NCC/freelancer: cùng 4 mốc với dự án khách hàng
  .patch("/:id/stage", async (c) => {
    const body = await c.req.json<{ order_stage?: string }>();
    if (!["Báo giá", "Đang chỉnh sửa", "Đã ký hợp đồng", "Nghiệm thu", "Đã thanh lý"].includes(text(body.order_stage))) {
      return c.json({ ok: false, error: "Tình trạng đơn không hợp lệ" }, 400);
    }
    if (!findOrder(c.req.param("id"))) return c.json({ ok: false, error: "Không tìm thấy đơn" }, 404);
    db.prepare("UPDATE pm_orders SET order_stage = ? WHERE id = ?").run(text(body.order_stage), Number(c.req.param("id")));
    return c.json({ ok: true });
  })

  .patch("/:id", async (c) => {
    const order = findOrder(c.req.param("id"));
    if (!order) return c.json({ ok: false, error: "Không tìm thấy đơn hàng" }, 404);
    if (hasDelivery(order.id)) {
      return c.json({ ok: false, error: "Đơn đã có đợt giao nên không sửa được. Xoá các đợt giao trước." }, 409);
    }
    const body = await c.req.json<Record<string, unknown>>();
    const items = parseItems(body.items);
    if (!items) return c.json({ ok: false, error: ITEMS_ERROR }, 400);
    db.prepare(
      `UPDATE pm_orders SET project_id = ?, code = ?, order_date = ?, delivery_date = ?, delivery_address = ?, payment_terms = ?, title = ?
       WHERE id = ?`,
    ).run(...orderValues(body), order.id);
    saveItems(order.id, items);
    return c.json({ ok: true });
  })

  .delete("/:id", (c) => {
    const order = findOrder(c.req.param("id"));
    if (!order) return c.json({ ok: false, error: "Không tìm thấy đơn hàng" }, 404);
    db.prepare("DELETE FROM pm_delivery_items WHERE delivery_id IN (SELECT id FROM pm_deliveries WHERE order_id = ?)").run(order.id);
    db.prepare("DELETE FROM pm_deliveries WHERE order_id = ?").run(order.id);
    db.prepare("DELETE FROM pm_order_items WHERE order_id = ?").run(order.id);
    db.prepare("UPDATE pm_project_costs SET order_id = NULL WHERE order_id = ?").run(order.id);
    db.prepare("DELETE FROM pm_appendices WHERE contract_key = ?").run(`o:${order.id}`);
    db.prepare("DELETE FROM pm_liquidations WHERE contract_key = ?").run(`o:${order.id}`);
    db.prepare("DELETE FROM pm_product_revisions WHERE scope_key = ?").run(`o:${order.id}`);
    db.prepare("DELETE FROM pm_orders WHERE id = ?").run(order.id);
    return c.json({ ok: true });
  })

  .post("/:id/deliveries", async (c) => {
    const order = findOrder(c.req.param("id"));
    if (!order) return c.json({ ok: false, error: "Không tìm thấy đơn hàng" }, 404);
    const body = await c.req.json<{ delivery_date?: string; items?: Array<{ item_id?: number; quantity?: number }> }>();
    const { items } = loadOrder(order);
    const lines = (body.items ?? []).map((x) => ({ itemId: num(x.item_id), quantity: round(num(x.quantity)) }));
    const used = lines.filter((x) => x.quantity !== 0);
    if (used.length === 0) return c.json({ ok: false, error: "Nhập số lượng giao cho ít nhất một mặt hàng" }, 400);
    if (new Set(used.map((x) => x.itemId)).size !== used.length) {
      return c.json({ ok: false, error: "Một mặt hàng bị nhập hai lần" }, 400);
    }
    for (const line of used) {
      const item = items.find((i) => i.id === line.itemId);
      if (!item || line.quantity < 0) return c.json({ ok: false, error: "Số lượng giao không hợp lệ" }, 400);
      const remaining = round(item.quantity - item.delivered);
      if (line.quantity > remaining) {
        return c.json({ ok: false, error: `"${item.name}" chỉ còn ${remaining} chưa giao` }, 400);
      }
    }
    const row = db
      .prepare("INSERT INTO pm_deliveries (order_id, delivery_date) VALUES (?, ?) RETURNING id")
      .get(order.id, text(body.delivery_date)) as { id: number };
    const insert = db.prepare("INSERT INTO pm_delivery_items (delivery_id, item_id, quantity) VALUES (?, ?, ?)");
    for (const line of used) insert.run(row.id, line.itemId, line.quantity);
    return c.json({ ok: true, id: row.id });
  })

  .delete("/:id/deliveries/:deliveryId", (c) => {
    const order = findOrder(c.req.param("id"));
    const deliveryId = num(c.req.param("deliveryId"));
    if (!order || !db.prepare("SELECT 1 FROM pm_deliveries WHERE id = ? AND order_id = ?").get(deliveryId, order.id)) {
      return c.json({ ok: false, error: "Không tìm thấy đợt giao" }, 404);
    }
    db.prepare("DELETE FROM pm_delivery_items WHERE delivery_id = ?").run(deliveryId);
    db.prepare("DELETE FROM pm_deliveries WHERE id = ?").run(deliveryId);
    return c.json({ ok: true });
  });
