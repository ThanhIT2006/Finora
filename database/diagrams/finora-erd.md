# Sơ Đồ ERD Hệ Thống Finora (MySQL 8)

Sơ đồ dưới đây phản ánh trực tiếp cấu trúc bảng `users` (**đã triển khai** ở Backend Phase 1 qua `V1__create_users_table.sql`) và 7 bảng **dự kiến** cho các giai đoạn tiếp theo trong [database/sql/02_create_tables.sql](../sql/02_create_tables.sql).

- **Đã triển khai ở Backend Phase 1:** `users`.
- **Dự kiến đồng bộ với Frontend hiện tại:** `user_preferences`, `categories`, `transaction_attachments`, `transactions`, `budgets`.
- **Đề xuất chuẩn hóa / mở rộng tương lai (chưa có UI riêng trên Frontend):** `accounts`, `financial_goals`.

---

## 1. Mermaid ER Diagram

```mermaid
erDiagram
    users ||--|| user_preferences : "1:1 (PK/FK user_id)"
    users ||--o{ accounts : "1:N so huu (de xuat)"
    users ||--o{ categories : "1:N so huu (user_id NULL = he thong)"
    users ||--o{ transaction_attachments : "1:N tai len"
    users ||--o{ transactions : "1:N so huu"
    users ||--o{ budgets : "1:N thiet lap"
    users ||--o{ financial_goals : "1:N dat muc tieu (de xuat)"

    categories ||--o{ transactions : "1:N phan loai"
    categories ||--o{ budgets : "1:N ap dung han muc"
    accounts |o--o{ transactions : "0..1:N nguon thanh toan (de xuat)"
    accounts |o--o{ financial_goals : "0..1:N vi tich luy (de xuat)"
    transaction_attachments |o--o| transactions : "0..1:0..1 dinh kem (receipt_id UNIQUE)"

    users {
        BIGINT id PK "AUTO_INCREMENT"
        VARCHAR_100 full_name
        VARCHAR_255 email UK
        VARCHAR_255 password "BCrypt hash"
        VARCHAR_30 role "DEFAULT USER"
        VARCHAR_20 status "DEFAULT ACTIVE"
        DATETIME_6 created_at
        DATETIME_6 updated_at
    }

    user_preferences {
        BIGINT user_id PK,FK
        VARCHAR_10 currency
        VARCHAR_20 date_format
        TINYINT_UNSIGNED budget_alert_threshold
        TINYINT_1 auto_ai_category_suggestion
        DATETIME_6 created_at
        DATETIME_6 updated_at
    }

    accounts {
        CHAR_36 id PK
        BIGINT user_id FK
        VARCHAR_100 name
        VARCHAR_30 account_type
        BIGINT initial_balance
        TINYINT_1 is_default
        DATETIME_6 created_at
        DATETIME_6 updated_at
        DATETIME_6 deleted_at
        TINYINT_1 is_active "GENERATED"
    }

    categories {
        CHAR_36 id PK
        BIGINT user_id FK "NULL = system default"
        VARCHAR_80 name
        VARCHAR_10 type "thu | chi"
        VARCHAR_64 icon
        TINYINT_1 is_default
        DATETIME_6 created_at
        DATETIME_6 updated_at
        DATETIME_6 deleted_at
        VARCHAR_36 owner_scope "GENERATED"
        TINYINT_1 is_active "GENERATED"
    }

    transaction_attachments {
        CHAR_36 id PK
        BIGINT user_id FK
        TEXT file_url
        VARCHAR_255 original_filename
        VARCHAR_50 mime_type
        INT_UNSIGNED file_size_bytes
        VARCHAR_150 merchant
        DATE receipt_date
        BIGINT extracted_total_amount
        JSON extracted_items_json
        VARCHAR_20 extraction_status
        TEXT error_message
        DATETIME_6 created_at
        DATETIME_6 updated_at
        DATETIME_6 deleted_at
    }

    transactions {
        CHAR_36 id PK
        BIGINT user_id FK
        CHAR_36 category_id FK
        CHAR_36 account_id FK "NULLABLE"
        CHAR_36 receipt_id FK,UK "NULLABLE"
        VARCHAR_10 type "thu | chi"
        BIGINT amount "CHECK > 0"
        DATE transaction_date
        VARCHAR_500 description
        VARCHAR_50 payment_method
        DATETIME_6 created_at
        DATETIME_6 updated_at
        DATETIME_6 deleted_at
    }

    budgets {
        CHAR_36 id PK
        BIGINT user_id FK
        CHAR_36 category_id FK
        TINYINT_UNSIGNED month "1..12"
        SMALLINT_UNSIGNED year ">= 2000"
        BIGINT limit_amount "CHECK > 0"
        DATETIME_6 created_at
        DATETIME_6 updated_at
        DATETIME_6 deleted_at
        TINYINT_1 is_active "GENERATED"
    }

    financial_goals {
        CHAR_36 id PK
        BIGINT user_id FK
        CHAR_36 account_id FK "NULLABLE"
        VARCHAR_120 name
        BIGINT target_amount "CHECK > 0"
        BIGINT current_amount "CHECK >= 0"
        DATE target_date
        VARCHAR_20 status "ACTIVE | COMPLETED | CANCELLED"
        DATETIME_6 created_at
        DATETIME_6 updated_at
        DATETIME_6 deleted_at
        TINYINT_1 is_active "GENERATED"
    }
```

