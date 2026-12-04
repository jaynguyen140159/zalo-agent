import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { Hono } from "hono";
import { cleanupTestEnv, setupTestEnv } from "../../shared/test-env-setup.js";

let dataDir: string;
let app: Hono;
let database: typeof import("../../conversation/database.js");

before(async () => {
  dataDir = setupTestEnv({ DASHBOARD_PASSWORD: "portal-cust-test-password-123" });
  database = await import("../../conversation/database.js");
  const { portalRoutes } = await import("./portal-routes.js");
  app = new Hono();
  app.route("/portal", portalRoutes);
});

after(() => {
  database.closeDatabase();
  cleanupTestEnv(dataDir);
});

describe("Portal Customers & Multi-Project Profit (KM Gift <-> KM Brand)", () => {
  it("tạo 1 khách hàng với 2 dự án KM Gift + KM Brand, tính đúng lợi nhuận từng dự án và đổi mảng KM Gift -> KM Brand", async () => {
    const createCust = await app.request("/portal/api/customers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Tập đoàn Demo Đa Mảng",
        tax_code: "0109888777",
        contact_name: "Chị Lan",
        contact_phone: "0909123456",
      }),
    });
    assert.equal(createCust.status, 200);
    const custJson = (await createCust.json()) as { ok: boolean; id: number };
    assert.equal(custJson.ok, true);
    const customerId = custJson.id;

    // Tạo dự án 1 thuộc KM Gift
    const p1Res = await app.request("/portal/api/projects/km-gift-template", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Demo Set Quà Tết",
        businessUnit: "KM Gift",
        customerId,
        flowType: "customised",
        depositDate: "2026-11-26",
      }),
    });
    const p1Json = (await p1Res.json()) as { ok: boolean; id: number };
    assert.equal(p1Json.ok, true);

    // Tạo dự án 2 thuộc KM Brand
    const p2Res = await app.request("/portal/api/projects/km-gift-template", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Demo Tái Định Vị Brand",
        businessUnit: "KM Brand",
        customerId,
        flowType: "customised",
        depositDate: "2026-11-26",
      }),
    });
    const p2Json = (await p2Res.json()) as { ok: boolean; id: number };
    assert.equal(p2Json.ok, true);

    // Thêm chi phí dự án 1 có ảnh sản phẩm: Chi phí 10.000.000, hệ số 2.0 => Doanh thu 20.000.000, VAT 8% = 1.600.000 => Lợi nhuận = 8.400.000
    await app.request(`/portal/api/projects/${p1Json.id}/costs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        item_name: "Hộp quà cao cấp",
        cost_amount: 10000000,
        quantity: 1,
        markup_factor: 2.0,
        product_image: "https://example.com/hop-qua.jpg",
      }),
    });

    const costsRes = (await (await app.request(`/portal/api/projects/${p1Json.id}/costs`)).json()) as {
      ok: boolean;
      costs: Array<{ product_image: string }>;
    };
    assert.equal(costsRes.costs[0]!.product_image, "https://example.com/hop-qua.jpg");

    const printHtml = await (await app.request(`/portal/api/projects/${p1Json.id}/quotation/print`)).text();
    assert.match(printHtml, /HÌNH ẢNH/);
    assert.match(printHtml, /https:\/\/example\.com\/hop-qua\.jpg/);

    const docRes = await app.request(`/portal/api/projects/${p1Json.id}/quotation/print?download=doc`);
    assert.equal(docRes.headers.get("content-type")?.includes("application/msword"), true);
    const docHtml = await docRes.text();
    assert.match(docHtml, /https:\/\/example\.com\/hop-qua\.jpg/);

    // Thêm chi phí dự án 2: Chi phí 20.000.000, hệ số 1.5 => Doanh thu 30.000.000, VAT 8% = 2.400.000 => Lợi nhuận = 7.600.000
    await app.request(`/portal/api/projects/${p2Json.id}/costs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        item_name: "Thiết kế Brand Guideline",
        cost_amount: 20000000,
        quantity: 1,
        markup_factor: 1.5,
      }),
    });

    const summaryBefore = (await (await app.request("/portal/api/customers")).json()) as {
      ok: boolean;
      customers: Array<{
        id: number;
        projects_count: number;
        unit_counts: { km_gift: number; km_brand: number; homeplanner: number };
        total_revenue: number;
        total_vat: number;
        total_cost: number;
        total_profit: number;
      }>;
      projects: Array<{
        id: number;
        customer_id: number | null;
        business_unit: string;
        total_revenue: number;
        estimated_profit: number;
      }>;
    };
    assert.equal(summaryBefore.ok, true);
    const custSummary = summaryBefore.customers.find((c) => c.id === customerId)!;
    assert.equal(custSummary.projects_count, 2);
    assert.equal(custSummary.unit_counts.km_gift, 1);
    assert.equal(custSummary.unit_counts.km_brand, 1);
    assert.equal(custSummary.total_revenue, 50000000);
    assert.equal(custSummary.total_vat, 4000000);
    assert.equal(custSummary.total_cost, 30000000);
    // Lợi nhuận ròng = Doanh thu chưa VAT - Tổng chi phí = 50.000.000 - 30.000.000 = 20.000.000
    assert.equal(custSummary.total_profit, 20000000);

    // Kiểm tra từng dự án riêng lẻ
    const p1Before = summaryBefore.projects.find((p) => p.id === p1Json.id)!;
    const p2Before = summaryBefore.projects.find((p) => p.id === p2Json.id)!;
    assert.equal(p1Before.estimated_profit, 10000000);
    assert.equal(p2Before.estimated_profit, 10000000);

    // Không cho phép đổi mảng kinh doanh của dự án đã tạo (KM Gift -> KM Brand bị chặn 400)
    const moveRes = await app.request(`/portal/api/projects/${p1Json.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ business_unit: "KM Brand" }),
    });
    assert.equal(moveRes.status, 400);

    const summaryAfter = (await (await app.request("/portal/api/customers")).json()) as typeof summaryBefore;
    const custAfter = summaryAfter.customers.find((c) => c.id === customerId)!;
    assert.equal(custAfter.unit_counts.km_gift, 1);
    assert.equal(custAfter.unit_counts.km_brand, 1);
    assert.equal(custAfter.total_profit, 20000000);
    const p1After = summaryAfter.projects.find((p) => p.id === p1Json.id)!;
    assert.equal(p1After.business_unit, "KM Gift");
    assert.equal(p1After.customer_id, customerId);

    // Kiểm tra Hệ số chung (default_markup) mặc định là 0 và có thể lưu giá trị 0 mà không bị ép về 1.5
    const initialCostsP2 = (await (await app.request(`/portal/api/projects/${p2Json.id}/costs`)).json()) as {
      quotation: { default_markup: number };
    };
    assert.equal(initialCostsP2.quotation.default_markup, 0);

    const setZeroMarkupRes = await app.request(`/portal/api/projects/${p2Json.id}/quotation`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ default_markup: 0 }),
    });
    assert.equal(setZeroMarkupRes.status, 200);
    const afterZeroMarkup = (await (await app.request(`/portal/api/projects/${p2Json.id}/costs`)).json()) as {
      quotation: { default_markup: number };
    };
    assert.equal(afterZeroMarkup.quotation.default_markup, 0);

    // Kiểm tra chế độ "chỉ báo giá các hạng mục đã chọn" (selected): thêm hạng mục bỏ tick -> chỉ in hạng mục đã tick & tính tổng đúng
    await app.request(`/portal/api/projects/${p1Json.id}/costs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        item_name: "Chi phí nội bộ không báo khách",
        cost_amount: 5000000,
        quantity: 1,
        markup_factor: 1.5,
        show_in_quote: 0,
      }),
    });
    const selectedHtml = await (
      await app.request(`/portal/api/projects/${p1Json.id}/quotation/print?mode=selected`)
    ).text();
    assert.match(selectedHtml, /Hộp quà cao cấp/);
    assert.equal(selectedHtml.includes("Chi phí nội bộ không báo khách"), false);
    assert.match(selectedHtml, /20\.000\.000/);
    assert.match(selectedHtml, /21\.600\.000/);

    const costsSelected = (await (await app.request(`/portal/api/projects/${p1Json.id}/costs`)).json()) as {
      summary: { totalQuoteExclVat: number; selectedCount: number; totalCount: number };
    };
    assert.equal(costsSelected.summary.selectedCount, 1);
    assert.equal(costsSelected.summary.totalCount, 2);
    assert.equal(costsSelected.summary.totalQuoteExclVat, 20000000);

    // Kiểm tra sản phẩm Bookmark có sẵn trong danh mục & luồng chọn sản phẩm -> tính SLA Bookmark (Custom + Mạ vàng + Ship TQ, và Có sẵn + Khắc tên đế gỗ)
    const prodsRes = (await (await app.request("/portal/api/products")).json()) as {
      ok: boolean;
      products: Array<{ id: number; name: string }>;
    };
    assert.equal(prodsRes.ok, true);
    const bookmark = prodsRes.products.find((p) => p.name === "Bookmark");
    assert.ok(bookmark, "Sản phẩm Bookmark phải được tạo sẵn");

    // Gắn Bookmark thiết kế riêng (có Mạ vàng 5 ngày + Ship Chính ngạch 18 ngày) vào dự án 1
    const addCustomRes = (await (
      await app.request(`/portal/api/projects/${p1Json.id}/products`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productId: bookmark.id,
          flowType: "customised",
          startDate: "2026-12-01",
          options: { goldPlating: true, goldPlatingDays: 5, shippingMethod: "official", shippingDays: 18 },
        }),
      })
    ).json()) as { ok: boolean; id: number; totalDays: number; stages: Array<{ title: string; slaDays: number }> };
    assert.equal(addCustomRes.ok, true);
    // 4 + 2 + 7 + 2 + 14 + 5 (mạ vàng) + 18 (chính ngạch) + 3 + 2 = 57 ngày
    assert.equal(addCustomRes.totalDays, 57);
    assert.equal(addCustomRes.stages.some((s) => s.title.includes("Mạ vàng")), true);

    // Chuyển sang ship Tiểu ngạch (3 ngày) & bỏ Mạ vàng -> 4 + 2 + 7 + 2 + 14 + 3 + 3 + 2 = 37 ngày
    const recalcUnofficial = (await (
      await app.request(`/portal/api/projects/${p1Json.id}/products/${addCustomRes.id}/recalculate-sla`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          options: { goldPlating: false, shippingMethod: "unofficial", shippingDays: 3 },
          rebuildStages: true,
        }),
      })
    ).json()) as { ok: boolean; totalDays: number };
    assert.equal(recalcUnofficial.ok, true);
    assert.equal(recalcUnofficial.totalDays, 37);

    // Gắn Bookmark có sẵn + tick Khắc tên đế gỗ (4 ngày) -> 1 + 4 + 2 (đóng gói) + 2 (bàn giao) = 9 ngày, đóng gói nối tiếp sau khắc tên
    const addReadyRes = (await (
      await app.request(`/portal/api/projects/${p1Json.id}/products`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productId: bookmark.id,
          flowType: "ready_stock",
          startDate: "2026-12-01",
          options: { woodEngraving: true, woodEngravingDays: 4 },
        }),
      })
    ).json()) as { ok: boolean; totalDays: number; stages: Array<{ title: string; startDate: string; endDate: string }> };
    assert.equal(addReadyRes.ok, true);
    assert.equal(addReadyRes.totalDays, 9);
    const engraveStage = addReadyRes.stages.find((s) => s.title === "Khắc tên đế gỗ")!;
    const packStage = addReadyRes.stages.find((s) => s.title === "Đóng gói")!;
    assert.equal(packStage.startDate, engraveStage.endDate);

    // Kiểm tra lưu VAT chi phí từng dòng (KM-03: phân biệt "" vs "none" vs "8" vs "10")
    await app.request(`/portal/api/projects/${p1Json.id}/costs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        item_name: "Freelance thiết kế (10%)",
        cost_amount: 2000000,
        quantity: 1,
        markup_factor: 1,
        vat_rate: "10",
      }),
    });
    await app.request(`/portal/api/projects/${p1Json.id}/costs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        item_name: "Chi phí không VAT",
        cost_amount: 500000,
        quantity: 1,
        markup_factor: 1,
        vat_rate: "none",
      }),
    });
    const vatCheckCosts = (await (await app.request(`/portal/api/projects/${p1Json.id}/costs`)).json()) as {
      costs: Array<{ item_name: string; vat_rate: string }>;
    };
    assert.equal(vatCheckCosts.costs.find((c) => c.item_name === "Freelance thiết kế (10%)")?.vat_rate, "10");
    assert.equal(vatCheckCosts.costs.find((c) => c.item_name === "Chi phí không VAT")?.vat_rate, "none");

    // KM-05 (Phương án B): Tắt bước Ship từ Trung Quốc về (includeShipping: false) -> bỏ bước ship TQ (34 ngày)
    const noShipRes = (await (
      await app.request(`/portal/api/projects/${p1Json.id}/products`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productId: bookmark.id,
          flowType: "customised",
          startDate: "2026-12-01",
          options: { goldPlating: false, includeShipping: false },
        }),
      })
    ).json()) as { ok: boolean; totalDays: number; stages: Array<{ title: string }> };
    assert.equal(noShipRes.ok, true);
    assert.equal(noShipRes.totalDays, 34);
    assert.equal(noShipRes.stages.some((s) => s.title.includes("Ship từ Trung Quốc")), false);

    // KM-01: Tách Doanh thu (SET A/B/C) độc lập khỏi Chi phí từng món — thêm chi phí không ghi đè doanh thu SET
    const pvepRes = (await (
      await app.request("/portal/api/projects/km-gift-template", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Dự án PVEP Demo", businessUnit: "KM Gift", customerId }),
      })
    ).json()) as { ok: boolean; id: number };
    assert.equal(pvepRes.ok, true);

    // Nhập Doanh thu SET A khi chưa có bất kỳ chi phí nào
    const revRes = await app.request(`/portal/api/projects/${pvepRes.id}/revenues`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        set_name: "SET A - Quà tặng PVEP",
        unit: "bộ",
        quantity: 100,
        unit_price_excl_vat: 500000,
        vat_percent: 8,
      }),
    });
    assert.equal(revRes.status, 200);

    const pvepBeforeCost = (await (await app.request(`/portal/api/projects/${pvepRes.id}/costs`)).json()) as {
      revenueSource: string;
      summary: { totalRevenue: number; totalCost: number; vatAmount: number; totalQuoteInclVat: number; estimatedProfit: number };
    };
    assert.equal(pvepBeforeCost.revenueSource, "revenues");
    assert.equal(pvepBeforeCost.summary.totalRevenue, 50000000);
    assert.equal(pvepBeforeCost.summary.vatAmount, 4000000);
    assert.equal(pvepBeforeCost.summary.totalQuoteInclVat, 54000000);
    assert.equal(pvepBeforeCost.summary.totalCost, 0);
    assert.equal(pvepBeforeCost.summary.estimatedProfit, 50000000);

    // Bổ sung chi phí từng món sau -> KHÔNG ghi đè Doanh thu SET A, chỉ trừ ra Lợi nhuận dự án
    await app.request(`/portal/api/projects/${pvepRes.id}/costs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ item_name: "Tượng PVEP", cost_amount: 20000000, quantity: 1, markup_factor: 2.0 }),
    });
    await app.request(`/portal/api/projects/${pvepRes.id}/costs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ item_name: "Hộp quà PVEP", cost_amount: 15000000, quantity: 1, markup_factor: 1.5 }),
    });

    const pvepAfterCost = (await (await app.request(`/portal/api/projects/${pvepRes.id}/costs`)).json()) as typeof pvepBeforeCost;
    assert.equal(pvepAfterCost.summary.totalRevenue, 50000000);
    assert.equal(pvepAfterCost.summary.totalCost, 35000000);
    assert.equal(pvepAfterCost.summary.estimatedProfit, 15000000);
  });
});
