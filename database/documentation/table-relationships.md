# Quan Hệ Giữa Các Bảng — Finora Database (MySQL 8)

Tài liệu này mô tả chi tiết toàn bộ khóa ngoại, cardinality, cơ chế xóa mềm và lý do thiết kế các liên kết trong [database/sql/02_create_tables.sql](../sql/02_create_tables.sql) và [finora-erd.md](../diagrams/finora-erd.md).

---

## 1. Bảng tổng hợp quan hệ

| Bảng cha (1 / 0..1) | Bảng con (1 / 0..N / 0..1) | Cardinality | Khóa ngoại & Quy tắc `ON DELETE` | Mục đích & Lý do thiết kế |
| --- | --- | --- | --- | --- |
| `users` | `user_preferences` | `1 : 1` | `user_preferences.user_id` -> `users(id)` (`ON DELETE CASCADE`) | Tách cài đặt cá nhân khỏi bảng xác thực; dùng `user_id` làm cả PK và FK để ép buộc quan hệ 1-1 chặt chẽ. |
| `users` | `accounts` | `1 : 0..N` | `accounts.user_id` -> `users(id)` (`RESTRICT`) | Mỗi người dùng sở hữu danh sách ví/phương thức thanh toán riêng biệt. |
| `users` | `categories` | `0..1 : 0..N` | `categories.user_id` -> `users(id)` (`ON DELETE RESTRICT`) | Cho phép `user_id IS NULL` cho bộ 13 danh mục mẫu hệ thống (`is_default = 1`), còn danh mục người dùng gắn `user_id` cụ thể để cách ly dữ liệu. Dùng `RESTRICT` để tương thích với cột sinh `owner_scope` trong MySQL 8. |
| `users` | `transaction_attachments` | `1 : 0..N` | `transaction_attachments.user_id` -> `users(id)` (`RESTRICT`) | Cô lập ảnh hóa đơn OCR theo từng chủ sở hữu. |
| `users` | `transactions` | `1 : 0..N` | `transactions.user_id` -> `users(id)` (`RESTRICT`) | Tối ưu truy vấn theo `user_id` và bảo toàn dữ liệu khi dùng Soft Delete. |
| `users` | `budgets` | `1 : 0..N` | `budgets.user_id` -> `users(id)` (`RESTRICT`) | Mỗi người dùng tự thiết lập hạn mức chi tiêu theo tháng. |
| `users` | `financial_goals` | `1 : 0..N` | `financial_goals.user_id` -> `users(id)` (`RESTRICT`) | Mỗi người dùng quản lý mục tiêu tiết kiệm riêng (bảng mở rộng). |
| `categories` | `transactions` | `1 : 0..N` | `transactions.category_id` -> `categories(id)` (`RESTRICT`) | Phân loại mỗi giao dịch vào đúng 1 danh mục; không dùng `CASCADE` để không mất giao dịch khi danh mục vào Thùng rác. |
| `categories` | `budgets` | `1 : 0..N` | `budgets.category_id` -> `categories(id)` (`RESTRICT`) | Áp dụng hạn mức ngân sách cho từng danh mục chi tiêu. |
| `accounts` | `transactions` | `0..1 : 0..N` | `transactions.account_id` -> `accounts(id)` (`ON DELETE SET NULL`) | Liên kết tùy chọn giữa giao dịch và ví; nếu chưa bật quản lý ví vẫn hoạt động bình thường nhờ cột `payment_method`. |
| `accounts` | `financial_goals` | `0..1 : 0..N` | `financial_goals.account_id` -> `accounts(id)` (`ON DELETE SET NULL`) | Liên kết tùy chọn mục tiêu tiết kiệm với một ví tích lũy cụ thể. |
| `transaction_attachments` | `transactions` | `0..1 : 0..1` | `transactions.receipt_id` -> `transaction_attachments(id)` (`ON DELETE SET NULL`, `UNIQUE`) | Ràng buộc `UNIQUE` trên `receipt_id` (cho phép nhiều `NULL`) đảm bảo một hóa đơn OCR khi xác nhận chỉ gắn tối đa với 1 giao dịch chính thức. |

---

## 2. Cơ chế Soft Delete và Khôi phục dữ liệu (Thùng rác)

1. **Cách lưu trạng thái xóa mềm:**
   - Các bảng `users`, `accounts`, `categories`, `transaction_attachments`, `transactions`, `budgets`, `financial_goals` đều có `deleted_at DATETIME(6) NULL`.
   - Bản ghi đang hoạt động: `deleted_at IS NULL`.
   - Bản ghi trong Thùng rác: `deleted_at IS NOT NULL`.
2. **Cách xử lý Unique Constraint khi có Soft Delete trên MySQL 8:**
   - Các bảng cần duy nhất tên/email/ngân sách (`users`, `accounts`, `categories`, `budgets`, `financial_goals`) sử dụng cột sinh:
     `is_active TINYINT(1) GENERATED ALWAYS AS (IF(deleted_at IS NULL, 1, NULL)) STORED`.
   - Vì MySQL cho phép nhiều giá trị `NULL` trùng nhau trong `UNIQUE KEY`, bản ghi đã xóa mềm (`is_active = NULL`) không chặn người dùng tạo lại danh mục/ngân sách cùng tên, đồng thời vẫn ngăn tuyệt đối trùng lặp ở các bản ghi đang hoạt động (`is_active = 1`).
3. **Lưu ý khi khôi phục (`POST /api/v1/trash/restore`):**
   - Trước khi đặt `deleted_at = NULL`, tầng Service cần kiểm tra xung đột unique (ví dụ đã có ngân sách khác cùng `(user_id, category_id, month, year)` đang active) để trả về `409 Conflict` rõ ràng.

---

## 3. Lý do không có bảng quan hệ N-N

- Trong phạm vi nghiệp vụ hiện tại của Finora, mỗi `transaction` thuộc về đúng 1 `category` (`1-N`) và mỗi `budget` áp dụng cho đúng 1 `category` trong 1 tháng (`1-N`).
- Chưa phát sinh nhu cầu gán nhiều thẻ (tags) cho một giao dịch hoặc nhiều người dùng dùng chung một ví/ngân sách (shared wallet). Nếu phát triển các tính năng đó ở phiên bản sau, có thể bổ sung bảng trung gian `transaction_tags` hoặc `account_members` qua Flyway migration mới.