---

## 2. Tóm tắt Cardinality & Ràng buộc quan trọng

| Quan hệ | Cardinality | Khóa liên kết | Ghi chú nghiệp vụ |
| --- | --- | --- | --- |
| `users` — `user_preferences` | `1 : 1` | `user_preferences.user_id` (PK, FK) -> `users.id` | Mỗi user có đúng 1 cấu hình cá nhân (`ON DELETE CASCADE`). |
| `users` — `accounts` | `1 : 0..N` | `accounts.user_id` -> `users.id` | Không trùng tên ví đang hoạt động (`uq_accounts_user_name_active`). |
| `users` — `categories` | `0..1 : 0..N` | `categories.user_id` -> `users.id` | `user_id IS NULL` chỉ dùng cho danh mục mẫu hệ thống (`is_default = 1`). |
| `users` — `transaction_attachments` | `1 : 0..N` | `transaction_attachments.user_id` -> `users.id` | Ảnh OCR tối đa 10MB (`JPG`/`PNG`/`WEBP`). |
| `users` — `transactions` | `1 : 0..N` | `transactions.user_id` -> `users.id` | Tiền tệ dùng `BIGINT` (VND), `amount > 0`. |
| `users` — `budgets` | `1 : 0..N` | `budgets.user_id` -> `users.id` | Duy nhất theo `(user_id, category_id, month, year, is_active)`. |
| `users` — `financial_goals` | `1 : 0..N` | `financial_goals.user_id` -> `users.id` | Đề xuất mở rộng tương lai (chưa có UI Frontend). |
| `categories` — `transactions` | `1 : 0..N` | `transactions.category_id` -> `categories.id` | Bảo toàn lịch sử giao dịch khi danh mục bị xóa mềm. |
| `categories` — `budgets` | `1 : 0..N` | `budgets.category_id` -> `categories.id` | Chỉ áp dụng cho danh mục chi tiêu (`type = 'chi'`). |
| `accounts` — `transactions` | `0..1 : 0..N` | `transactions.account_id` -> `accounts.id` | `NULL` tương thích với `payment_method` chuỗi hiện tại (`ON DELETE SET NULL`). |
| `accounts` — `financial_goals` | `0..1 : 0..N` | `financial_goals.account_id` -> `accounts.id` | Ví tích lũy mục tiêu tùy chọn (`ON DELETE SET NULL`). |
| `transaction_attachments` — `transactions` | `0..1 : 0..1` | `transactions.receipt_id` (UNIQUE) -> `transaction_attachments.id` | Một hóa đơn OCR gắn tối đa với 1 giao dịch chính thức (`ON DELETE SET NULL`). |
