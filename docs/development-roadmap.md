# Lộ Trình Phát Triển Dự Án Finora

Tài liệu này mô tả lộ trình 10 giai đoạn phát triển dự án **Finora** (`React + Spring Boot + Gradle + MySQL 8 + GitHub Actions`), phân biệt rõ **các hạng mục đã hoàn thành** và **các hạng mục chưa bắt đầu**.

---

## Tổng quan tiến độ hiện tại

| Giai đoạn | Trạng thái | Ghi chú |
| --- | --- | --- |
| **1. Chuẩn hóa cấu trúc dự án** | **Đã hoàn thành** | Phân tách `frontend/`, `backend/`, `database/`, `docs/`, `.github/workflows/`, chuẩn hóa `.gitignore`, tài liệu kiến trúc và khung package `com.finora`. |
| **2. Hoàn thiện Frontend** | **Đã hoàn thành (giao diện & Sandbox)** | 12 trang UI theo Stitch, tầng `services/` + `apiClient.ts`, chế độ Sandbox, unit tests và `frontend/README.md`. |
| **3. Khởi tạo Backend Spring Boot + Gradle** | **Đã hoàn thành (Phase 1)** | Đã tạo `build.gradle`, `settings.gradle`, Gradle Wrapper `8.14.3`, `FinoraApplication`, `SecurityConfig`, `JwtService`, `GlobalExceptionHandler`. |
| **4. Kết nối MySQL** | **Đang hoàn thiện kiểm chứng live** | Đã cấu hình `application.yml` đọc biến môi trường `DB_*` & `backend/.env.example`; cần nạp thông tin MySQL local để kiểm chứng kết nối thực tế tới `finora_db`. |
| **5. Triển khai Flyway** | **Đã hoàn thành Phase 1 (`users`)** | Đã tạo `V1__create_users_table.sql` (đã test trên H2 `MODE=MySQL`); các bảng nghiệp vụ khác (`V2__...`) chưa triển khai. |
| **6. Xây dựng API** | **Đang triển khai (Phase 1 Login xong)** | Đã xong `POST /api/v1/auth/login` + `DemoUserInitializer` + 11 test; các API khác (Register, Transactions, Categories, Budgets, Reports, Trash, AI) chưa triển khai. |
| **7. Thiết lập GitHub Actions CI** | **Đã hoàn thiện cho FE & BE** | `frontend-ci.yml`, `backend-ci.yml` và `full-ci.yml` đã sẵn sàng chạy độc lập bằng H2 test profile (không cần MySQL local). |
| **8. Tích hợp Frontend và Backend** | **Đang triển khai (đã nối Login)** | Đã kết nối `LoginPage` / `authService` / `apiClient` với `/api/v1/auth/login`; cần kiểm chứng end-to-end với Backend + MySQL 8 đang chạy thật. |
| **9. Docker hóa ứng dụng** | **Chưa bắt đầu** | Mới ở mức định hướng trong `docs/devops.md`. |
| **10. Triển khai CD lên môi trường thực tế** | **Chưa bắt đầu** | Thực hiện sau khi hoàn tất Docker hóa, cấu hình secrets và kiểm thử tích hợp. |

---

## Chi tiết 10 giai đoạn phát triển

### 1. Chuẩn hóa cấu trúc dự án *(Đã hoàn thành)*
- Phân tách độc lập `frontend/`, `backend/`, `database/`, `docs/` và `.github/workflows/`.
- Tạo cấu trúc thư mục khung Java Spring Boot với package gốc `com.finora` và `resources/db/migration/`.
- Thống nhất stack chính thức: **React 19 + TypeScript + Vite 7 + Java 21 + Spring Boot 3.x + Gradle Groovy DSL + MySQL 8 + Flyway + GitHub Actions**.
- Chuẩn hóa `.gitignore`, không đưa `.env`, `node_modules/`, `dist/`, `build/`, `.gradle/` vào Git.

### 2. Hoàn thiện Frontend *(Đã hoàn thành giao diện & Sandbox)*
- Hoàn thiện 12 màn hình chức năng đáp ứng Desktop & Mobile theo thiết kế Stitch (`frontend/src/pages/`).
- Giữ nguyên design tokens (`tailwind.config.js`), chế độ chuyển đổi `sandbox` / `api` (`apiClient.ts`, `sandboxStore.ts`) và bộ unit test (`frontend/src/utils/__tests__/businessLogic.test.ts`).
- Chuẩn hóa `frontend/README.md` và đối chiếu hợp đồng dữ liệu với [docs/api-specification.md](./api-specification.md).

