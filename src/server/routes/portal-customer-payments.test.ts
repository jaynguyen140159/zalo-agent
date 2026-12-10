import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanupTestEnv, setupTestEnv } from "../../shared/test-env-setup.js";

const dataDir = setupTestEnv({ DASHBOARD_PASSWORD: "portal-payments-test-password-123" });

test("đợt thanh toán của khách: VAT chia cho các đợt được tích, luôn thu đủ", async () => {
  const { db } = await import("../../conversation/database.js");
  const { portalRoutes } = await import("./portal-routes.js");
  const app = new (await import("hono")).Hono().route("/portal", portalRoutes);

  const project = db.prepare("INSERT INTO pm_projects (name) VALUES ('Thanh toán') RETURNING id").get() as { id: number };
  // 10.000.000 chưa VAT, VAT 8% = 800.000
  db.prepare("INSERT INTO pm_project_revenues (project_id, set_name, quantity, unit_price_excl_vat, vat_percent) VALUES (?, 'Sổ', 100, 100000, 8)").run(project.id);

  const put = (installments: unknown[]) =>
    app.request("/portal/api/customer-payments", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ project_id: project.id, installments }),
    });

  // Chưa lưu: mặc định một đợt 100% gồm VAT
  const first = (await (await app.request(`/portal/api/customer-payments?project_id=${project.id}`)).json()) as any;
  assert.equal(first.saved, false);
  assert.equal(first.installments.length, 1);
  assert.equal(first.installments[0].amount, 10_800_000);

  // 3 đợt 30/30/40; VAT chia cho đợt 2 và 3 theo tiền hàng (3tr : 4tr)
  const ok = await put([
    { label: "Tạm ứng", percent: 30, with_vat: false },
    { label: "Đợt 2", percent: 30, with_vat: true },
    { label: "Quyết toán", percent: 40, with_vat: true, paid_amount: 4_000_000, paid_date: "2026-12-20" },
  ]);
  assert.equal(ok.status, 200);
  const body = (await ok.json()) as any;
  assert.deepEqual(body.installments.map((i: any) => [i.base, i.vat, i.amount]), [
    [3_000_000, 0, 3_000_000],
    [3_000_000, 342_857, 3_342_857],
    [4_000_000, 457_143, 4_457_143],
  ]);
  assert.equal(body.installments.reduce((s: number, i: any) => s + i.amount, 0), 10_800_000);
  assert.equal(body.paid, 4_000_000);
  assert.equal(body.remaining, 6_800_000);

  // Không đợt nào thu VAT, hoặc tổng khác 100%: bị từ chối
  assert.equal((await put([{ percent: 50 }, { percent: 50 }])).status, 400);
  assert.equal((await put([{ percent: 60, with_vat: true }, { percent: 30 }])).status, 400);
  // Dữ liệu cũ không bị mất sau lần lưu lỗi
  const after = (await (await app.request(`/portal/api/customer-payments?project_id=${project.id}`)).json()) as any;
  assert.equal(after.installments.length, 3);

  const database = await import("../../conversation/database.js");
  database.closeDatabase();
  cleanupTestEnv(dataDir);
});
