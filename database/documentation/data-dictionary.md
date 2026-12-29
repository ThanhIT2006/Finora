# Từ Điển Dữ Liệu — Finora Database (MySQL 8)

Tài liệu liệt kê đầy đủ các trường của bảng `users` (**đã triển khai** ở Backend Phase 1 qua `V1__create_users_table.sql`) và 7 bảng **dự kiến** cho các giai đoạn sau trong [database/sql/02_create_tables.sql](../sql/02_create_tables.sql).

---

## 1. Bảng `users` *(Đã triển khai — Backend Phase 1)*

| Tên cột | Kiểu dữ liệu | Nullable | Mặc định | Ràng buộc & Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT` | `NO` | `AUTO_INCREMENT` | `PK` (`pk_users`) — Khóa chính người dùng |
| `full_name` | `VARCHAR(100)` | `NO` | — | Họ và tên hiển thị |
| `email` | `VARCHAR(255)` | `NO` | — | Email đăng nhập (`uq_users_email`) |
| `password` | `VARCHAR(255)` | `NO` | — | Chuỗi băm BCrypt mật khẩu |
| `role` | `VARCHAR(30)` | `NO` | `'USER'` | `CHECK IN ('USER', 'ADMIN')` — Vai trò người dùng |
| `status` | `VARCHAR(20)` | `NO` | `'ACTIVE'` | `CHECK IN ('ACTIVE', 'LOCKED', 'INACTIVE')` — Trạng thái cho phép đăng nhập |
| `created_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6)` | Thời điểm tạo (UTC) |
| `updated_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | Thời điểm cập nhật gần nhất |

---

## 2. Bảng `user_preferences` *(Dự kiến — Chưa triển khai)*

| Tên cột | Kiểu dữ liệu | Nullable | Mặc định | Ràng buộc & Ý nghĩa |
| --- | --- | --- | --- | --- |
| `user_id` | `BIGINT` | `NO` | — | `PK`, `FK -> users(id)` (`ON DELETE CASCADE`) |
| `currency` | `VARCHAR(10)` | `NO` | `'VND'` | Đơn vị tiền tệ hiển thị |
| `date_format` | `VARCHAR(20)` | `NO` | `'DD/MM/YYYY'` | Định dạng ngày hiển thị |
| `budget_alert_threshold` | `TINYINT UNSIGNED` | `NO` | `80` | `CHECK (50..100)` — Ngưỡng cảnh báo ngân sách (%) |
| `auto_ai_category_suggestion` | `TINYINT(1)` | `NO` | `1` | Bật (`1`) / tắt (`0`) gợi ý AI tự động |
| `created_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6)` | Thời điểm tạo |
| `updated_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | Thời điểm cập nhật |

---

## 3. Bảng `accounts` *(Đề xuất chuẩn hóa mở rộng — Chưa triển khai)*

| Tên cột | Kiểu dữ liệu | Nullable | Mặc định | Ràng buộc & Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `CHAR(36)` | `NO` | — | `PK` (`pk_accounts`) — UUID ví/tài khoản |
| `user_id` | `BIGINT` | `NO` | — | `FK -> users(id)` — Chủ sở hữu |
| `name` | `VARCHAR(100)` | `NO` | — | Tên ví (`uq_accounts_user_name_active`) |
| `account_type` | `VARCHAR(30)` | `NO` | — | `CHECK IN ('CASH', 'BANK', 'E_WALLET', 'CARD')` |
| `initial_balance` | `BIGINT` | `NO` | `0` | Số dư ban đầu (VND) |
| `is_default` | `TINYINT(1)` | `NO` | `0` | Ví mặc định (`1` = có, `0` = không) |
| `created_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6)` | Thời điểm tạo |
| `updated_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | Thời điểm cập nhật |
| `deleted_at` | `DATETIME(6)` | `YES` | `NULL` | Thời điểm xóa mềm |
| `is_active` | `TINYINT(1)` | `YES` | `GENERATED STORED` | Hỗ trợ unique khi chưa xóa mềm |

