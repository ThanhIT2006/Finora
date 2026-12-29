# Quản Lý Phiên Bản Cơ Sở Dữ Liệu (Database Migrations)

## 1. Nguyên tắc một nguồn chân lý duy nhất (Single Source of Truth)

Finora sử dụng **Flyway** tích hợp trong Backend Java Spring Boot làm công cụ quản lý phiên bản schema **duy nhất** khi dự án chuyển sang giai đoạn triển khai Backend.

- **Vị trí migration chính thức khi Backend chạy:**
  `backend/src/main/resources/db/migration/`
- **Không tạo hai hệ thống migration độc lập:** Thư mục `database/sql/` chứa các script DDL/DML quy hoạch tổng thể để rà soát thiết kế, vẽ ERD và dựng nhanh CSDL tham chiếu; **không** chạy song song một công cụ migration riêng khác (như Liquibase hoặc script ngoài Flyway) trên môi trường đã quản lý bởi Flyway.

---

## 2. Quy ước đặt tên file Flyway (Khi triển khai ở Bước 5 Roadmap)

Tuân thủ chuẩn đặt tên mặc định của Flyway:

```text
V<version>__<mo_ta_snake_case>.sql
```

Ví dụ lộ trình chuyển đổi từ `database/sql/` sang Flyway khi khởi tạo Backend:
- `V1__create_core_tables.sql`: Tạo các bảng cốt lõi (`users`, `user_preferences`, `categories`, `transaction_attachments`, `transactions`, `budgets`, cùng `accounts` nếu xác nhận dùng từ Phase 1) và các index liên quan.
- `V2__seed_default_categories.sql`: Nạp 13 danh mục mặc định cấp hệ thống (`user_id IS NULL, is_default = 1`).
- `V3__add_financial_goals.sql` *(nếu xác nhận phát triển tính năng mục tiêu tài chính)*.

---

## 3. Quy tắc vận hành Flyway an toàn

1. **Bất biến (Immutable):** Tuyệt đối không sửa nội dung file `V*__*.sql` đã từng được chạy trên môi trường chung/staging/production (Flyway sẽ báo lỗi sai lệch checksum). Nếu cần thay đổi bảng/cột, tạo file phiên bản mới (`V4__...`).
2. **Không đưa dữ liệu mẫu dev vào migration chính:** Dữ liệu mẫu kiểm thử (`05_sample_data.sql`) chỉ nạp ở môi trường local/dev hoặc profile test riêng, không đóng gói vào migration chạy lên production.
3. **Hibernate `ddl-auto: validate`:** Cấu hình Spring Data JPA kiểm tra khớp Entity với schema MySQL 8 do Flyway tạo ra, không dùng `ddl-auto: update` trên môi trường chính thức.
4. **Kiểm tra trạng thái:** Khi triển khai Backend, dùng bảng lịch sử `flyway_schema_history` trong `finora_db` để theo dõi các migration đã áp dụng.
