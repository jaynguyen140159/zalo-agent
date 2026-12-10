// % đã thanh toán của một khoản chi và dòng chữ tình trạng tương ứng (các chỗ khác vẫn đọc chữ "100%" / "tạm ứng")
export function paymentFromPercent(percent: unknown, legacyStatus?: string): { percent: number; status: string } {
  let pct = Number(percent);
  if (percent === undefined || percent === null || percent === "" || !Number.isFinite(pct)) {
    const s = String(legacyStatus ?? "");
    pct = s.includes("100%") ? 100 : Number(/(\d+)\s*%/.exec(s)?.[1] ?? 0);
  }
  pct = Math.min(100, Math.max(0, Math.round(pct)));
  return { percent: pct, status: pct === 0 ? "Chưa thanh toán" : pct === 100 ? "Đã TT 100%" : `Đã tạm ứng ${pct}%` };
}

// Nhập thẳng số tiền đã trả: % suy ra từ tiền, khoản trả đủ hoặc vượt coi như 100%
export function paymentFromAmount(amount: unknown, lineTotal: number): { amount: number; percent: number; status: string } {
  const paid = Math.max(0, Math.round(Number(amount) || 0));
  const pct = lineTotal > 0 ? Math.min(100, Math.round((paid / lineTotal) * 100)) : paid > 0 ? 100 : 0;
  return { amount: paid, percent: pct, status: pct === 0 && paid > 0 ? "Đã tạm ứng" : paymentFromPercent(pct).status };
}
