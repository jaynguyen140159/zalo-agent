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
