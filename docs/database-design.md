# Thiết Kế Cơ Sở Dữ Liệu Finora — MySQL 8 (Dự Kiến)

> **Lưu ý quan trọng:**  
> - **Đã triển khai (Backend Phase 1):** Bảng `users` trong `backend/src/main/resources/db/migration/V1__create_users_table.sql` (cần chạy trên MySQL 8 local với `backend/.env`).  
> - **Thiết kế dự kiến (Chưa triển khai ở Backend):** 7 bảng còn lại (`user_preferences`, `accounts`, `categories`, `transaction_attachments`, `transactions`, `budgets`, `financial_goals`).  
> Thiết kế chi tiết, SQL scripts (`01..05`), sơ đồ ERD (`.drawio`, `.png`, `.md`), từ điển dữ liệu và quy hoạch Flyway được quản lý tập trung tại thư mục **[database/](../database/README.md)**.

---

## 1. Tài liệu & Tài nguyên Database chi tiết

- **Hướng dẫn tổng quan & thứ tự chạy SQL:** [database/README.md](../database/README.md)
- **Script SQL MySQL 8:**
  - [01_create_database.sql](../database/sql/01_create_database.sql)
  - [02_create_tables.sql](../database/sql/02_create_tables.sql)
  - [03_create_indexes.sql](../database/sql/03_create_indexes.sql)
  - [04_insert_reference_data.sql](../database/sql/04_insert_reference_data.sql)
  - [05_sample_data.sql](../database/sql/05_sample_data.sql)
- **Sơ đồ ERD đồng bộ:** [finora-erd.md](../database/diagrams/finora-erd.md) | [finora-erd.drawio](../database/diagrams/finora-erd.drawio) | [finora-erd.png](../database/diagrams/finora-erd.png)
- **Chi tiết cấu trúc & từ điển dữ liệu:** [database-schema.md](../database/documentation/database-schema.md), [table-relationships.md](../database/documentation/table-relationships.md), [data-dictionary.md](../database/documentation/data-dictionary.md)
- **Quy hoạch Flyway Migration:** [database/migrations/README.md](../database/migrations/README.md) (khi Backend Spring Boot triển khai, migration chính thức đặt tại `backend/src/main/resources/db/migration/`).

---

## 2. Chuẩn kỹ thuật MySQL 8 thống nhất

- **Engine & Charset:** `InnoDB`, `utf8mb4`, `utf8mb4_unicode_ci`.
- **Khóa chính / Khóa ngoại:** `CHAR(36)` (UUID).
- **Tiền tệ (VND):** `BIGINT` (số nguyên VND, không dùng `FLOAT`/`DOUBLE`).
- **Ngày tháng & Thời điểm:** `DATE` cho ngày nghiệp vụ (`YYYY-MM-DD`); `DATETIME(6)` (UTC) cho `created_at`, `updated_at`, `deleted_at`.
- **Dữ liệu có cấu trúc động:** `JSON` gốc của MySQL 8 (`transaction_attachments.extracted_items_json`).
- **Soft Delete & Unique Constraint:** Dùng `deleted_at DATETIME(6) NULL` kết hợp cột sinh `is_active TINYINT(1) GENERATED ALWAYS AS (IF(deleted_at IS NULL, 1, NULL)) STORED` để ràng buộc duy nhất chỉ áp dụng cho bản ghi đang hoạt động.

---

## 3. Tổng hợp 8 bảng trong thiết kế thống nhất

| Bảng | Nhóm | Quan hệ chính | Ghi chú nghiệp vụ |
| --- | --- | --- | --- |
| `users` | **Đã triển khai (Phase 1)** | `1-1` `user_preferences`; `1-N` các bảng nghiệp vụ | `id BIGINT AUTO_INCREMENT`, `full_name`, `email` (`UNIQUE`), `password` (BCrypt), `role` (`USER`), `status` (`ACTIVE`). |
| `user_preferences` | Dự kiến | `PK,FK -> users(id)` (`1-1`) | Lưu `currency`, `date_format`, `budget_alert_threshold`, `auto_ai_category_suggestion`. |
| `categories` | Dự kiến | `FK -> users(id)` (nullable cho mẫu hệ thống) | `user_id IS NULL` + `is_default = 1` cho 13 danh mục mẫu hệ thống; `owner_scope` + `is_active` đảm bảo không trùng tên. |
| `transaction_attachments` | Dự kiến | `FK -> users(id)` | Lưu tệp hóa đơn OCR (`JPG/PNG/WEBP <= 10MB`) và `extracted_items_json`. |
| `transactions` | Dự kiến | `FK -> users`, `categories`, `accounts` (nullable), `transaction_attachments` (`UNIQUE` nullable) | Số tiền `BIGINT > 0`, lưu cả `payment_method` để khớp Frontend hiện tại. |
| `budgets` | Dự kiến | `FK -> users`, `categories` | Duy nhất theo `(user_id, category_id, month, year, is_active)`; `spentAmount` tính động từ `transactions`. |
| `accounts` | Đề xuất chuẩn hóa | `FK -> users(id)` | Chuẩn hóa ví/phương thức thanh toán (`CASH`, `BANK`, `E_WALLET`, `CARD`); chưa có UI CRUD riêng trên Frontend. |
| `financial_goals` | Đề xuất mở rộng | `FK -> users(id)`, `accounts(id)` (nullable) | Mục tiêu tiết kiệm tương lai (**chưa có UI Frontend**, chỉ đưa vào Flyway khi xác nhận triển khai). |

---

## 4. Các quyết định thiết kế cần xác nhận trước khi viết Flyway Migration chính thức

1. **Phạm vi `accounts` ở Phase 1 Backend:** Xác nhận có seed 5 ví mặc định cho mỗi user khi đăng ký để gắn `account_id` ngay, hay để `account_id = NULL` và chỉ dùng `payment_method` chuỗi theo UI hiện tại.
2. **Phạm vi `financial_goals`:** Xác nhận giữ ở Phase mở rộng hay bổ sung giao diện Frontend ở các sprint sau.
3. **Chính sách xóa danh mục (`categories`):** Xác định khi người dùng xóa mềm danh mục đang có giao dịch hoặc đang gắn ngân sách (`budgets`) thì xử lý cảnh báo/chặn thế nào ở tầng Service.
4. **Cơ chế dọn Thùng rác tự động:** Quyết định có bổ sung scheduled job xóa vĩnh viễn bản ghi có `deleted_at` quá 30 ngày hay chỉ xóa khi người dùng thao tác thủ công.
