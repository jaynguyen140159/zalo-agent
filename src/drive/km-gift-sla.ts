export type KmGiftFlowType = "customised" | "ready_stock";

export type SlaStageTemplate = {
  stepOrder: number;
  title: string;
  slaDays: number;
  phase: "pre_deposit" | "deposit" | "post_deposit";
  defaultTaskTitle: string;
  defaultChecklist: string[];
  vendorName?: string;
};

export type CalculatedSlaStage = SlaStageTemplate & {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
};

export const KM_GIFT_CUSTOMISED_FLOW: SlaStageTemplate[] = [
  {
    stepOrder: 1,
    title: "Báo giá",
    slaDays: 2,
    phase: "pre_deposit",
    defaultTaskTitle: "Lập & gửi báo giá quà tặng cho khách",
    defaultChecklist: ["Tiếp nhận yêu cầu & số lượng", "Tính cost & gửi bảng báo giá", "Khách phản hồi xác nhận giá"],
  },
  {
    stepOrder: 2,
    title: "Ký hợp đồng",
    slaDays: 2,
    phase: "pre_deposit",
    defaultTaskTitle: "Soạn & ký hợp đồng nguyên tắc / đơn hàng",
    defaultChecklist: ["Soạn dự thảo hợp đồng", "Hai bên duyệt điều khoản", "Ký kết hợp đồng chính thức"],
  },
  {
    stepOrder: 3,
    title: "Tạm ứng 50% HĐ",
    slaDays: 3,
    phase: "deposit",
    defaultTaskTitle: "Xác nhận thanh toán tạm ứng 50% HĐ",
    defaultChecklist: ["Gửi đề nghị tạm ứng 50%", "Kế toán xác nhận tiền về tài khoản"],
  },
  {
    stepOrder: 4,
    title: "Thiết kế",
    slaDays: 7,
    phase: "post_deposit",
    defaultTaskTitle: "Thiết kế mẫu & mockup in ấn logo",
    defaultChecklist: ["Lên moodboard & concept chủ đạo", "Thiết kế bản vẽ 2D & quy cách", "Dựng phối cảnh 3D mockup sản phẩm"],
  },
  {
    stepOrder: 5,
    title: "Chốt thiết kế",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Gửi khách duyệt & ký chốt file thiết kế cuối",
    defaultChecklist: ["Gửi khách duyệt mẫu thiết kế", "Chốt file in ấn/sản xuất cuối cùng"],
  },
  {
    stepOrder: 6,
    title: "Sản xuất",
    slaDays: 14,
    phase: "post_deposit",
    defaultTaskTitle: "Triển khai sản xuất & gia công hàng loạt",
    defaultChecklist: ["Chuẩn bị vật tư & khuôn mẫu", "Gia công sản xuất hàng loạt", "Hoàn thiện bề mặt & phụ kiện"],
  },
  {
    stepOrder: 7,
    title: "Kiểm hàng",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "QC kiểm tra chất lượng & số lượng thành phẩm",
    defaultChecklist: ["Kiểm đếm đủ số lượng đơn hàng", "QC kiểm tra chất lượng & ngoại quan"],
  },
  {
    stepOrder: 8,
    title: "Đóng gói",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Đóng gói hộp quà, tem nhãn & chuẩn bị giao",
    defaultChecklist: ["In ấn hộp quà & tem nhãn", "Đóng gói thành phẩm vào hộp"],
  },
  {
    stepOrder: 9,
    title: "Bàn giao + BBNT + ĐNTT",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Giao hàng, ký BBNT & gửi ĐNTT phần còn lại",
    defaultChecklist: ["Vận chuyển bàn giao cho khách", "Ký Biên bản nghiệm thu (BBNT)", "Gửi Đề nghị thanh toán (ĐNTT) phần còn lại"],
  },
];

