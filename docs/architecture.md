# Kiến Trúc Hệ Thống Finora

Tài liệu này quy định kiến trúc thống nhất của dự án **Finora**, phân tách rõ **trạng thái hiện tại (đã triển khai)** và **kiến trúc mục tiêu (định hướng phát triển)**.

---

## 1. Stack kiến trúc thống nhất

| Tầng | Công nghệ thống nhất | Trạng thái hiện tại |
| --- | --- | --- |
| **Frontend** | React 19 + TypeScript + Vite 7 + Tailwind CSS + React Router + Fetch API (`apiClient`) | **Đã triển khai** tại `frontend/`. |
| **Backend** | **Java 21** + Spring Boot 3.5.16 + Gradle (Groovy DSL `build.gradle`) | **Phase 1 đã triển khai** (`POST /api/v1/auth/login`, `DemoUserInitializer`, 11 test pass); các module khác chưa triển khai. |
| **Database & Migration** | **MySQL 8** + Spring Data JPA / Hibernate + Flyway | **Phase 1 đã có `V1__create_users_table.sql`** (`users`); 7 bảng sau ở mức thiết kế tại `database/`. Cần kết nối MySQL local để chạy live. |
| **Security & Validation** | Spring Security + JWT + BCrypt + Jakarta Validation | **Đã triển khai cho Login & Stateless JWT filter**; chưa triển khai Refresh Token / Logout API / phân quyền nâng cao. |
| **API & Docs & Testing** | RESTful API (`/api/v1`) + JUnit 5 / Mockito / MockMvc *(Springdoc OpenAPI dự kiến)* | **Phase 1 đã triển khai `AuthController` + 11 test**; Springdoc OpenAPI chưa cấu hình ở Phase 1. |
| **CI/CD** | GitHub Actions (`.github/workflows/`) | **Đã sẵn sàng** (`frontend-ci.yml`, `backend-ci.yml`, `full-ci.yml`). |

---

## 2. Trạng thái hiện tại vs Kiến trúc mục tiêu

```mermaid
flowchart LR
    User["Người dùng (Desktop / Mobile Browser)"] --> FE["Frontend SPA\n(React 19 + TS + Vite 7 + Tailwind CSS)"]
    FE -- "Chế độ sandbox (Đang hoạt động)" --> LS["localStorage\n(sandboxStore.ts)"]
    FE -. "Chế độ api (Mục tiêu: REST JSON / JWT)" .-> BE["Backend Modular Monolith\n(Java Spring Boot 3.x + Gradle Groovy)"]
    BE -. "Spring Data JPA + Flyway" .-> DB[("MySQL 8\n(Database Mục tiêu)")]
    BE -.-> Storage[("File / Object Storage\n(Ảnh hóa đơn OCR, Avatar)")]
    BE -.-> AI["Dịch vụ AI\n(Phân loại, OCR, Tóm tắt & Giọng nói)"]
```

- **Hiện tại:** Frontend hoạt động độc lập qua chế độ `sandbox` lưu dữ liệu mẫu trên `localStorage`, đồng thời có sẵn toàn bộ tầng `services/` và `apiClient.ts` để gọi Backend khi sẵn sàng. Backend, MySQL 8 và các dịch vụ AI thực tế chưa được xây dựng.
- **Mục tiêu:** Frontend giao tiếp với Backend Spring Boot qua REST API (`/api/v1`), Backend quản lý toàn bộ nghiệp vụ, bảo mật JWT, lưu trữ bền vững trên MySQL 8 và làm cổng điều phối gọi AI.

---

## 3. Trách nhiệm của Frontend và Backend

### 3.1. Trách nhiệm Frontend (`frontend/`)
- Hiển thị giao diện 12 trang chức năng responsive theo thiết kế Stitch (`tailwind.config.js`).
- Quản lý trạng thái phiên, tháng đang chọn (`selectedMonthKey`), chế độ nguồn dữ liệu (`api` | `sandbox`) qua `AuthContext` và thông báo qua `ToastContext`.
- Validate đầu vào phía client (`validation.ts`: email, mật khẩu, số tiền dương VND, ngày `DD/MM/YYYY`, tệp ảnh `JPG/PNG/WEBP <= 10MB`).
- Tập trung toàn bộ giao tiếp HTTP qua `apiRequest()` trong `frontend/src/services/apiClient.ts`, xử lý timeout, tự động gắn JWT token và chuyển đổi lỗi thành `ApiError`.

### 3.2. Trách nhiệm Backend (`backend/` — Định hướng mục tiêu)
- Cung cấp RESTful API thống nhất tại `/api/v1/*` và tài liệu hóa tự động bằng Springdoc OpenAPI.
- Thực thi xác thực, phân quyền và cách ly dữ liệu nghiêm ngặt theo `userId` từ JWT (không tin tưởng `userId` do client gửi).
- Thực thi toàn bộ quy tắc nghiệp vụ: kiểm tra hợp lệ dữ liệu phía server, tính toán tiến độ ngân sách, tổng hợp báo cáo tháng, xử lý Soft Delete / khôi phục / xóa vĩnh viễn và điều phối AI.
- Quản lý giao dịch CSDL (`@Transactional`) và tiến hóa schema MySQL 8 an toàn bằng Flyway.

---

## 4. Kiến trúc Modular Monolith & Cấu trúc phân lớp Backend

Finora lựa chọn kiến trúc **Modular Monolith** (không tách microservices ở giai đoạn hiện tại) để tối ưu tốc độ phát triển, triển khai đơn giản, đảm bảo tính nhất quán dữ liệu bằng giao dịch ACID trong MySQL 8 nhưng vẫn tách bạch ranh giới giữa các module nghiệp vụ (`auth`, `user`, `category`, `transaction`, `budget`, `report`, `trash`, `ai`).

