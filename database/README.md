# Finora — Cơ Sở Dữ Liệu (MySQL 8)

Thư mục `database/` lưu trữ tập trung thiết kế cơ sở dữ liệu, các script SQL tương thích **MySQL 8**, sơ đồ ERD và tài liệu kỹ thuật cho hệ thống **Finora**.

> **Lưu ý trạng thái thực tế:** Toàn bộ các script SQL và thiết kế trong thư mục này phục vụ giai đoạn **quy hoạch và chuẩn bị kiến trúc**. **Chưa tạo database trên MySQL Server local, chưa kết nối Backend và chưa triển khai Flyway migration chính thức.**

---

## 1. Công nghệ & Quy chuẩn CSDL chính thức

- **Hệ quản trị CSDL:** **MySQL 8.0+** (Engine `InnoDB`, charset `utf8mb4`, collation `utf8mb4_unicode_ci`).
- **Tích hợp Backend (dự kiến):** Java 21 + Spring Boot 3.x + Gradle Groovy DSL + Spring Data JPA / Hibernate + **Flyway**.
- **Quy ước thiết kế cốt lõi:**
  - Khóa chính: `CHAR(36)` (UUID).
  - Tiền tệ (VND): `BIGINT` (số nguyên VND, tuyệt đối không dùng `FLOAT`/`DOUBLE`).
  - Thời điểm hệ thống (`created_at`, `updated_at`, `deleted_at`): `DATETIME(6)` theo UTC; ngày nghiệp vụ dùng `DATE`.
  - Soft Delete: Cột `deleted_at` kết hợp cột sinh `is_active` cho các ràng buộc `UNIQUE` trên bản ghi đang hoạt động.

---

## 2. Cấu trúc thư mục `database/`

```text
database/
├── README.md                              # Tài liệu tổng quan & hướng dẫn chạy SQL
├── sql/
│   ├── 01_create_database.sql             # Khởi tạo schema finora_db (utf8mb4_unicode_ci)
│   ├── 02_create_tables.sql               # Tạo 8 bảng, PK, FK, CHECK và UNIQUE constraints
│   ├── 03_create_indexes.sql              # Tạo chỉ mục tối ưu truy vấn lọc tháng/báo cáo/thùng rác
│   ├── 04_insert_reference_data.sql       # Nạp 13 danh mục mặc định cấp hệ thống (8 chi, 5 thu)
│   └── 05_sample_data.sql                 # Dữ liệu mẫu tổng hợp phục vụ kiểm thử (không dùng dữ liệu thật)
├── diagrams/
│   ├── finora-erd.drawio                  # File sơ đồ ERD chỉnh sửa trực tiếp bằng Draw.io
│   ├── finora-erd.png                     # Bản xuất hình ảnh chất lượng cao của ERD
│   └── finora-erd.md                      # Mô tả ERD bằng Mermaid erDiagram & bảng cardinality
├── documentation/
│   ├── database-schema.md                 # Cấu trúc từng bảng, phân loại cốt lõi vs đề xuất mở rộng
│   ├── table-relationships.md             # Chi tiết quan hệ 1-1, 1-N, 0..1-0..1 và lý do thiết kế
│   └── data-dictionary.md                 # Từ điển dữ liệu chi tiết từng cột của 8 bảng
└── migrations/
    └── README.md                          # Quy hoạch quản lý phiên bản DB bằng Flyway
```

---

## 3. Thứ tự chạy các file SQL (Khi khởi tạo DB trong tương lai)

Khi đội phát triển sẵn sàng dựng MySQL 8 local để kiểm thử thủ công (hoặc đối chiếu trước khi đưa vào Flyway), thực thi tuần tự đúng thứ tự sau:

1. `sql/01_create_database.sql` — Tạo database `finora_db`.
2. `sql/02_create_tables.sql` — Tạo toàn bộ bảng và ràng buộc PK/FK/CHECK/UNIQUE.
3. `sql/03_create_indexes.sql` — Tạo các chỉ mục truy vấn.
4. `sql/04_insert_reference_data.sql` — Nạp 13 danh mục mặc định hệ thống (`user_id IS NULL`).
5. `sql/05_sample_data.sql` *(tùy chọn cho môi trường dev/test)* — Nạp 1 người dùng mẫu tổng hợp và dữ liệu liên quan.

Ví dụ qua MySQL CLI (khi đã cài MySQL 8 và được phép khởi tạo):

```bash
mysql -u root -p < database/sql/01_create_database.sql
mysql -u root -p finora_db < database/sql/02_create_tables.sql
mysql -u root -p finora_db < database/sql/03_create_indexes.sql
mysql -u root -p finora_db < database/sql/04_insert_reference_data.sql
```

---

## 4. Cách import SQL vào MySQL Workbench

1. Mở **MySQL Workbench** và kết nối tới MySQL 8 Server cục bộ (hoặc server test).
2. Vào menu **File -> Open SQL Script...** (hoặc nhấn `Ctrl + Shift + O`).
3. Mở và nhấn biểu tượng tia sét (**Execute**) lần lượt từ `01_create_database.sql` -> `02_create_tables.sql` -> `03_create_indexes.sql` -> `04_insert_reference_data.sql` (và `05_sample_data.sql` nếu cần dữ liệu mẫu).
4. Nhấn nút **Refresh** ở panel **Schemas** bên trái để thấy `finora_db` và 8 bảng bên trong.

---

## 5. Cách kiểm tra bảng và quan hệ sau khi import

```sql
USE finora_db;

-- 1. Kiểm tra danh sách bảng
SHOW TABLES;

-- 2. Kiểm tra khóa ngoại giữa các bảng
SELECT TABLE_NAME, CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'finora_db'
  AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, CONSTRAINT_NAME;

-- 3. Kiểm tra danh mục mặc định hệ thống
SELECT id, name, type, icon, is_default FROM categories WHERE user_id IS NULL;
```

---

## 6. Quy ước cập nhật Database

- Mọi thay đổi bảng/cột/quan hệ phải được cập nhật đồng bộ trên cả 3 nguồn:
  1. Các script trong `database/sql/`
  2. Sơ đồ ERD trong `database/diagrams/` (`finora-erd.drawio`, `finora-erd.png`, `finora-erd.md`)
  3. Tài liệu trong `database/documentation/` và [docs/database-design.md](../docs/database-design.md)
- Khi Backend Spring Boot đi vào vận hành, toàn bộ thay đổi schema chính thức sẽ được quản lý qua **Flyway** tại `backend/src/main/resources/db/migration/` (xem [database/migrations/README.md](./migrations/README.md)).