export const KM_GIFT_READY_STOCK_FLOW: SlaStageTemplate[] = [
  {
    stepOrder: 1,
    title: "Báo giá",
    slaDays: 1,
    phase: "pre_deposit",
    defaultTaskTitle: "Báo giá sản phẩm có sẵn & kiểm tồn kho",
    defaultChecklist: ["Kiểm tồn kho & xác nhận mẫu", "Gửi báo giá khách hàng"],
  },
  {
    stepOrder: 2,
    title: "Ký hợp đồng",
    slaDays: 1,
    phase: "pre_deposit",
    defaultTaskTitle: "Ký hợp đồng / xác nhận đơn hàng",
    defaultChecklist: ["Soạn hợp đồng / đơn đặt hàng", "Hai bên ký xác nhận"],
  },
  {
    stepOrder: 3,
    title: "Tạm ứng 50% HĐ",
    slaDays: 3,
    phase: "deposit",
    defaultTaskTitle: "Xác nhận thanh toán tạm ứng 50% HĐ",
    defaultChecklist: ["Gửi đề nghị tạm ứng 50%", "Xác nhận tiền về tài khoản"],
  },
  {
    stepOrder: 4,
    title: "Đóng gói",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Soạn hàng từ kho & đóng gói theo yêu cầu",
    defaultChecklist: ["Xuất kho đủ số lượng", "Đóng gói hộp & tem nhãn"],
  },
  {
    stepOrder: 5,
    title: "Bàn giao + ĐNTT",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Bàn giao hàng hóa & gửi ĐNTT thanh toán",
    defaultChecklist: ["Giao hàng tận nơi", "Gửi Đề nghị thanh toán phần còn lại"],
  },
];

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export type ProductSlaOptions = {
  goldPlating?: boolean;
  goldPlatingDays?: number;
  includeShipping?: boolean;
  shippingMethod?: "official" | "unofficial";
  shippingDays?: number;
  woodEngraving?: boolean;
  woodEngravingDays?: number;
};

export type ProductStageDef = {
  title: string;
  slaDays: number;
  phase?: "pre_deposit" | "deposit" | "post_deposit";
  defaultTaskTitle?: string;
  defaultChecklist?: string[];
  kind?: "normal" | "gold_plating" | "shipping" | "wood_engraving";
  vendorName?: string;
};

export const BOOKMARK_CUSTOM_STAGES: ProductStageDef[] = [
  {
    title: "Thiết kế",
    slaDays: 4,
    phase: "post_deposit",
    defaultTaskTitle: "Thiết kế mẫu Bookmark theo yêu cầu khách hàng",
    defaultChecklist: ["Tiếp nhận brief & ý tưởng", "Lên bản vẽ 2D/3D Bookmark"],
    kind: "normal",
  },
  {
    title: "Chốt thiết kế",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Gửi khách duyệt & ký chốt file thiết kế Bookmark",
    defaultChecklist: ["Gửi khách duyệt thiết kế", "Chốt file sản xuất mẫu"],
    kind: "normal",
  },
  {
    title: "Sản xuất mẫu",
    slaDays: 7,
    phase: "post_deposit",
    defaultTaskTitle: "Gia công sản xuất mẫu Bookmark",
    defaultChecklist: ["Làm khuôn & gia công mẫu", "Kiểm tra mẫu hoàn thiện"],
    kind: "normal",
  },
  {
    title: "Khách hàng xác nhận mẫu",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Gửi mẫu cho khách kiểm tra & xác nhận sản xuất hàng loạt",
    defaultChecklist: ["Gửi mẫu thực tế/ảnh cho khách", "Khách xác nhận duyệt mẫu"],
    kind: "normal",
  },
  {
    title: "Sản xuất hàng loạt",
    slaDays: 14,
    phase: "post_deposit",
    defaultTaskTitle: "Triển khai sản xuất hàng loạt Bookmark (đồng/kim loại)",
    defaultChecklist: ["Sản xuất phôi hàng loạt", "Hoàn thiện bề mặt & kiểm soát chất lượng"],
    kind: "normal",
  },
  {
    title: "Mạ vàng (đồng/vàng)",
    slaDays: 5,
    phase: "post_deposit",
    defaultTaskTitle: "Gia công mạ vàng hoàn thiện bề mặt Bookmark (4-5 ngày)",
    defaultChecklist: ["Xử lý bề mặt đồng", "Mạ vàng & kiểm tra độ bóng màu"],
    kind: "gold_plating",
  },
  {
    title: "Ship từ Trung Quốc về",
    slaDays: 18,
    phase: "post_deposit",
    defaultTaskTitle: "Vận chuyển hàng từ Trung Quốc về kho Việt Nam",
    defaultChecklist: ["Đóng kiện & gửi hàng tại xưởng TQ", "Theo dõi vận chuyển & thông quan về kho VN"],
    kind: "shipping",
  },
  {
    title: "Kiểm kê & đóng gói",
    slaDays: 3,
    phase: "post_deposit",
    defaultTaskTitle: "Kiểm kê số lượng, QC chất lượng & đóng gói hộp quà",
    defaultChecklist: ["Kiểm đếm đủ số lượng", "QC thành phẩm & đóng gói hoàn chỉnh"],
    kind: "normal",
  },
  {
    title: "Bàn giao + BBNT + ĐNTT",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Bàn giao đơn hàng, ký BBNT & gửi ĐNTT phần còn lại",
    defaultChecklist: ["Giao hàng cho khách", "Ký BBNT & gửi ĐNTT"],
    kind: "normal",
  },
];