Package gốc thống nhất là **`com.finora`** với cấu trúc phân lớp:

`Controller -> Service -> Repository -> Entity`

- **`config/`**: Cấu hình CORS, Jackson, OpenAPI, Security, RestClient/WebClient cho AI.
- **`security/`**: `JwtTokenProvider`, `JwtAuthenticationFilter`, `SecurityConfig`, `CustomUserDetailsService`.
- **`controller/`**: Tiếp nhận HTTP request, validate `@Valid` trên Request DTO, gọi Service và trả về Response DTO.
- **`service/`**: Xử lý nghiệp vụ cốt lõi, tính toán tài chính, kiểm tra quyền sở hữu và gọi dịch vụ AI.
- **`repository/`**: Giao tiếp MySQL 8 qua Spring Data JPA (`JpaRepository`).
- **`entity/`**: Ánh xạ các bảng MySQL 8 (`users`, `user_preferences`, `categories`, `transactions`, `budgets`, `transaction_attachments`, ...).
- **`dto/`**: Tách Request/Response DTO khỏi Entity để khớp chính xác với kiểu dữ liệu Frontend.
- **`mapper/`**: Chuyển đổi qua lại giữa Entity và DTO.
- **`exception/`**: `@RestControllerAdvice` xử lý ngoại lệ tập trung, trả lỗi JSON `{ "code": "...", "message": "..." }`.
- **`util/`**: Các hàm tiện ích dùng chung phía Backend (xử lý ngày tháng, chuỗi, file...).

---

## 5. Các luồng xử lý chính

### 5.1. Luồng HTTP Request / Response
1. Frontend gọi phương thức trong `frontend/src/services/*.ts`; ở chế độ `api`, `apiRequest()` gửi HTTP request tới `http://localhost:8080/api/v1/...`.
2. Backend nhận request tại `Controller`, kiểm tra `@Valid` trên Request DTO.
3. `Service` xử lý nghiệp vụ và truy vấn qua `Repository`.
4. `Mapper` chuyển Entity sang Response DTO trả về JSON (`200 OK` / `201 Created` / `204 No Content`).
5. Nếu có lỗi nghiệp vụ hoặc validation, `GlobalExceptionHandler` trả về HTTP `4xx`/`5xx` với JSON `{ "code": "...", "message": "..." }`; `apiClient.ts` đọc `code` và `message` để ném `ApiError`.

### 5.2. Luồng xác thực (Spring Security + JWT)
1. Người dùng gửi `POST /api/v1/auth/login` hoặc `POST /api/v1/auth/register`.
2. Backend xác thực thông tin (BCrypt hash), tạo JWT token (Stateless) và trả về `AuthSession` (`user`, `token`, `preferences`).
3. Frontend lưu token vào `localStorage` (`finora_auth_token`) và tự động đính kèm header `Authorization: Bearer <token>` cho các request tiếp theo.
4. `JwtAuthenticationFilter` ở Backend giải mã JWT, nạp thông tin người dùng vào `SecurityContext`.
5. Nếu token không hợp lệ hoặc hết hạn, Backend trả `401 Unauthorized`; `apiClient.ts` tự động xóa token local và đưa người dùng về màn hình đăng nhập.

### 5.3. Luồng truy cập Database (MySQL 8 + Flyway + JPA)
1. Khi ứng dụng khởi động, **Flyway** kiểm tra và chạy các script migration chính thức trong `backend/src/main/resources/db/migration/` để đồng bộ schema MySQL 8 (kế thừa từ thiết kế tham chiếu trong `database/sql/`).
2. **Spring Data JPA / Hibernate** sử dụng các Entity ánh xạ bảng MySQL 8 (chế độ `ddl-auto: validate` ở môi trường chuẩn để Flyway toàn quyền quản lý schema).
3. Mọi truy vấn đọc/ghi dữ liệu cá nhân đều lọc theo `user_id` của người dùng đã xác thực và `deleted_at IS NULL` đối với dữ liệu đang hoạt động.

### 5.4. Luồng tích hợp AI (Backend-mediated AI)
1. **Nguyên tắc:** Frontend không gọi trực tiếp API của nhà cung cấp AI để tránh lộ `AI_API_KEY` và đảm bảo kiểm soát dữ liệu.
2. **Gợi ý phân loại (`POST /api/v1/ai/categorize`):** Backend lấy danh sách danh mục hợp lệ của người dùng từ MySQL 8, gửi ngữ cảnh mô tả tới mô hình AI và trả về `AiCategorySuggestion` để người dùng xác nhận.
3. **OCR hóa đơn (`POST /api/v1/ai/ocr-receipt`):** Backend nhận file ảnh (`multipart/form-data`), kiểm tra định dạng/kích thước, lưu ảnh đính kèm (`transaction_attachments`), gọi dịch vụ Vision/OCR và chuẩn hóa kết quả `OcrReceiptResult` cho người dùng rà soát trước khi lưu giao dịch.
4. **Tổng hợp báo cáo tháng (`POST /api/v1/ai/monthly-summary`):** Backend tổng hợp số liệu thực tế từ MySQL 8 trước rồi mới yêu cầu LLM diễn giải thành `AiMonthlySummary`, đảm bảo không sai lệch số liệu. Tính năng tổng hợp báo cáo bằng giọng nói (TTS) sẽ mở rộng dựa trên luồng này ở giai đoạn tích hợp AI.
