# Khởi Minh Workspace (`zalo-agent`)

Hệ thống quản lý dự án, khách hàng, sản phẩm, SLA, tài chính, bộ chứng từ chuẩn **Khởi Minh CST** kết hợp **Zalo AI Agent** (hỗ trợ cả tài khoản Zalo cá nhân qua `zca-js` và Zalo Bot API chính thức).

- **Portal Quản lý Dự án & Tài chính:** `/portal`
- **Dashboard Zalo Agent:** `/` (mặc định cổng `3900`)
- **Công nghệ cốt lõi:** Node.js `>= 22.13`, TypeScript, Hono, SQLite (`node:sqlite`), Vercel AI SDK, `zca-js`.

---

## 1. Luồng Nghiệp Vụ Chính Trên `/portal`

Hệ thống vận hành theo quy trình khép kín 4 bước:

```
1. Khách hàng (Logo, MST, Đại diện, Loại DN/Lẻ)
   └─► 2. Dự án (Cố định mảng: KM Gift | KM Brand | Homeplanner)
          └─► 3. Sản phẩm & Timeline SLA (Customised / Có sẵn, NCC, Công việc con)
                 └─► 4. Tài chính Độc lập (Doanh thu vs Chi phí) & Xuất Chứng từ (PDF / Word / Excel)
```

---

## 2. Các Phân Hệ Tính Năng

### 2.1. Quản lý Khách hàng & Lợi nhuận Đa Dự án (`pm_customers`)
- Phân loại khách hàng: **Doanh nghiệp** hoặc **Khách hàng lẻ**.
- Lưu trữ đầy đủ: Tên đơn vị, MST, Người đại diện, SĐT, Ghi chú và **Logo khách hàng** (`logo_url` — tự động nén ảnh khi tải từ máy và hiển thị ở danh sách khách hàng + góc trên bên phải Báo giá).
- Một khách hàng có thể gắn nhiều dự án thuộc các mảng khác nhau (**KM Gift**, **KM Brand**, **Homeplanner**) và lọc tổng hợp theo từng mảng.
- Thẻ **Tổng Doanh thu** có ô tick **`☑ Gồm VAT`** để chuyển nhanh giữa doanh thu chưa VAT và đã bao gồm VAT (đồng bộ cả thẻ KPI lẫn bảng danh sách).

### 2.2. Danh mục Sản phẩm & Động cơ Tính SLA (`pm_products`, `src/drive/km-gift-sla.ts`)
- Quản lý danh mục sản phẩm chuẩn (có sẵn mẫu **Bookmark**) và tạo sản phẩm mới qua popup kèm tải ảnh sản phẩm trực tiếp.
- Hỗ trợ 2 nhánh tiến độ SLA tự động tính xuôi từ ngày chốt:
  - **Sản xuất theo yêu cầu (Customised):** Tùy chọn **Mạ vàng (4–5 ngày)**, tùy chọn **bật/tắt Ship Trung Quốc** (Chính ngạch `18 ngày` / Tiểu ngạch `3 ngày`).
  - **Hàng có sẵn (Ready Stock):** Tùy chọn **Khắc đế gỗ** (tùy chỉnh số ngày), tự động nối tiếp sang Đóng gói & Bàn giao.
- Cho phép gán **Nhà cung cấp (NCC)** cho từng giai đoạn và chỉnh sửa trực tiếp tên sản phẩm, đầu việc con ngay trên giao diện dự án.

### 2.3. Tài chính Dự án — 2 Bảng Độc Lập (`pm_project_revenues` & `pm_project_costs`)
- **Bảng 1 — Doanh thu Dự án (Độc lập):**
  - Thêm dòng nhanh 1-click (`+ Thêm dòng`), nhập trực tiếp hạng mục, ĐVT, SL, đơn giá chưa VAT, mức thuế VAT (`0% / 8% / 10%`), ghi chú.
  - Cột **Xóa (`✕`)** được ghim cố định bên phải (`sticky`) để luôn dễ thao tác.
  - Hoàn toàn độc lập, không bị ghi đè khi thêm/sửa Chi phí.
