import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanupTestEnv, setupTestEnv } from "../../shared/test-env-setup.js";

const dataDir = setupTestEnv({ DASHBOARD_PASSWORD: "portal-sla-test-password-123" });

test("tính lại SLA cấp dự án: mỗi sản phẩm một dây chuyền, chạy song song từ cùng một ngày", async () => {
  const { db } = await import("../../conversation/database.js");
  const { portalRoutes } = await import("./portal-routes.js");
  const app = new (await import("hono")).Hono().route("/portal", portalRoutes);

  const project = db.prepare("INSERT INTO pm_projects (name) VALUES ('Nhiều sản phẩm') RETURNING id").get() as { id: number };
  const product = (name: string) =>
    (db.prepare("INSERT INTO pm_project_products (project_id, product_name) VALUES (?, ?) RETURNING id").get(project.id, name) as { id: number }).id;
  const [a, b] = [product("Sổ"), product("Túi")];
  const stage = (pp: number, order: number, sla: number) =>
    (db
      .prepare("INSERT INTO pm_stages (project_id, project_product_id, step_order, title, sla_days) VALUES (?, ?, ?, 'Bước', ?) RETURNING id")
      .get(project.id, pp, order, sla) as { id: number }).id;
  const [a1, a2, b1, b2] = [stage(a, 1, 3), stage(a, 2, 4), stage(b, 1, 5), stage(b, 2, 2)];

  const res = await app.request(`/portal/api/projects/${project.id}/recalculate-sla`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ depositDate: "2026-12-01" }),
  });
  assert.equal(res.status, 200);
  const dates = (id: number) =>
    db.prepare("SELECT start_date AS s, end_date AS e FROM pm_stages WHERE id = ?").get(id) as { s: string; e: string };
  assert.deepEqual({ ...dates(a1) }, { s: "2026-12-01", e: "2026-12-04" });
  assert.deepEqual({ ...dates(a2) }, { s: "2026-12-04", e: "2026-12-08" });
  assert.deepEqual({ ...dates(b1) }, { s: "2026-12-01", e: "2026-12-06" });
  assert.deepEqual({ ...dates(b2) }, { s: "2026-12-06", e: "2026-12-08" });

  // Giao việc chỉ gửi mỗi assigned_phone, các trường còn lại giữ nguyên
  const task = db
    .prepare("INSERT INTO pm_tasks (project_id, stage_id, title) VALUES (?, ?, 'Việc A') RETURNING id")
    .get(project.id, a1) as { id: number };
  const assign = await app.request(`/portal/api/tasks/${task.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ assigned_phone: "0900111222" }),
  });
  assert.equal(assign.status, 200);
  assert.deepEqual(
    { ...(db.prepare("SELECT title, assigned_phone AS p FROM pm_tasks WHERE id = ?").get(task.id) as object) },
    { title: "Việc A", p: "0900111222" },
  );

  const database = await import("../../conversation/database.js");
  database.closeDatabase();
  cleanupTestEnv(dataDir);
});