---

## 4. Bảng `categories` *(Dự kiến — Chưa triển khai)*

| Tên cột | Kiểu dữ liệu | Nullable | Mặc định | Ràng buộc & Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `CHAR(36)` | `NO` | — | `PK` (`pk_categories`) — UUID danh mục |
| `user_id` | `BIGINT` | `YES` | `NULL` | `FK -> users(id)` (`ON DELETE RESTRICT`); `NULL` cho mẫu mặc định hệ thống |
| `name` | `VARCHAR(80)` | `NO` | — | Tên danh mục |
| `type` | `VARCHAR(10)` | `NO` | — | `CHECK IN ('thu', 'chi')` |
| `icon` | `VARCHAR(64)` | `NO` | — | Tên icon Material Symbols Outlined |
| `is_default` | `TINYINT(1)` | `NO` | `0` | `1` nếu là danh mục mặc định; `CHECK (is_default = 1 OR user_id IS NOT NULL)` |
| `created_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6)` | Thời điểm tạo |
| `updated_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | Thời điểm cập nhật |
| `deleted_at` | `DATETIME(6)` | `YES` | `NULL` | Thời điểm xóa mềm |
| `owner_scope` | `VARCHAR(36)` | `NO` | `GENERATED STORED` | `COALESCE(CAST(user_id AS CHAR(36)), 'SYSTEM')` |
| `is_active` | `TINYINT(1)` | `YES` | `GENERATED STORED` | `1` khi chưa xóa, `NULL` khi đã xóa mềm |

---

## 5. Bảng `transaction_attachments` *(Dự kiến — Chưa triển khai)*

| Tên cột | Kiểu dữ liệu | Nullable | Mặc định | Ràng buộc & Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `CHAR(36)` | `NO` | — | `PK` (`pk_transaction_attachments`) — UUID hóa đơn (`receiptId`) |
| `user_id` | `BIGINT` | `NO` | — | `FK -> users(id)` — Người tải lên |
| `file_url` | `TEXT` | `NO` | — | Đường dẫn lưu trữ tệp ảnh |
| `original_filename` | `VARCHAR(255)` | `YES` | `NULL` | Tên tệp gốc |
| `mime_type` | `VARCHAR(50)` | `NO` | — | `CHECK IN ('image/jpeg', 'image/png', 'image/webp')` |
| `file_size_bytes` | `INT UNSIGNED` | `NO` | — | `CHECK (> 0 AND <= 10485760)` — Tối đa 10MB |
| `merchant` | `VARCHAR(150)` | `YES` | `NULL` | Tên cửa hàng trích xuất từ OCR |
| `receipt_date` | `DATE` | `YES` | `NULL` | Ngày ghi trên hóa đơn |
| `extracted_total_amount` | `BIGINT` | `YES` | `NULL` | Tổng tiền OCR trích xuất (VND) |
| `extracted_items_json` | `JSON` | `YES` | `NULL` | Danh sách dòng hàng hóa (`ReceiptLineItem[]`) |
| `extraction_status` | `VARCHAR(20)` | `NO` | — | `CHECK IN ('success', 'failed')` |
| `error_message` | `TEXT` | `YES` | `NULL` | Lỗi chi tiết khi trích xuất thất bại |
| `created_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6)` | Thời điểm tạo |
| `updated_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | Thời điểm cập nhật |
| `deleted_at` | `DATETIME(6)` | `YES` | `NULL` | Thời điểm xóa mềm |

---

## 6. Bảng `transactions` *(Dự kiến — Chưa triển khai)*

