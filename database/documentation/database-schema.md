# Cấu Trúc Schema Database Finora (MySQL 8)

Tài liệu này mô tả tổng quan 8 bảng trong schema `finora_db` định nghĩa tại [database/sql/02_create_tables.sql](../sql/02_create_tables.sql) và đối chiếu trực tiếp với hiện trạng Frontend Finora (`frontend/src/types/index.ts`, `frontend/src/pages/`).

---

## 1. Phân loại mức độ sẵn sàng theo Frontend

| Nhóm bảng | Tên bảng | Trạng thái đối chiếu với Frontend hiện tại |
| --- | --- | --- |
| **Đã triển khai (Backend Phase 1)** | `users` | Đã có Flyway `V1__create_users_table.sql`, JPA Entity `User`, repository và API `POST /api/v1/auth/login`. |
| **Chưa triển khai — Cốt lõi (Khớp UI hiện tại)** | `user_preferences`, `categories`, `transaction_attachments`, `transactions`, `budgets` | Đã có màn hình UI và TypeScript types tương ứng ở Frontend; chưa triển khai bảng/migration ở Backend. |
| **Chưa triển khai — Đề xuất chuẩn hóa / mở rộng** | `accounts`, `financial_goals` | `accounts` chuẩn hóa từ chuỗi `paymentMethod`; `financial_goals` là bảng đề xuất mở rộng tương lai (**chưa có UI Frontend**). |

---

## 2. Chi tiết từng bảng

### 2.1. `users` *(Đã triển khai ở Backend Phase 1)*
- **Ý nghĩa:** Lưu trữ thông tin định danh tài khoản, vai trò, trạng thái hoạt động và mật khẩu băm BCrypt phục vụ đăng nhập.
- **Trường trọng tâm:** `id` (PK `BIGINT AUTO_INCREMENT`), `full_name`, `email`, `password`, `role` (mặc định `USER`), `status` (mặc định `ACTIVE`), `created_at`, `updated_at`.
- **Ràng buộc:** Email duy nhất (`uq_users_email`), `chk_users_role`, `chk_users_status`.
- **Ghi chú:** Trường `avatar_url` hoặc soft delete `deleted_at` cho user chưa đưa vào Phase 1 và có thể bổ sung qua migration Flyway tiếp theo khi xây dựng module Profile/CRUD user.

### 2.2. `user_preferences`
- **Ý nghĩa:** Lưu tùy chọn cá nhân hóa theo quan hệ `1-1` với `users` (khớp interface `UserPreferences`).
- **Trường trọng tâm:** `user_id` (PK, FK -> `users.id`), `currency` (`'VND'`), `date_format` (`'DD/MM/YYYY'`), `budget_alert_threshold` (`50..100`, mặc định `80`), `auto_ai_category_suggestion`, `created_at`, `updated_at`.

### 2.3. `accounts` *(Đề xuất chuẩn hóa)*
- **Ý nghĩa:** Lưu các ví/tài khoản thanh toán (`Ví MoMo`, `Chuyển khoản`, `Tiền mặt`, `Thẻ ghi nợ`, `Ví ZaloPay`).
- **Trường trọng tâm:** `id` (PK), `user_id` (FK -> `users.id`), `name`, `account_type` (`CASH` | `BANK` | `E_WALLET` | `CARD`), `initial_balance` (`BIGINT` VND), `is_default`, `created_at`, `updated_at`, `deleted_at`, `is_active`.
- **Ghi chú:** Frontend hiện lưu `paymentMethod` dạng chuỗi trên `Transaction`; bảng `accounts` giữ `account_id` tùy chọn trên `transactions` để nâng cấp dần mà không làm gãy contract Frontend.

### 2.4. `categories`
- **Ý nghĩa:** Quản lý danh mục thu nhập (`thu`) và chi tiêu (`chi`), gồm mẫu mặc định hệ thống (`user_id IS NULL, is_default = 1`) và danh mục của từng user (khớp interface `Category`).
- **Trường trọng tâm:** `id` (PK), `user_id` (FK -> `users.id`, nullable cho mẫu hệ thống), `name`, `type` (`thu` | `chi`), `icon` (Material Symbols), `is_default`, `created_at`, `updated_at`, `deleted_at`, `owner_scope` (generated), `is_active` (generated).
- **Ràng buộc:** `chk_categories_owner_default` đảm bảo không có bản ghi tùy chỉnh nào thiếu `user_id`; `uq_categories_owner_type_name_active` ngăn trùng tên danh mục trong cùng phạm vi & loại.

### 2.5. `transaction_attachments`
- **Ý nghĩa:** Lưu ảnh hóa đơn tải lên tính năng Receipt OCR và dữ liệu JSON trích xuất được (khớp interface `OcrReceiptResult`).
- **Trường trọng tâm:** `id` (PK, tương ứng `receiptId`), `user_id` (FK), `file_url`, `original_filename`, `mime_type` (`image/jpeg` | `image/png` | `image/webp`), `file_size_bytes` (<= 10MB), `merchant`, `receipt_date`, `extracted_total_amount`, `extracted_items_json` (`JSON`), `extraction_status` (`success` | `failed`), `error_message`, `created_at`, `updated_at`, `deleted_at`.

### 2.6. `transactions`
- **Ý nghĩa:** Bảng trung tâm lưu toàn bộ giao dịch thu/chi cá nhân (khớp interface `Transaction`).
- **Trường trọng tâm:** `id` (PK), `user_id` (FK), `category_id` (FK), `account_id` (FK nullable), `receipt_id` (FK + UNIQUE nullable), `type` (`thu` | `chi`), `amount` (`BIGINT > 0`), `transaction_date`, `description`, `payment_method`, `created_at`, `updated_at`, `deleted_at`.

### 2.7. `budgets`
- **Ý nghĩa:** Lưu hạn mức chi tiêu theo từng danh mục chi, tháng và năm (khớp interface `Budget`). Các trường tính toán (`spentAmount`, `remainingAmount`, `usagePercent`, `status`) được tính động khi truy vấn từ `transactions`.
- **Trường trọng tâm:** `id` (PK), `user_id` (FK), `category_id` (FK), `month` (`1..12`), `year` (`>= 2000`), `limit_amount` (`BIGINT > 0`), `created_at`, `updated_at`, `deleted_at`, `is_active`.

### 2.8. `financial_goals` *(Đề xuất mở rộng tương lai — Chưa có UI Frontend)*
- **Ý nghĩa:** Lưu mục tiêu tiết kiệm tài chính cá nhân (quỹ dự phòng, mua sắm lớn...).
- **Trường trọng tâm:** `id` (PK), `user_id` (FK), `account_id` (FK nullable), `name`, `target_amount` (`BIGINT > 0`), `current_amount` (`BIGINT >= 0`), `target_date`, `status` (`ACTIVE` | `COMPLETED` | `CANCELLED`), `created_at`, `updated_at`, `deleted_at`, `is_active`.
- **Ghi chú:** Chỉ đưa vào Flyway migration chính thức nếu đội dự án xác nhận triển khai tính năng này ở Frontend/Backend.