### 3. Khởi tạo Backend Spring Boot + Gradle *(Chưa bắt đầu)*
- Khởi tạo project **Java 21** + **Spring Boot 3.x** với **Gradle Groovy DSL** (`build.gradle`, `settings.gradle`, Gradle Wrapper `gradlew`) tại `backend/`, package gốc `com.finora`.
- Tạo `FinoraApplication.java`, cấu hình `application.yml`, Springdoc OpenAPI và xử lý ngoại lệ tập trung (`GlobalExceptionHandler`).

### 4. Kết nối MySQL *(Chưa bắt đầu)*
- Thiết lập **MySQL 8** cho môi trường phát triển/CI và cấu hình **Spring Data JPA / Hibernate** (`mysql-connector-j`).
- Đọc thông tin kết nối (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`) từ biến môi trường, tuyệt đối không hardcode vào repository.

### 5. Triển khai Flyway *(Chưa bắt đầu)*
- Kích hoạt **Flyway** (`flyway-core`, `flyway-mysql`) trong `build.gradle`.
- Viết các script migration SQL đầu tiên trong `backend/src/main/resources/db/migration/` (`V1__create_core_tables.sql`, `V2__seed_default_categories.sql`, ...) kế thừa thiết kế MySQL 8 từ `database/sql/` và [docs/database-design.md](./database-design.md).

### 6. Xây dựng API *(Chưa bắt đầu)*
- Triển khai **Spring Security + JWT** và **Spring Boot Validation** (`/auth/register` kèm seed danh mục mặc định, `/auth/login`, `/auth/me`, `/auth/logout`).
- Triển khai đầy đủ tầng `Controller -> Service -> Repository -> Entity` và `DTO / Mapper` cho: `User / Preferences`, `Categories`, `Transactions`, `Budgets`, `Reports`, `Trash`.
- Tích hợp dịch vụ AI qua Backend (`/ai/categorize`, `/ai/ocr-receipt`, `/ai/monthly-summary` và định hướng mở rộng giọng nói) kèm unit/integration test (**JUnit 5, Mockito, MockMvc**) và Springdoc OpenAPI.

### 7. Thiết lập GitHub Actions CI *(Đã tạo khung workflow — hoàn thiện kiểm tra BE ở bước 3–6)*
- Vận hành [frontend-ci.yml](../.github/workflows/frontend-ci.yml) với Node.js 24 (`npm ci`, `npm run lint`, `npm test`, `npm run build`, lưu log khi lỗi).
- Kích hoạt và kiểm tra thực tế [backend-ci.yml](../.github/workflows/backend-ci.yml) (JDK 21 + `./gradlew test` + `./gradlew build`) và job Backend trong [full-ci.yml](../.github/workflows/full-ci.yml) ngay sau khi Backend có Gradle project.

### 8. Tích hợp Frontend và Backend *(Chưa bắt đầu)*
- Chuyển `VITE_DATA_MODE=api` tại `frontend/.env` kết nối tới `http://localhost:8080/api/v1`.
- Kiểm thử chéo toàn bộ 12 màn hình với dữ liệu MySQL 8 thật, đồng bộ các điểm đã ghi chú (như `GET /auth/me` trả kèm `preferences`, chính sách xóa danh mục, `DELETE /trash/hard-delete`).

### 9. Docker hóa ứng dụng *(Chưa bắt đầu)*
- Tạo `Dockerfile` tối ưu cho Frontend (multi-stage Node 24 -> Nginx) và Backend (multi-stage Gradle/JDK 21 -> JRE 21).
- Thiết lập `docker-compose.yml` cho tổ hợp `mysql` (MySQL 8) + `backend` + `frontend` sau khi cấu hình thực tế đã được kiểm chứng.

### 10. Triển khai CD lên môi trường thực tế *(Chưa bắt đầu)*
- Cấu hình **GitHub Secrets / Environment Secrets** cho DB, JWT, AI API keys và thông tin server/registry.
- Xây dựng workflow CD tự động kiểm tra qua `Full CI`, build/push Docker image và triển khai lên môi trường staging/production.
