import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { Hono } from "hono";
import { cleanupTestEnv, setupTestEnv } from "../../shared/test-env-setup.js";

let dataDir: string;
let app: Hono;
let database: typeof import("../../conversation/database.js");
const prevEnforce = process.env.PORTAL_ENFORCE_AUTH;

before(async () => {
  process.env.PORTAL_ENFORCE_AUTH = "1";
  dataDir = setupTestEnv({ DASHBOARD_PASSWORD: "portal-auth-test-password-123" });
  database = await import("../../conversation/database.js");
  const { portalRoutes } = await import("./portal-routes.js");
  app = new Hono();
  app.route("/portal", portalRoutes);
});

after(() => {
  if (prevEnforce === undefined) delete process.env.PORTAL_ENFORCE_AUTH;
  else process.env.PORTAL_ENFORCE_AUTH = prevEnforce;
  database.closeDatabase();
  cleanupTestEnv(dataDir);
});

function extractCookie(setCookieHeader: string | null): string {
  assert.ok(setCookieHeader, "Expected Set-Cookie header");
  return setCookieHeader.split(";")[0]!;
}

describe("Portal Blank Start & Admin/Sub-Account Auth", () => {
  it("DB mới tinh là trang trơn (0 dự án, 0 khách hàng, 0 task mẫu)", () => {
    const projectsCount = (database.db.prepare("SELECT count(*) as c FROM pm_projects").get() as { c: number }).c;
    const customersCount = (database.db.prepare("SELECT count(*) as c FROM pm_customers").get() as { c: number }).c;
    const trackerCount = (
      database.db.prepare("SELECT count(*) as c FROM pm_work_tracker_tasks").get() as { c: number }
    ).c;
    assert.equal(projectsCount, 0);
    assert.equal(customersCount, 0);
    assert.equal(trackerCount, 0);
  });

  it("chặn truy cập khi chưa đăng nhập, cho phép thiết lập Admin lần đầu và tạo tài khoản con", async () => {
    // 1. Chưa đăng nhập: /portal hiện trang thiết lập Admin, API trả 401
    const unauthPage = await app.request("/portal");
    assert.equal(unauthPage.status, 200);
    const html = await unauthPage.text();
    assert.match(html, /Tạo tài khoản Admin lần đầu/);

    const unauthApi = await app.request("/portal/api/projects");
    assert.equal(unauthApi.status, 401);

    // 2. Tạo Admin lần đầu
    const setupRes = await app.request("/portal/api/auth/setup-admin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: "jayadmin",
        displayName: "Jay Admin",
        password: "SuperStrongPassword123",
      }),
    });
    assert.equal(setupRes.status, 200);
    const adminCookie = extractCookie(setupRes.headers.get("set-cookie"));

    // 3. Không cho gọi setup-admin lần 2
    const setupAgain = await app.request("/portal/api/auth/setup-admin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: "hacker",
        password: "Password123456",
      }),
    });
    assert.equal(setupAgain.status, 403);

    // 4. Admin truy cập được /portal và tạo tài khoản con
    const adminPage = await app.request("/portal", {
      headers: { cookie: adminCookie },
    });
    assert.equal(adminPage.status, 200);
    const portalHtml = await adminPage.text();
    assert.match(portalHtml, /Khởi Minh Workspace/);

    // Đảm bảo tất cả inline <script> trong Portal HTML hợp lệ cú pháp JS
    const inlineScripts = [...portalHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(inlineScripts.length > 0);
    for (const m of inlineScripts) {
      assert.doesNotThrow(() => new Function(m[1]!), "Inline script syntax error in portal HTML");
    }

    const createSub = await app.request("/portal/api/users", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: adminCookie },
      body: JSON.stringify({
        phone: "0912345678",
        displayName: "PM Minh",
        password: "SubUserPass123",
        role: "pm",
      }),
    });
    assert.equal(createSub.status, 200);

    // Tạo Người thực hiện dự án (chỉ Zalo, không có mật khẩu và bị chặn đăng nhập web)
    const createExec = await app.request("/portal/api/users", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: adminCookie },
      body: JSON.stringify({
        phone: "0988777666",
        displayName: "Thợ Thi Công A",
        role: "executor",
      }),
    });
    assert.equal(createExec.status, 200);

    const execMember = database.db
      .prepare("SELECT phone, name, role FROM pm_members WHERE phone = ?")
      .get("0988777666") as { phone: string; name: string; role: string } | undefined;
    assert.equal(execMember?.role, "executor");

    const execLogin = await app.request("/portal/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: "0988777666",
        password: "any-password",
      }),
    });
    assert.equal(execLogin.status, 403);

    // 5. PM đăng nhập bằng số điện thoại, xem được dự án nhưng bị 403 khi vào /api/users
    const subLogin = await app.request("/portal/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: "0912345678",
        password: "SubUserPass123",
      }),
    });
    assert.equal(subLogin.status, 200);
    const subCookie = extractCookie(subLogin.headers.get("set-cookie"));

    const subUsersRes = await app.request("/portal/api/users", {
      headers: { cookie: subCookie },
    });
    assert.equal(subUsersRes.status, 403);

    // 6. PM tạo dự án trống rồi tạo đầu việc chưa gán người nhận (stage_id=0, assigned_phone='') không bị lỗi
    const createProjRes = await app.request("/portal/api/projects/km-gift-template", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: subCookie },
      body: JSON.stringify({ name: "Dự án Test Task Trống" }),
    });
    assert.equal(createProjRes.status, 200);
    const createdProj = (await createProjRes.json()) as { ok: boolean; id: number };

    const createTaskRes = await app.request("/portal/api/tasks", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: subCookie },
      body: JSON.stringify({
        project_id: createdProj.id,
        stage_id: 0,
        title: "Đầu việc chưa giao",
        assigned_phone: "",
        deadline: "2026-12-10",
      }),
    });
    assert.equal(createTaskRes.status, 200);
    const taskJson = (await createTaskRes.json()) as { ok: boolean; id: number };
    assert.equal(taskJson.ok, true);
  });

  it("tài khoản Chỉ xem đọc được nhưng mọi thao tác ghi bị 403", async () => {
    const post = (path: string, body: unknown, cookie = "", method = "POST") =>
      app.request(path, { method, headers: { "content-type": "application/json", cookie }, body: JSON.stringify(body) });
    const login = async (username: string, password: string) =>
      extractCookie((await post("/portal/api/auth/login", { username, password })).headers.get("set-cookie"));

    const admin = await login("jayadmin", "SuperStrongPassword123");
    const created = await post(
      "/portal/api/users",
      { phone: "0903111222", displayName: "Kế toán", password: "ViewerPass123", role: "viewer" },
      admin,
    );
    assert.equal(((await created.json()) as { user: { role: string } }).user.role, "viewer");

    const viewer = await login("0903111222", "ViewerPass123");
    for (const path of ["/portal/api/products", "/portal/api/vendors"]) {
      assert.equal((await app.request(path, { headers: { cookie: viewer } })).status, 200, path);
    }
    for (const [method, path] of [
      ["POST", "/portal/api/products"],
      ["POST", "/portal/api/vendors"],
      ["POST", "/portal/api/vendor-orders"],
      ["PATCH", "/portal/api/projects/1"],
      ["DELETE", "/portal/api/tasks/1"],
    ]) {
      assert.equal((await post(path!, {}, viewer, method)).status, 403, `${method} ${path}`);
    }
    const changed = await post(
      "/portal/api/auth/change-password",
      { currentPassword: "ViewerPass123", newPassword: "ViewerPass456" },
      viewer,
    );
    assert.equal(changed.status, 200);
  });

  it("Nhân viên VP điền được nhưng không xoá được và không nhận doanh thu tổng, lợi nhuận", async () => {
    const send = (method: string, path: string, cookie = "", body?: unknown) =>
      app.request(path, {
        method,
        headers: { "content-type": "application/json", cookie },
        body: body ? JSON.stringify(body) : undefined,
      });
    // Tạo phiên trực tiếp để không đụng giới hạn số lần đăng nhập mỗi phút
    const { createPortalSession, PORTAL_SESSION_COOKIE } = await import("./portal-auth.js");
    const sessionFor = (username: string) => {
      const row = database.db.prepare("SELECT id FROM portal_users WHERE username = ?").get(username) as { id: number };
      return `${PORTAL_SESSION_COOKIE}=${createPortalSession(row.id)}`;
    };
    const admin = sessionFor("jayadmin");
    await send("POST", "/portal/api/users", admin, {
      phone: "0903333444", displayName: "NV VP", password: "StaffPass123", role: "lead",
    });
    const staff = sessionFor("0903333444");

    assert.equal((await send("POST", "/portal/api/customers", staff, { name: "Khách A" })).status, 200);
    const project = await send("POST", "/portal/api/projects", staff, { name: "Dự án A" });
    const projectId = ((await project.json()) as { id: number }).id;

    const hidden = /"(total_revenue|total_quote|estimated_profit|total_profit|profit_margin_pct|estimatedProfit|profitMarginPct)"/;
    for (const path of ["/portal/api/data", "/portal/api/customers", `/portal/api/projects/${projectId}/costs`]) {
      const asStaff = await send("GET", path, staff);
      assert.equal(asStaff.status, 200, path);
      assert.doesNotMatch(await asStaff.text(), hidden, path);
      assert.match(await (await send("GET", path, admin)).text(), hidden, path);
    }
    assert.equal((await send("DELETE", `/portal/api/projects/${projectId}`, staff)).status, 403);
    assert.equal((await send("DELETE", "/portal/api/tasks/1", staff)).status, 403);
  });
});
