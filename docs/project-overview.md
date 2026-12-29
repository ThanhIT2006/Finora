# Tổng Quan Dự Án Finora

## 1. Bài toán dự án

Trong quản lý tài chính cá nhân hằng ngày, người dùng thường gặp các khó khăn phổ biến:

- Ghi chép thu chi rời rạc qua ghi chú hoặc bảng tính, khó tổng hợp dòng tiền thực tế theo tháng.
- Không nắm rõ tỷ trọng chi tiêu của từng danh mục (Ăn uống, Hóa đơn, Mua sắm, Di chuyển, Giải trí...) và thiếu cảnh báo khi sắp vượt ngân sách.
- Mất nhiều thời gian nhập liệu thủ công từ hóa đơn giấy/ảnh chụp hoặc phân loại giao dịch lặp lại.
- Khó so sánh biến động tài chính giữa tháng hiện tại và các tháng trước để điều chỉnh thói quen chi tiêu kịp thời.

**Finora** giải quyết các vấn đề này bằng một ứng dụng web tập trung, hỗ trợ ghi nhận thu/chi nhanh, theo dõi ngân sách theo danh mục, trực quan hóa báo cáo tháng, khôi phục dữ liệu xóa nhầm qua Thùng rác và ứng dụng AI để giảm thao tác thủ công.

---

## 2. Đối tượng sử dụng

- **Người dùng cá nhân đã đăng ký tài khoản:** Toàn quyền quản lý giao dịch thu/chi, danh mục, ngân sách, xem báo cáo tháng, sử dụng các công cụ AI và quản lý thùng rác cá nhân (mỗi tài khoản có không gian dữ liệu độc lập).
- **Người dùng trải nghiệm nhanh (Chế độ Sandbox trên Frontend):** Dùng thử toàn bộ 12 màn hình và luồng thao tác với dữ liệu mẫu lưu cục bộ trong `localStorage` khi Backend chưa triển khai.

---

## 3. Các chức năng chính

1. **Quản lý thu nhập và chi tiêu:** Thêm, sửa, xem chi tiết, xóa mềm, tìm kiếm từ khóa, lọc theo tháng/năm, khoảng ngày (`DD/MM/YYYY`), loại (`thu`/`chi`), danh mục và phân trang.
2. **Quản lý danh mục thu chi:** Tách biệt danh mục Thu nhập và Chi tiêu; hỗ trợ bộ danh mục mặc định và danh mục tùy chỉnh với biểu tượng Material Symbols.
3. **Quản lý ngân sách theo danh mục:** Thiết lập hạn mức chi tiêu theo tháng cho từng danh mục chi; tự động tính số tiền đã chi, số dư còn lại, phần trăm sử dụng và trạng thái cảnh báo (`normal`, `warning`, `exceeded`).
4. **Thống kê và báo cáo tài chính theo tháng:** Hiển thị 4 chỉ số tổng quan, so sánh biến động với tháng liền trước, biểu đồ thu/chi theo tuần, xu hướng 6 tháng gần nhất và cơ cấu chi tiêu theo danh mục.
5. **Quản lý giao dịch đã xóa mềm và khôi phục dữ liệu (Thùng rác):** Lưu trữ tạm giao dịch, danh mục và ngân sách đã xóa mềm; hỗ trợ lọc, khôi phục từng mục/toàn bộ hoặc xóa vĩnh viễn.
6. **Xác thực và cài đặt cá nhân:** Đăng nhập, đăng ký, giữ phiên, cập nhật hồ sơ, đổi mật khẩu và cấu hình ngưỡng cảnh báo ngân sách, bật/tắt gợi ý AI.
7. **Tính năng AI:** Gợi ý phân loại giao dịch tự động, quét OCR hóa đơn từ hình ảnh và tổng hợp báo cáo chi tiêu theo tháng.

---

## 4. Các module nghiệp vụ

| Module | Giao diện Frontend (`frontend/src/pages/`) | Service Frontend (`frontend/src/services/`) | Phạm vi nghiệp vụ |
| --- | --- | --- | --- |
| **Authentication** | `LoginPage.tsx`, `RegisterPage.tsx` | `authService.ts` | Đăng nhập, đăng ký, khôi phục phiên, đăng xuất, vào chế độ Sandbox. |
| **Dashboard** | `DashboardPage.tsx` | `reportService.ts`, `transactionService.ts`, `budgetService.ts`, `aiService.ts` | Tổng hợp nhanh thu/chi/số dư/ngân sách và cảnh báo trong tháng. |
| **Transactions** | `TransactionsPage.tsx`, `TransactionFormPage.tsx` | `transactionService.ts`, `aiService.ts` | CRUD giao dịch thu/chi, lọc đa tiêu chí, phân trang, gợi ý danh mục AI. |
| **Categories** | `CategoriesPage.tsx` | `categoryService.ts` | Danh mục thu/chi mặc định và tùy chỉnh, đếm giao dịch liên kết, xóa mềm. |
| **Budgets** | `BudgetsPage.tsx` | `budgetService.ts` | Upsert hạn mức ngân sách theo tháng, theo dõi tiến độ và cảnh báo. |
| **Reports** | `ReportsPage.tsx` | `reportService.ts` | Báo cáo chi tiết theo tháng, xu hướng 6 tháng và biến động từng danh mục. |
| **Trash** | `TrashPage.tsx` | `trashService.ts` | Danh sách mục xóa mềm (`giao-dich`, `danh-muc`, `ngan-sach`), khôi phục/xóa cứng. |
| **User / Settings** | `SettingsPage.tsx` | `settingsService.ts` | Hồ sơ cá nhân, đổi mật khẩu, `preferences` và chuyển đổi chế độ `api`/`sandbox`. |
| **AI Features** | `ReceiptOCRPage.tsx`, `AISummaryPage.tsx`, `TransactionFormPage.tsx` | `aiService.ts` | Gợi ý danh mục, OCR hóa đơn và tổng hợp báo cáo chi tiêu tháng. |