export const BOOKMARK_READY_STOCK_STAGES: ProductStageDef[] = [
  {
    title: "Báo giá, kiểm tồn kho & xác nhận đơn",
    slaDays: 1,
    phase: "pre_deposit",
    defaultTaskTitle: "Báo giá Bookmark có sẵn, kiểm tồn kho & xác nhận mẫu khách đặt",
    defaultChecklist: ["Kiểm tồn kho mẫu Bookmark", "Xác nhận số lượng & nhu cầu khắc tên đế gỗ", "Chốt báo giá & đơn hàng"],
    kind: "normal",
  },
  {
    title: "Khắc tên đế gỗ",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Khắc tên / logo lên đế gỗ theo yêu cầu khách hàng",
    defaultChecklist: ["Chốt nội dung khắc tên đế gỗ", "Triển khai khắc laser & kiểm tra"],
    kind: "wood_engraving",
  },
  {
    title: "Đóng gói",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Kiểm hàng & đóng gói Bookmark hoàn thiện",
    defaultChecklist: ["Xuất kho đủ số lượng", "Đóng gói hộp quà & tem nhãn"],
    kind: "normal",
  },
  {
    title: "Bàn giao + ĐNTT",
    slaDays: 2,
    phase: "post_deposit",
    defaultTaskTitle: "Bàn giao đơn hàng Bookmark & gửi ĐNTT thanh toán",
    defaultChecklist: ["Giao hàng tận nơi cho khách", "Ký xác nhận & gửi ĐNTT"],
    kind: "normal",
  },
];