| Tên cột | Kiểu dữ liệu | Nullable | Mặc định | Ràng buộc & Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `CHAR(36)` | `NO` | — | `PK` (`pk_transactions`) — UUID giao dịch |
| `user_id` | `BIGINT` | `NO` | — | `FK -> users(id)` — Chủ sở hữu |
| `category_id` | `CHAR(36)` | `NO` | — | `FK -> categories(id)` — Danh mục phân loại |
| `account_id` | `CHAR(36)` | `YES` | `NULL` | `FK -> accounts(id)` (`ON DELETE SET NULL`) |
| `receipt_id` | `CHAR(36)` | `YES` | `NULL` | `FK -> transaction_attachments(id)` (`ON DELETE SET NULL`, `UNIQUE`) |
| `type` | `VARCHAR(10)` | `NO` | — | `CHECK IN ('thu', 'chi')` |
| `amount` | `BIGINT` | `NO` | — | `CHECK (amount > 0)` — Số tiền VND |
| `transaction_date` | `DATE` | `NO` | — | Ngày phát sinh (`YYYY-MM-DD`) |
| `description` | `VARCHAR(500)` | `NO` | — | Mô tả / ghi chú giao dịch |
| `payment_method` | `VARCHAR(50)` | `NO` | — | Tên phương thức thanh toán |
| `created_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6)` | Thời điểm tạo |
| `updated_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | Thời điểm cập nhật |
| `deleted_at` | `DATETIME(6)` | `YES` | `NULL` | Thời điểm xóa mềm (Thùng rác) |

---

## 7. Bảng `budgets` *(Dự kiến — Chưa triển khai)*

| Tên cột | Kiểu dữ liệu | Nullable | Mặc định | Ràng buộc & Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `CHAR(36)` | `NO` | — | `PK` (`pk_budgets`) — UUID ngân sách |
| `user_id` | `BIGINT` | `NO` | — | `FK -> users(id)` |
| `category_id` | `CHAR(36)` | `NO` | — | `FK -> categories(id)` |
| `month` | `TINYINT UNSIGNED` | `NO` | — | `CHECK (month BETWEEN 1 AND 12)` |
| `year` | `SMALLINT UNSIGNED` | `NO` | — | `CHECK (year >= 2000)` |
| `limit_amount` | `BIGINT` | `NO` | — | `CHECK (limit_amount > 0)` — Hạn mức tháng (VND) |
| `created_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6)` | Thời điểm tạo |
| `updated_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | Thời điểm cập nhật |
| `deleted_at` | `DATETIME(6)` | `YES` | `NULL` | Thời điểm xóa mềm |
| `is_active` | `TINYINT(1)` | `YES` | `GENERATED STORED` | Kết hợp `uq_budgets_user_cat_period_active` |

---

## 8. Bảng `financial_goals` *(Đề xuất mở rộng tương lai — Chưa triển khai)*

| Tên cột | Kiểu dữ liệu | Nullable | Mặc định | Ràng buộc & Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `CHAR(36)` | `NO` | — | `PK` (`pk_financial_goals`) — UUID mục tiêu |
| `user_id` | `BIGINT` | `NO` | — | `FK -> users(id)` |
| `account_id` | `CHAR(36)` | `YES` | `NULL` | `FK -> accounts(id)` (`ON DELETE SET NULL`) |
| `name` | `VARCHAR(120)` | `NO` | — | Tên mục tiêu (`uq_financial_goals_user_name_active`) |
| `target_amount` | `BIGINT` | `NO` | — | `CHECK (target_amount > 0)` — Số tiền mục tiêu (VND) |
| `current_amount` | `BIGINT` | `NO` | `0` | `CHECK (current_amount >= 0)` — Số tiền đã tích lũy (VND) |
| `target_date` | `DATE` | `YES` | `NULL` | Ngày hoàn thành dự kiến |
| `status` | `VARCHAR(20)` | `NO` | `'ACTIVE'` | `CHECK IN ('ACTIVE', 'COMPLETED', 'CANCELLED')` |
| `created_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6)` | Thời điểm tạo |
| `updated_at` | `DATETIME(6)` | `NO` | `CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | Thời điểm cập nhật |
| `deleted_at` | `DATETIME(6)` | `YES` | `NULL` | Thời điểm xóa mềm |
| `is_active` | `TINYINT(1)` | `YES` | `GENERATED STORED` | Hỗ trợ unique khi chưa xóa mềm |
