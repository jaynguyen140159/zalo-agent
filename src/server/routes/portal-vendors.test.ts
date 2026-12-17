import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { Hono } from "hono";
import { cleanupTestEnv, setupTestEnv } from "../../shared/test-env-setup.js";

let dataDir: string;
let app: Hono;
let database: typeof import("../../conversation/database.js");

before(async () => {
  dataDir = setupTestEnv({ DASHBOARD_PASSWORD: "portal-vendor-test-password-123" });
  database = await import("../../conversation/database.js");
  const { portalRoutes } = await import("./portal-routes.js");
  app = new Hono();
  app.route("/portal", portalRoutes);
});

after(() => {
  database.closeDatabase();
  cleanupTestEnv(dataDir);
});

const base = "/portal/api/vendors";
const send = (url: string, method: string, body: unknown) =>
  app.request(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

describe("Hồ sơ NCC / Freelancer", () => {
  it("tạo hồ sơ, gộp tên gõ tay, đổi tên kéo theo chi phí, tải và xoá giấy tờ", async () => {
    database.db
      .prepare("INSERT INTO pm_project_costs (project_id, item_name, vendor_name, cost_amount) VALUES (1, 'In hộp', 'Xuong in cu', 500)")
      .run();

    const created = (await (await send(base, "POST", { name: "Xưởng In Mới", tax_code: "0101" })).json()) as { id: number };
    assert.equal((await send(base, "POST", { name: "xưởng in mới" })).status, 409);

    await send(`${base}/${created.id}/link-name`, "POST", { name: "Xuong in cu" });
    await send(`${base}/${created.id}`, "PATCH", { name: "Xưởng In ABC" });
    const detail = (await (await app.request(`${base}/${created.id}`)).json()) as {
      vendor: { tax_code: string };
      costs: unknown[];
    };
    assert.equal(detail.vendor.tax_code, "0101");
    assert.equal(detail.costs.length, 1);

    const upload = (name: string) => {
      const form = new FormData();
      form.append("file", new File(["noi dung"], name));
      form.append("doc_type", "contract");
      return app.request(`${base}/${created.id}/files`, { method: "POST", body: form });
    };
    assert.equal((await upload("ma-doc.html")).status, 400);
    assert.equal((await upload("Hợp đồng.pdf")).status, 200);

    const withFile = (await (await app.request(`${base}/${created.id}`)).json()) as { files: Array<{ id: number }> };
    const fileUrl = `${base}/${created.id}/files/${withFile.files[0]?.id}`;
    const download = await app.request(fileUrl);
    assert.equal(await download.text(), "noi dung");
    assert.equal(download.headers.get("content-type"), "application/pdf");

    // Giấy tờ đi theo dự án: gắn dự án qua khoản chi, bước lấy theo giai đoạn đơn của dự án, sửa lại được
    const project = database.db.prepare("INSERT INTO pm_projects (name) VALUES ('DA giấy tờ') RETURNING id").get() as { id: number };
    database.db.prepare("INSERT INTO pm_orders (vendor_id, project_id, order_stage) VALUES (?, ?, 'Đã ký hợp đồng')").run(created.id, project.id);
    const linkedCost = database.db
      .prepare("INSERT INTO pm_project_costs (project_id, item_name, vendor_name, cost_amount) VALUES (?, 'Khoản gắn file', 'Xưởng In ABC', 100) RETURNING id")
      .get(project.id) as { id: number };
    const linked = new FormData();
    linked.append("file", new File(["x"], "Bien ban.pdf"));
    linked.append("cost_id", String(linkedCost.id));
    assert.equal((await app.request(`${base}/${created.id}/files`, { method: "POST", body: linked })).status, 200);
    const afterLink = (await (await app.request(`${base}/${created.id}`)).json()) as { files: Array<{ id: number; project_id: number | null; step: string }> };
    const mine = afterLink.files.find((f) => f.project_id === project.id)!;
    assert.equal(mine.step, "Đã ký hợp đồng");
    assert.equal((await send(`${base}/${created.id}/files/${mine.id}`, "PATCH", { step: "Hết hạn" })).status, 400);
    assert.equal((await send(`${base}/${created.id}/files/${mine.id}`, "PATCH", { step: "Nghiệm thu" })).status, 200);
    assert.equal((database.db.prepare("SELECT step FROM pm_vendor_files WHERE id = ?").get(mine.id) as { step: string }).step, "Nghiệm thu");

    await app.request(fileUrl, { method: "DELETE" });
    assert.equal((await app.request(fileUrl)).status, 404);
  });

  it("khoản chi đã có hồ sơ NCC tự lập đơn nháp; xoá đơn thì không tự tạo lại", async () => {
    await send(base, "POST", { name: "NCC Khảm Trai" });
    const project = database.db.prepare("INSERT INTO pm_projects (name) VALUES ('DA đơn nháp') RETURNING id").get() as { id: number };
    const post = async (body: Record<string, unknown>) =>
      (await (await send(`/portal/api/projects/${project.id}/costs`, "POST", body)).json()) as { id: number };
    const orderOf = (id: number) => (database.db.prepare("SELECT order_id FROM pm_project_costs WHERE id = ?").get(id) as { order_id: number | null }).order_id;

    // Tên chưa có hồ sơ: tự tạo hồ sơ rồi lập đơn nháp
    const none = await post({ item_name: "Bút", vendor_name: "NCC lạ", cost_amount: 1000, quantity: 2 });
    assert.ok(orderOf(none.id));
    assert.ok(database.db.prepare("SELECT 1 FROM pm_vendors WHERE name = 'NCC lạ'").get());
    // Không có tên NCC hoặc chi phí bằng 0: không tạo gì
    assert.equal(orderOf((await post({ item_name: "Bút", vendor_name: "", cost_amount: 1000 })).id), null);

    const first = await post({ item_name: "Bút khảm trai", vendor_name: "NCC Khảm Trai", cost_amount: 108000, quantity: 10, unit: "chiếc", vat_rate: "8" });
    const orderId = orderOf(first.id);
    assert.ok(orderId);
    const items = database.db.prepare("SELECT name, quantity, unit_price, vat_rate FROM pm_order_items WHERE order_id = ?").all(orderId) as Array<Record<string, unknown>>;
    assert.deepEqual(items.map((i) => ({ ...i })), [{ name: "Bút khảm trai", quantity: 10, unit_price: 100000, vat_rate: 8 }]);
    assert.equal((database.db.prepare("SELECT order_stage AS s FROM pm_orders WHERE id = ?").get(orderId) as { s: string }).s, "Báo giá");

    // Sửa khoản chi thì dòng trong đơn nháp đổi theo
    await post({ id: first.id, item_name: "Bút khảm trai", vendor_name: "NCC Khảm Trai", cost_amount: 108000, quantity: 5, unit: "chiếc", vat_rate: "8" });
    assert.equal((database.db.prepare("SELECT quantity AS q FROM pm_order_items WHERE cost_id = ?").get(first.id) as { q: number }).q, 5);

    // % VAT bất kỳ được giữ nguyên và tính vào đơn giá của đơn nháp
    await post({ id: first.id, item_name: "Bút khảm trai", vendor_name: "NCC Khảm Trai", cost_amount: 105000, quantity: 5, unit: "chiếc", vat_rate: "5" });
    assert.equal((database.db.prepare("SELECT vat_rate FROM pm_project_costs WHERE id = ?").get(first.id) as { vat_rate: string }).vat_rate, "5");
    assert.equal((database.db.prepare("SELECT unit_price AS p FROM pm_order_items WHERE cost_id = ?").get(first.id) as { p: number }).p, 100000);

    // Khoản thứ hai cùng đối tác và dự án gom vào đơn nháp đó
    const second = await post({ item_name: "Hộp", vendor_name: "NCC Khảm Trai", cost_amount: 50000, quantity: 3 });
    assert.equal(orderOf(second.id), orderId);
    assert.equal((database.db.prepare("SELECT COUNT(*) AS n FROM pm_order_items WHERE order_id = ?").get(orderId) as { n: number }).n, 2);

    // Xoá đơn rồi lưu lại khoản chi: không tự tạo lại
    await app.request(`/portal/api/vendor-orders/${orderId}`, { method: "DELETE" });
    await post({ id: first.id, item_name: "Bút khảm trai", vendor_name: "NCC Khảm Trai", cost_amount: 108000, quantity: 10 });
    assert.equal(orderOf(first.id), null);
  });

  it("đơn đặt hàng: giao nhiều đợt, không cho giao vượt, khoá sửa đơn sau khi giao", async () => {
    const vendor = (await (await send(base, "POST", { name: "NCC Hộp quà" })).json()) as { id: number };
    const orders = "/portal/api/vendor-orders";
    const items = [{ name: "Hộp quà", unit: "cái", quantity: 500, unit_price: 20000, vat_rate: 8 }];
    const order = (await (await send(orders, "POST", { vendor_id: vendor.id, items })).json()) as { id: number };
    const load = async () =>
      (
        (await (await app.request(`${orders}?vendor_id=${vendor.id}`)).json()) as {
          orders: Array<{ items: Array<{ id: number; delivered: number }> }>;
        }
      ).orders[0]?.items[0];
    const itemId = (await load())?.id;
    const ship = (quantity: number) =>
      send(`${orders}/${order.id}/deliveries`, "POST", { items: [{ item_id: itemId, quantity }] });

    assert.equal((await ship(250)).status, 200);
    assert.equal((await ship(251)).status, 400);
    assert.equal((await ship(250)).status, 200);
    assert.equal((await ship(1)).status, 400);
    assert.equal((await load())?.delivered, 500);
    assert.equal((await send(`${orders}/${order.id}`, "PATCH", { items })).status, 409);
    assert.equal((await app.request(`${base}/${vendor.id}`, { method: "DELETE" })).status, 409);
  });

  it("nối khoản chi với đơn đặt hàng, xoá đơn thì gỡ nối", async () => {
    const vendor = (await (await send(base, "POST", { name: "NCC Nối đơn" })).json()) as { id: number };
    const cost = database.db
      .prepare(
        "INSERT INTO pm_project_costs (project_id, item_name, vendor_name, cost_amount, quantity) VALUES (77, 'Tua rua', 'NCC Nối đơn', 1000, 3) RETURNING id",
      )
      .get() as { id: number };
    const orders = "/portal/api/vendor-orders";
    const items = [{ name: "Tua rua", quantity: 3, unit_price: 1000 }];
    const order = (await (await send(orders, "POST", { vendor_id: vendor.id, items, cost_ids: [cost.id] })).json()) as {
      id: number;
    };
    const links = async () =>
      ((await (await app.request(`${orders}/cost-links?project_id=77`)).json()) as { links: Array<{ order_id: number | null }> })
        .links;
    assert.equal((await links())[0]?.order_id, order.id);
    await app.request(`${orders}/${order.id}`, { method: "DELETE" });
    assert.equal((await links())[0]?.order_id, null);
  });

  it("hợp đồng freelancer tự đánh số theo năm ký", async () => {
    const vendor = (await (await send(base, "POST", { name: "Freelancer Đánh Số", partner_type: "freelancer" })).json()) as { id: number };
    const orders = "/portal/api/vendor-orders";
    const items = [{ name: "Thiết kế", unit: "gói", quantity: 1, unit_price: 1000000, vat_rate: 10 }];
    for (const order_date of ["2026-01-05", "2026-02-05", "2027-01-05"]) {
      await send(orders, "POST", { vendor_id: vendor.id, items, order_date });
    }
    const list = (await (await app.request(`${orders}?vendor_id=${vendor.id}`)).json()) as { orders: Array<{ code: string }> };
    assert.deepEqual(
      list.orders.map((o) => o.code),
      ["01/2027/HĐDV-KM", "02/2026/HĐDV-KM", "01/2026/HĐDV-KM"],
    );
  });

  it("cập nhật % đã thanh toán của khoản chi và tính lại chữ tình trạng", async () => {
    const vendor = (await (await send("/portal/api/vendors", "POST", { name: "Xưởng TT", partner_type: "supplier" })).json()) as { id: number };
    const project = database.db.prepare("INSERT INTO pm_projects (name) VALUES ('DA thanh toán') RETURNING id").get() as { id: number };
    const cost = database.db
      .prepare("INSERT INTO pm_project_costs (project_id, item_name, vendor_name, cost_amount, quantity) VALUES (?, 'In ấn', 'Xưởng TT', 1000000, 1) RETURNING id")
      .get(project.id) as { id: number };
    const url = `/portal/api/vendors/${vendor.id}/costs/${cost.id}/payment`;
    assert.equal((await send(url, "PATCH", { paid_percent: 130 })).status, 400);
    assert.equal((await send(url, "PATCH", { paid_percent: 30 })).status, 200);
    const detail = (await (await app.request(`/portal/api/vendors/${vendor.id}`)).json()) as {
      costs: Array<{ paid_percent: number; payment_status: string }>;
    };
    assert.equal(detail.costs[0]!.paid_percent, 30);
    assert.equal(detail.costs[0]!.payment_status, "Đã tạm ứng 30%");
    const amountUrl = `/portal/api/vendors/${vendor.id}/costs/${cost.id}/amount`;
    assert.equal((await send(amountUrl, "PATCH", { total: -5 })).status, 400);
    assert.equal((await send(amountUrl, "PATCH", { total: 2000000 })).status, 200);
    const after = (await (await app.request(`/portal/api/vendors/${vendor.id}`)).json()) as { costs: Array<{ cost_amount: number; project_id: number }> };
    assert.equal(after.costs[0]!.cost_amount, 2000000);
    assert.equal(after.costs[0]!.project_id, project.id);
    // Nhập thẳng số tiền cọc: giữ đúng số tiền, % suy ra (tổng khoản này là 2.000.000)
    assert.equal((await send(url, "PATCH", { paid_amount: -1 })).status, 400);
    assert.equal((await send(url, "PATCH", { paid_amount: 700000 })).status, 200);
    const byAmount = database.db.prepare("SELECT paid_amount AS a, paid_percent AS p, payment_status AS s FROM pm_project_costs WHERE id = ?").get(cost.id) as { a: number; p: number; s: string };
    assert.deepEqual({ ...byAmount }, { a: 700000, p: 35, s: "Đã tạm ứng 35%" });
    // Chọn lại theo % thì bỏ số tiền nhập tay
    await send(url, "PATCH", { paid_percent: 100 });
    const byPercent = database.db.prepare("SELECT paid_amount AS a, payment_status AS s FROM pm_project_costs WHERE id = ?").get(cost.id) as { a: number | null; s: string };
    assert.deepEqual({ ...byPercent }, { a: null, s: "Đã TT 100%" });
  });

  it("nhận ảnh CCCD của freelancer, từ chối file không phải ảnh", async () => {
    const { id } = (await (await send(base, "POST", { name: "Freelancer CCCD", partner_type: "freelancer" })).json()) as { id: number };
    const upload = (name: string) => {
      const form = new FormData();
      form.append("file", new File(["x"], name));
      form.append("doc_type", "cccd_front");
      return app.request(`${base}/${id}/files`, { method: "POST", body: form });
    };
    assert.equal((await upload("cccd.pdf")).status, 400);
    assert.equal((await upload("cccd.jpg")).status, 200);
    const detail = (await (await app.request(`${base}/${id}`)).json()) as { files: Array<{ doc_type: string }> };
    assert.deepEqual(detail.files.map((f) => f.doc_type), ["cccd_front"]);
  });

  it("ghi và đọc lại nhật ký chứng từ đã in", async () => {
    const url = "/portal/api/doc-history";
    assert.equal((await send(url, "POST", { doc_type: "quote", action: "xoá", project_id: 1 })).status, 400);
    assert.equal((await send(url, "POST", { doc_type: "quote", action: "word", project_id: 1, file_name: "BaoGia_1.doc" })).status, 200);
    const { rows } = (await (await app.request(`${url}?project_id=1`)).json()) as { rows: Array<{ file_name: string }> };
    assert.deepEqual(rows.map((r) => r.file_name), ["BaoGia_1.doc"]);
  });
});