---

## 5. Luồng nghiệp vụ quan trọng

1. **Luồng ghi nhận giao dịch & cập nhật ngân sách:**
   - Người dùng nhập giao dịch (thủ công hoặc từ kết quả OCR hóa đơn) -> Kiểm tra số tiền nguyên dương VND, ngày hợp lệ (`DD/MM/YYYY` trên UI, `YYYY-MM-DD` khi gửi API) và danh mục khớp loại `thu`/`chi` -> Lưu giao dịch -> Khi truy vấn Ngân sách hoặc Báo cáo tháng, hệ thống tổng hợp lại `spentAmount`, `remainingAmount`, `usagePercent` và `status`.
2. **Luồng Xóa mềm & Khôi phục dữ liệu:**
   - Khi người dùng xóa giao dịch, danh mục hoặc ngân sách từ màn hình chính, bản ghi chỉ được đánh dấu `deletedAt` (không mất dữ liệu ngay) và loại khỏi các phép tính ngân sách/báo cáo.
   - Tại màn hình Thùng rác, người dùng có thể khôi phục (`deletedAt = null`) để đưa dữ liệu trở lại báo cáo/danh sách, hoặc xóa vĩnh viễn khỏi hệ thống.
3. **Luồng chuyển đổi chế độ `sandbox` và `api`:**
   - Khi Backend chưa chạy hoặc ở chế độ dùng thử, Frontend định tuyến các lời gọi service sang `sandboxStore.ts` (`localStorage`). Khi chuyển sang `api`, cùng một tầng `services/` sẽ gọi REST API qua `apiClient.ts` mà không cần sửa giao diện.

---

## 6. Tính năng AI

1. **Tự động gợi ý phân loại giao dịch (`/ai/categorize`):**
   - Dựa trên mô tả và loại giao dịch (`thu`/`chi`), trả về `AiCategorySuggestion` (`categoryId`, `categoryName`, `confidence`, `reason`).
   - AI chỉ đóng vai trò **gợi ý**, người dùng xác nhận trước khi lưu giao dịch.
2. **OCR hóa đơn từ hình ảnh (`/ai/ocr-receipt`):**
   - Tiếp nhận ảnh hóa đơn (`JPG`/`PNG`/`WEBP`, tối đa 10MB), trích xuất tên cửa hàng (`merchant`), ngày hóa đơn (`receiptDate`), tổng tiền (`totalAmount`), danh mục gợi ý và danh sách mặt hàng (`items`).
   - Người dùng rà soát và chỉnh sửa dữ liệu trích xuất trước khi tạo giao dịch chính thức.
3. **AI tổng hợp báo cáo chi tiêu (`/ai/monthly-summary` và định hướng mở rộng):**
   - Tổng hợp nhận xét tổng quan, nhóm chi lớn nhất, biến động so với tháng trước, tình trạng ngân sách và khuyến nghị hành động dựa trên dữ liệu thực tế của tháng (không bịa số liệu khi `transactionCount === 0`).
   - **Mở rộng dự kiến:** Tổng hợp báo cáo chi tiêu bằng giọng nói (Text-to-Speech tiếng Việt) ở giai đoạn tích hợp AI.

---

## 7. Phạm vi đã có và chưa triển khai

### Đã có (Frontend — Hoàn thiện UI & Sandbox)
- Toàn bộ giao diện 12 trang chức năng responsive theo thiết kế Stitch.
- Hệ thống validation, định dạng VND/ngày tháng `DD/MM/YYYY` kèm unit test trong `frontend/src/utils/__tests__/`.
- Tầng `services/` gọi API chuẩn bị sẵn qua `apiClient.ts` và cơ chế mô phỏng đầy đủ trong `sandboxStore.ts`.
- Khung thư mục chuẩn bị cho Backend (`backend/src/main/java/com/finora/...` và `resources/db/migration/`).

### Chưa triển khai (Backend, Database & AI thực tế)
- **Backend Java Spring Boot + Gradle:** Chưa có mã nguồn Java, chưa khởi tạo Gradle project và chưa có REST API thật chạy trên server.
- **Database MySQL 8 & Flyway:** Chưa tạo cơ sở dữ liệu vật lý và chưa có file migration SQL; dữ liệu hiện tại mới là dữ liệu mẫu trong `localStorage` của chế độ Sandbox.
- **Dịch vụ AI thực tế & Voice AI:** Phân loại, OCR và tổng hợp tháng hiện chạy logic mô phỏng trong Sandbox; chưa tích hợp AI provider thật và chưa có tính năng phát báo cáo bằng giọng nói.
- **Xử lý quên mật khẩu qua email thật:** Modal quên mật khẩu trên `LoginPage` mới dừng ở giao diện UI.
