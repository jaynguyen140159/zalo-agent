import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

process.env.DATA_DIR = mkdtempSync(join(tmpdir(), "km-changes-"));

test("cập nhật sản phẩm có lịch sử, phụ lục đánh số theo mã hợp đồng và giữ nguyên danh mục đã chụp", async () => {
  const { db } = await import("../../conversation/database.js");
  const { contractChangeRoutes: app } = await import("./contract-change-routes.js");
  const post = (url: string, body: unknown) =>
    app.request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

  const { id } = db.prepare("INSERT INTO pm_projects (name, contract_code) VALUES ('Dự án A', '') RETURNING id").get() as { id: number };
  const { id: rev } = db
    .prepare("INSERT INTO pm_project_revenues (project_id, set_name, quantity, unit_price_excl_vat) VALUES (?, 'Sổ tay', 100, 50000) RETURNING id")
    .get(id) as { id: number };
  const item = { id: rev, name: "Sổ tay", unit: "bộ", quantity: 150, price: 50000, discount: 10, notes: "Màu sắc: đỏ" };

  assert.equal((await post("/products", { project_id: id, reason: "khách đổi", items: [item] })).status, 200);
  assert.equal((await post("/products", { project_id: id, items: [item] })).status, 400);
  const history = (await (await app.request(`/revisions?project_id=${id}`)).json()) as { revisions: Array<{ changes: Array<{ fields: Array<Record<string, string>> }>; items: Array<{ quantity: number }> }> };
  assert.equal(history.revisions.length, 1);
  assert.deepEqual(history.revisions[0]!.changes[0]!.fields[0], { label: "Số lượng", from: "100", to: "150" });
  assert.equal(history.revisions[0]!.items[0]!.quantity, 150);

  const appendix = { contract_key: `p:${id}`, content: "Tăng số lượng" };
  assert.equal((await post("/appendices", appendix)).status, 400);
  db.prepare("UPDATE pm_projects SET contract_code = 'HD01' WHERE id = ?").run(id);
  assert.equal((await post("/appendices", appendix)).status, 200);
  await post("/products", { project_id: id, items: [{ ...item, quantity: 200 }] });
  await post("/appendices", appendix);

  const data = (await (await app.request(`/contracts?project_id=${id}`)).json()) as {
    contracts: Array<{ appendices: Array<{ appendix_no: number; items: Array<{ quantity: number }> }> }>;
  };
  const list = data.contracts[0]!.appendices;
  assert.deepEqual(list.map((a) => [a.appendix_no, a.items[0]!.quantity]), [[1, 150], [2, 200]]);

  // Đơn NCC: cùng luồng cập nhật, nhưng không cho giảm số lượng dưới phần đã giao
  const { id: vendor } = db.prepare("INSERT INTO pm_vendors (name) VALUES ('Xưởng A') RETURNING id").get() as { id: number };
  const { id: order } = db.prepare("INSERT INTO pm_orders (vendor_id, code) VALUES (?, '') RETURNING id").get(vendor) as { id: number };
  const { id: line } = db
    .prepare("INSERT INTO pm_order_items (order_id, name, unit, quantity, unit_price, vat_rate) VALUES (?, 'Hộp', 'cái', 100, 20000, 8) RETURNING id")
    .get(order) as { id: number };
  const { id: delivery } = db.prepare("INSERT INTO pm_deliveries (order_id, delivery_date) VALUES (?, '2026-12-01') RETURNING id").get(order) as { id: number };
  db.prepare("INSERT INTO pm_delivery_items (delivery_id, item_id, quantity) VALUES (?, ?, 40)").run(delivery, line);
  const edit = { id: line, name: "Hộp", unit: "cái", quantity: 120, price: 20000, notes: "Chất liệu: carton" };
  assert.equal((await post("/products", { order_id: order, items: [{ ...edit, quantity: 30 }] })).status, 400);
  assert.equal((await post("/products", { order_id: order, reason: "đổi chất liệu", items: [edit] })).status, 200);
  const orderHistory = (await (await app.request(`/revisions?order_id=${order}`)).json()) as { revisions: Array<{ items: Array<{ notes: string }> }> };
  assert.equal(orderHistory.revisions.length, 1);
  assert.equal(orderHistory.revisions[0]!.items[0]!.notes, "Chất liệu: carton");

  // Thanh lý: cần mã hợp đồng + ngày hợp lệ, đưa đơn sang "Đã thanh lý", huỷ thì quay về "Nghiệm thu"
  const del = (url: string) => app.request(url, { method: "DELETE" });
  assert.equal((await post("/liquidations", { contract_key: `o:${order}`, liquidation_date: "2026-12-20", paid_amount: 100 })).status, 400);
  db.prepare("UPDATE pm_orders SET code = 'DH01' WHERE id = ?").run(order);
  assert.equal((await post("/liquidations", { contract_key: `o:${order}`, liquidation_date: "hôm nay", paid_amount: 100 })).status, 400);
  assert.equal((await post("/liquidations", { contract_key: `o:${order}`, liquidation_date: "2026-12-20", paid_amount: 2592000 })).status, 200);
  const stage = () => (db.prepare("SELECT order_stage FROM pm_orders WHERE id = ?").get(order) as { order_stage: string }).order_stage;
  assert.equal(stage(), "Đã thanh lý");
  const vendorContracts = (await (await app.request(`/contracts?vendor_id=${vendor}`)).json()) as {
    contracts: Array<{ liquidation: { paid_amount: number } | null; items: unknown[] }>;
  };
  assert.equal(vendorContracts.contracts[0]!.liquidation?.paid_amount, 2592000);
  assert.equal(vendorContracts.contracts[0]!.items.length, 1);
  assert.equal((await del(`/liquidations?contract_key=o:${order}`)).status, 200);
  assert.equal(stage(), "Nghiệm thu");
});