export function calculateProductSchedule(params: {
  flowType: KmGiftFlowType;
  depositDate: string;
  customStages?: ProductStageDef[];
  readyStages?: ProductStageDef[];
  options?: ProductSlaOptions;
  slaOverrides?: Record<string, number>;
}): { stages: CalculatedSlaStage[]; totalDays: number; estimatedFinishDate: string } {
  const opts = params.options || {};
  const rawDefs =
    params.flowType === "ready_stock"
      ? (params.readyStages && params.readyStages.length > 0 ? params.readyStages : BOOKMARK_READY_STOCK_STAGES)
      : (params.customStages && params.customStages.length > 0 ? params.customStages : BOOKMARK_CUSTOM_STAGES);

  const activeDefs: SlaStageTemplate[] = [];
  let order = 1;
  for (const def of rawDefs) {
    if (def.kind === "gold_plating") {
      if (!opts.goldPlating) continue;
      const gDays =
        typeof opts.goldPlatingDays === "number" && Number.isFinite(opts.goldPlatingDays)
          ? Math.max(1, Math.round(opts.goldPlatingDays))
          : def.slaDays;
      activeDefs.push({
        stepOrder: order++,
        title: def.title,
        slaDays: gDays,
        phase: def.phase || "post_deposit",
        defaultTaskTitle: def.defaultTaskTitle || def.title,
        defaultChecklist: def.defaultChecklist || [],
        vendorName: def.vendorName || "",
      });
      continue;
    }

    if (def.kind === "shipping") {
      if (opts.includeShipping === false) continue;
      const method = opts.shippingMethod === "unofficial" ? "unofficial" : "official";
      const defaultShipDays = method === "unofficial" ? 3 : 18;
      const shipDays =
        typeof opts.shippingDays === "number" && Number.isFinite(opts.shippingDays) && opts.shippingDays > 0
          ? Math.round(opts.shippingDays)
          : defaultShipDays;
      const shipLabel = method === "unofficial" ? "Tiểu ngạch" : "Chính ngạch";
      activeDefs.push({
        stepOrder: order++,
        title: `${def.title} (${shipLabel})`,
        slaDays: shipDays,
        phase: def.phase || "post_deposit",
        defaultTaskTitle: `${def.defaultTaskTitle || def.title} — ${shipLabel}`,
        defaultChecklist: def.defaultChecklist || [],
        vendorName: def.vendorName || "",
      });
      continue;
    }

    if (def.kind === "wood_engraving") {
      if (!opts.woodEngraving) continue;
      const engDays =
        typeof opts.woodEngravingDays === "number" && Number.isFinite(opts.woodEngravingDays)
          ? Math.max(0, Math.round(opts.woodEngravingDays))
          : def.slaDays;
      activeDefs.push({
        stepOrder: order++,
        title: def.title,
        slaDays: engDays,
        phase: def.phase || "post_deposit",
        defaultTaskTitle: def.defaultTaskTitle || def.title,
        defaultChecklist: def.defaultChecklist || [],
        vendorName: def.vendorName || "",
      });
      continue;
    }

    activeDefs.push({
      stepOrder: order++,
      title: def.title,
      slaDays: Math.max(0, Number(def.slaDays) || 0),
      phase: def.phase || "post_deposit",
      defaultTaskTitle: def.defaultTaskTitle || def.title,
      defaultChecklist: def.defaultChecklist || [],
      vendorName: def.vendorName || "",
    });
  }

  const anchor = params.depositDate || new Date().toISOString().slice(0, 10);
  const stages: CalculatedSlaStage[] = [];
  let cursor = anchor;
  let totalDays = 0;

  for (const st of activeDefs) {
    const slaDays =
      params.slaOverrides && typeof params.slaOverrides[st.title] === "number"
        ? Math.max(0, params.slaOverrides[st.title]!)
        : st.slaDays;
    const startDate = cursor;
    const endDate = addDaysIso(startDate, slaDays);
    stages.push({ ...st, slaDays, startDate, endDate });
    cursor = endDate;
    totalDays += slaDays;
  }

  return {
    stages,
    totalDays,
    estimatedFinishDate: cursor,
  };
}

/**
 * Tính lịch SLA dây chuyền xuôi từ mốc ngày bắt đầu (hoặc ngày ký HĐ / tạm ứng).
 * Mọi bước theo đúng thứ tự stepOrder 1 -> N đều cộng dồn xuôi về sau, không tính lùi.
 */
export function calculateKmGiftSchedule(params: {
  flowType: KmGiftFlowType;
  depositDate: string; // YYYY-MM-DD
  slaOverrides?: Record<string, number>;
}): CalculatedSlaStage[] {
  const template = params.flowType === "ready_stock" ? KM_GIFT_READY_STOCK_FLOW : KM_GIFT_CUSTOMISED_FLOW;
  const anchor = params.depositDate || new Date().toISOString().slice(0, 10);

  const stagesWithSla = template.map((st) => ({
    ...st,
    slaDays:
      params.slaOverrides && typeof params.slaOverrides[st.title] === "number"
        ? Math.max(0, params.slaOverrides[st.title]!)
        : st.slaDays,
  }));

  const results: CalculatedSlaStage[] = [];
  let cursorForward = anchor;
  for (const st of stagesWithSla) {
    const startDate = cursorForward;
    const endDate = addDaysIso(startDate, st.slaDays);
    results.push({ ...st, startDate, endDate });
    cursorForward = endDate;
  }

  return results;
}