- **Bảng 2 — Chi phí Dự án:**
  - Liên kết từng khoản chi với **Sản phẩm** cụ thể (tự động điền tên & ảnh sản phẩm).
  - Hỗ trợ chọn thuế VAT/TNCN cho từng dòng (`Không thuế / 8% / 10%`), đính kèm chứng từ/hóa đơn và chọn đưa vào Báo giá.
- **Công thức Lợi nhuận & KPI:**
  - `Lợi nhuận ròng tạm tính = Doanh thu (chưa VAT) − Tổng chi phí (đã gồm VAT/TNCN)`.
  - Tô màu trực quan: **Đỏ** khi âm, **Xanh** khi dương, trung tính khi bằng `0`.
  - Ô tick **`☑ Gồm VAT`** ngay trên thẻ KPI Doanh thu để đối chiếu nhanh doanh thu trước/sau thuế.

### 2.4. Bộ Chứng từ Chuẩn Khởi Minh CST (Chỉnh sửa trực tiếp & Xuất đa định dạng)
Toàn bộ chứng từ dùng font chuẩn **`Times New Roman`** (khoanh vùng riêng trong khung xem trước, không ảnh hưởng font `Be Vietnam Pro` của giao diện web), hỗ trợ **bấm sửa trực tiếp trên tờ giấy** kèm thanh công cụ định dạng (**Cỡ chữ `9–24pt`**, **In đậm**, *In nghiêng*, <u>Gạch chân</u>, ~~Gạch ngang~~, Căn lề, Màu chữ, Hoàn tác/Làm lại):

| Chứng từ | Đặc điểm nổi bật |
|---|---|
| **Báo Giá** | Đúng mẫu Google Sheet Khởi Minh: Logo vuông chính thức + Logo khách hàng, dải vàng `#F1C232`, bảng 10 cột, thông tin thụ hưởng mặc định MB Bank `6699666366666`, khổ A4 ngang. |
| **Hợp Đồng / Đơn Đặt Hàng** | Có nút chuyển nhanh 2 mẫu: **Mẫu 1 — Đơn Đặt Hàng (KMCST)** (bảng 9 cột chiết khấu, bảng mô tả hình ảnh sản phẩm, thanh toán Đợt 1/Đợt 2 & định nghĩa Ngày Làm Việc) và **Mẫu 2 — Hợp Đồng Cung Cấp Hàng Hóa**. |
| **Nghiệm Thu (BBNT)** | Chuẩn mẫu `BIÊN BẢN GIAO NHẬN VÀ NGHIỆM THU HÀNG HÓA`, bảng 5 cột nền tiêu đề `#E7E6E6`, checklist nghiệm thu `☐`, khối chữ ký `15pt` in đậm. |
| **Giấy Đề Nghị Tạm Ứng** | Tùy chỉnh nhanh `%` tạm ứng (`50%` mặc định), tự động quy đổi số tiền bằng chữ tiếng Việt, sinh nội dung chuyển khoản không dấu & mã VietQR. |
| **Giấy Đề Nghị Thanh Toán** | Chuẩn mẫu Khởi Minh CST: tổng giá trị HĐ, số tiền đã tạm ứng, số tiền còn phải thanh toán (in đậm) + bằng chữ (đậm nghiêng) + thông tin chuyển khoản MB Bank. |

**Định dạng xuất file trên mọi chứng từ:**
- **`PDF (.pdf)`** — Xuất trực tiếp file A4 (ngang cho Báo giá, dọc lề chuẩn văn bản hành chính `[18, 16, 18, 22] mm` cho Hợp đồng/BBNT/ĐNTU/ĐNTT).
- **`Word (.doc)`** — Mở thẳng ở chế độ Print Layout trong Microsoft Word / Google Docs.
- **`Excel (.xls)`** — Mở trực tiếp trong Microsoft Excel / Google Sheets.
- **`In A4`** — In nhanh từ trình duyệt.

