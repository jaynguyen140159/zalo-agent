// Các đợt thanh toán của khách hàng cho một dự án. Mỗi đợt chiếm một % tiền hàng; tiền VAT của cả dự án
// được chia cho các đợt được tích "gồm VAT" theo tỷ lệ tiền hàng của từng đợt, nên VAT luôn được thu đủ.
import { Hono } from "hono";
import { db } from "../../conversation/database.js";

export type PaymentInput = { label?: string; percent?: number; with_vat?: boolean | number; paid_amount?: number; paid_date?: string };
export type PaymentRow = {
  label: string;
  percent: number;
  with_vat: boolean;
  base: number;
  vat: number;
  amount: number;
  paid_amount: number;
  paid_date: string;
};

const MAX_INSTALLMENTS = 12;
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const money = (value: unknown) => Math.max(0, Math.round(Number(value) || 0));

// Giá trị hợp đồng hiện tại của dự án (sau mọi lần cập nhật sản phẩm), cùng cách tính với hợp đồng và phụ lục
export function projectTotals(projectId: number): { sub: number; vat: number; total: number } {
  const rows = db
    .prepare(
      `SELECT quantity, ROUND(unit_price_excl_vat * (1 - COALESCE(discount_percent, 0) / 100.0)) AS unit_price, vat_percent
       FROM pm_project_revenues WHERE project_id = ?`,
    )
    .all(projectId) as Array<{ quantity: number; unit_price: number; vat_percent: number }>;
  let sub = 0;
  let vat = 0;
  for (const row of rows) {
    const line = Math.round(Number(row.quantity) * Number(row.unit_price));
    sub += line;
    vat += Math.round((line * Number(row.vat_percent)) / 100);
  }
  return { sub, vat, total: sub + vat };
}

// Đợt cuối nhận phần dư làm tròn để tổng các đợt luôn khớp đúng giá trị hợp đồng
export function splitPayments(sub: number, vat: number, inputs: PaymentInput[]): PaymentRow[] {
  const percents = inputs.map((i) => Number(i.percent) || 0);
  const bases: number[] = [];
  let used = 0;
  inputs.forEach((_, k) => {
    const base = k === inputs.length - 1 ? sub - used : Math.round((sub * percents[k]) / 100);
    bases.push(base);
    used += base;
  });
  const vatIdx = inputs.map((i, k) => (i.with_vat ? k : -1)).filter((k) => k >= 0);
  const vatBase = vatIdx.reduce((sum, k) => sum + bases[k], 0);
  const vats = inputs.map(() => 0);
  let vatUsed = 0;
  vatIdx.forEach((k, n) => {
    const share = n === vatIdx.length - 1 ? vat - vatUsed : vatBase > 0 ? Math.round((vat * bases[k]) / vatBase) : Math.round(vat / vatIdx.length);
    vats[k] = share;
    vatUsed += share;
  });
  return inputs.map((i, k) => ({
    label: text(i.label) || `Đợt ${k + 1}`,
    percent: percents[k],
    with_vat: Boolean(i.with_vat),
    base: bases[k],
    vat: vats[k],
    amount: bases[k] + vats[k],
    paid_amount: money(i.paid_amount),
    paid_date: text(i.paid_date),
  }));
}

const scheduleOf = (projectId: number) => {
  const totals = projectTotals(projectId);
  const saved = db
    .prepare("SELECT label, percent, with_vat, paid_amount, paid_date FROM pm_customer_payments WHERE project_id = ? ORDER BY seq")
    .all(projectId) as Array<{ label: string; percent: number; with_vat: number; paid_amount: number; paid_date: string }>;
  const inputs: PaymentInput[] = saved.length ? saved : [{ label: "Đợt 1", percent: 100, with_vat: true }];
  const installments = splitPayments(totals.sub, totals.vat, inputs);
  const paid = installments.reduce((sum, i) => sum + i.paid_amount, 0);
  return { totals, saved: saved.length > 0, installments, paid, remaining: totals.total - paid };
};

export const customerPaymentRoutes = new Hono()
  .get("/", (c) => {
    const projectId = Number(c.req.query("project_id"));
    if (!projectId) return c.json({ ok: false, error: "Thiếu dự án" }, 400);
    return c.json({ ok: true, ...scheduleOf(projectId) });
  })
  .put("/", async (c) => {
    const body = await c.req.json<{ project_id?: number; installments?: PaymentInput[] }>();
    const projectId = Number(body.project_id);
    const inputs = Array.isArray(body.installments) ? body.installments : [];
    if (!projectId) return c.json({ ok: false, error: "Thiếu dự án" }, 400);
    if (inputs.length < 1 || inputs.length > MAX_INSTALLMENTS) {
      return c.json({ ok: false, error: `Cần từ 1 đến ${MAX_INSTALLMENTS} đợt thanh toán` }, 400);
    }
    if (inputs.some((i) => !(Number(i.percent) > 0))) return c.json({ ok: false, error: "Mỗi đợt phải có tỷ lệ lớn hơn 0%" }, 400);
    const totalPercent = inputs.reduce((sum, i) => sum + Number(i.percent), 0);
    if (Math.abs(totalPercent - 100) > 0.01) {
      return c.json({ ok: false, error: `Tổng tỷ lệ các đợt phải bằng 100% (hiện ${Math.round(totalPercent * 100) / 100}%)` }, 400);
    }
    const { sub, vat } = projectTotals(projectId);
    if (vat > 0 && !inputs.some((i) => i.with_vat)) {
      return c.json({ ok: false, error: "Phải chọn ít nhất một đợt thu tiền VAT" }, 400);
    }
    const rows = splitPayments(sub, vat, inputs);
    const insert = db.prepare(
      "INSERT INTO pm_customer_payments (project_id, seq, label, percent, with_vat, paid_amount, paid_date) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    db.exec("BEGIN");
    try {
      db.prepare("DELETE FROM pm_customer_payments WHERE project_id = ?").run(projectId);
      rows.forEach((r, k) => insert.run(projectId, k + 1, r.label, r.percent, r.with_vat ? 1 : 0, r.paid_amount, r.paid_date));
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
    return c.json({ ok: true, ...scheduleOf(projectId) });
  });