### 2.5. Zalo AI Agent, Lịch Hẹn & Báo Cáo Tiến Độ
- Hỗ trợ chạy song song **Tài khoản Zalo cá nhân** (`zca-js`, đăng nhập QR trên web) và **Zalo Bot API chính thức** (`bot-api.zaloplatforms.com`).
- 15 công cụ tích hợp (`web_search`, `web_fetch`, `kb_search` RAG FTS5, `save_memory`, `schedule_task`, `read_image`, `create_image`, `create_word_document`, `create_excel_file`, `send_file`, `tag_member`, `get_group_info`, `add_reaction`, `tai_video`, `get_datetime`) + **MCP Client** (HTTP, default-deny, mã hóa AES-256-GCM).
- Tự động nhận diện tin nhắn báo cáo tiến độ trong nhóm Zalo (`src/zalo-bot/bot-progress-reporter.ts`) để cập nhật tiến độ đầu việc vào DB.
- Phân quyền truy cập Portal với tài khoản **Admin** & **Tài khoản con**.

---

## 3. Cấu Trúc Thư Mục Chính

```text
src/
├── conversation/
│   └── database.ts                # Khởi tạo & migration schema SQLite (pm_customers, pm_projects, pm_products, pm_project_revenues, pm_project_costs, pm_quotations...)
├── drive/
│   ├── km-gift-sla.ts             # Động cơ tính lịch SLA Customised & Ready Stock (Bookmark / Quà tặng)
│   └── km-gift-sla.test.ts        # Unit test tính lịch SLA
├── server/routes/
│   ├── portal-routes.ts           # Toàn bộ REST API cho /portal (Khách hàng, Dự án, Sản phẩm, Doanh thu, Chi phí, Báo giá, Auth)
│   ├── portal-ui-html.ts          # Giao diện /portal & bộ sinh chứng từ + trình chỉnh sửa + xuất PDF/Word/Excel
│   ├── km-logo-data.ts            # Dữ liệu base64 logo chính thức Khởi Minh CST
│   ├── portal-auth.test.ts        # Test phân quyền & kiểm tra cú pháp inline JS của portal-ui-html.ts
│   ├── portal-customers.test.ts   # Test đa dự án & tính lợi nhuận khách hàng
│   └── portal-bot-schedules.test.ts
└── zalo-bot/
    ├── bot-message-router.ts      # Định tuyến tin nhắn Zalo Bot API
    └── bot-progress-reporter.ts   # Tự động cập nhật tiến độ công việc từ tin nhắn báo cáo
```

---

## 4. Cài Đặt, Chạy Local & Kiểm Thử

### Yêu cầu hệ thống
- Node.js `>= 22.13` (dùng built-in `node:sqlite`)
- `pnpm`

### Cài đặt & chạy phát triển
```bash
pnpm install
pnpm dev          # Chạy server + portal tại http://127.0.0.1:3900/portal
```

### Kiểm tra TypeScript & chạy bộ Unit Test Portal/Bot
```bash
pnpm tsc --noEmit
node --import tsx --test \
  src/drive/km-gift-sla.test.ts \
  src/server/routes/portal-auth.test.ts \
  src/server/routes/portal-customers.test.ts \
  src/server/routes/portal-bot-schedules.test.ts \
  src/zalo-bot/bot-progress-reporter.test.ts \
  src/zalo-bot/bot-message-router.test.ts
```

### Triển khai (Production / Dokploy)
- Push trực tiếp lên nhánh `main` của repository `github.com/jaynguyen140159/zalo-agent`.
- Dokploy trên VPS tự động build và deploy lại sau ~1–2 phút.
- Endpoint `/portal` luôn trả header `Cache-Control: no-store, no-cache, must-revalidate` để trình duyệt nhận bản cập nhật mới nhất ngay sau khi deploy.
