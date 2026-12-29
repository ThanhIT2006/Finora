# Finora — Hệ Thống Quản Lý Tài Chính Cá Nhân

**Finora** là ứng dụng web quản lý tài chính cá nhân giúp người dùng ghi chép thu nhập và chi tiêu hằng ngày, phân loại giao dịch theo danh mục, kiểm soát ngân sách theo tháng, theo dõi thống kê trực quan, quản lý dữ liệu đã xóa mềm và ứng dụng AI hỗ trợ phân loại giao dịch, quét hóa đơn (OCR) cũng như tổng hợp phân tích chi tiêu.

> **Trạng thái hiện tại (Backend Phase 1 — Login):**  
> - **Đã triển khai:** Frontend hoàn chỉnh giao diện 12 màn hình (chế độ `sandbox` & `api`); **Backend Phase 1** (`Java 21 + Spring Boot 3.5.16 + Gradle Groovy DSL + Flyway + Spring Security + JWT + BCrypt`) với bảng `users` (`V1__create_users_table.sql`), `DemoUserInitializer` (dev profile), API `POST /api/v1/auth/login` và kết nối Frontend LoginPage với API thật; nền tảng **GitHub Actions CI** và thư mục **`database/`** (SQL MySQL 8 + ERD).  
> - **Chưa triển khai:** Các module nghiệp vụ khác ngoài Login (Đăng ký, Giao dịch, Danh mục, Ngân sách, Báo cáo, Thùng rác, OCR, AI), chưa tích hợp Springdoc OpenAPI thực tế và cần cấu hình thông tin MySQL local (`backend/.env`) để chạy kiểm chứng live với MySQL 8 server.

---

## 1. Mục tiêu dự án

- **Mục tiêu cốt lõi:** Cung cấp một công cụ theo dõi dòng tiền cá nhân rõ ràng, dễ thao tác trên cả máy tính và thiết bị di động, giúp người dùng kiểm soát chi tiêu vượt mức và nắm bắt bức tranh tài chính theo từng tháng.
- **Đối tượng sử dụng:** Cá nhân đi làm, sinh viên, người làm tự do (freelancer) cần quản lý thu chi hằng ngày theo nhiều phương thức thanh toán (`Ví MoMo`, `Chuyển khoản`, `Tiền mặt`, `Thẻ ghi nợ`, `Ví ZaloPay`) và thiết lập hạn mức ngân sách theo danh mục.

---

## 2. Các chức năng chính

- **Xác thực & Tài khoản:** Đăng nhập, đăng ký, cập nhật thông tin cá nhân, đổi mật khẩu, cấu hình tùy chọn người dùng và giao diện khôi phục mật khẩu.
- **Tổng quan tài chính (Dashboard):** 4 thẻ chỉ số chính (Tổng thu nhập, Tổng chi tiêu, Số dư tháng, Tổng ngân sách còn lại), biểu đồ thu chi theo tuần, tỷ trọng chi tiêu theo danh mục, giao dịch gần đây và cảnh báo ngân sách.
- **Quản lý thu nhập và chi tiêu:** Thêm, sửa, xóa mềm, tìm kiếm, lọc theo tháng/năm, khoảng ngày (`DD/MM/YYYY`), loại (`thu`/`chi`), danh mục và phân trang.
- **Quản lý danh mục thu chi:** Tách biệt danh mục Chi tiêu và Thu nhập, hỗ trợ danh mục mặc định và danh mục tùy chỉnh với biểu tượng Material Symbols.
- **Quản lý ngân sách theo danh mục:** Thiết lập hạn mức chi tiêu theo tháng, tự động tính số tiền đã chi, còn lại, phần trăm sử dụng và trạng thái (`normal`, `warning`, `exceeded`).
- **Thống kê & Báo cáo tài chính theo tháng:** So sánh biến động với tháng trước, xu hướng thu chi 6 tháng gần nhất và phân tích cơ cấu từng danh mục.
- **Thùng rác (Soft Delete & Khôi phục):** Lưu trữ tạm giao dịch, danh mục, ngân sách đã xóa mềm; hỗ trợ khôi phục hoặc xóa vĩnh viễn.
- **Tính năng AI (Frontend đã có UI & luồng Sandbox, Backend AI chưa triển khai):**
  - Tự động gợi ý phân loại giao dịch dựa trên mô tả.
  - Quét và trích xuất thông tin hóa đơn từ hình ảnh (Receipt OCR).
  - Tổng hợp phân tích báo cáo chi tiêu theo tháng (và định hướng mở rộng sang tổng hợp bằng giọng nói).

---

## 3. Stack công nghệ thống nhất

### Frontend (Đã triển khai — Quy trình build độc lập bằng Node.js / npm)

- **UI Framework & Ngôn ngữ:** React 19 + TypeScript (`~5.7.3`)
- **Build Tool:** Vite 7
- **Styling:** Tailwind CSS (`^3.4.17`) + PostCSS + Autoprefixer (giữ nguyên hệ thống design token từ Stitch, font `Be Vietnam Pro` & `JetBrains Mono`)
- **Routing:** React Router (`react-router-dom` `^7.1.5`)
- **HTTP Client:** Fetch API thông qua `frontend/src/services/apiClient.ts` (hỗ trợ chuyển đổi `sandbox` và `api`)

### Backend & Database (Định hướng thống nhất — Chưa triển khai, quy trình build độc lập bằng Gradle)

- **Ngôn ngữ & Framework:** **Java 21** + **Spring Boot 3.x** (Modular Monolith, kiến trúc phân lớp)
- **Build Tool:** **Gradle** — **Groovy DSL (`build.gradle`)**
- **ORM:** Spring Data JPA / Hibernate
- **Database chính thức:** **MySQL 8**
- **Database Migration:** **Flyway**
- **Security & Validation:** Spring Security + JWT, Spring Boot Validation
- **API & Tài liệu hóa:** RESTful API (`/api/v1`) + Springdoc OpenAPI
- **Testing:** JUnit 5, Mockito, MockMvc
- **Package gốc thống nhất:** `com.finora`

### DevOps & CI/CD

- **CI/CD định hướng:** **GitHub Actions** (`.github/workflows/frontend-ci.yml`, `backend-ci.yml`, `full-ci.yml`)
- **Quy trình tách biệt:** Frontend build/lint/test độc lập trên Node.js 24 (`npm ci`, `npm run lint`, `npm test`, `npm run build`); Backend build/test độc lập trên JDK 21 + Gradle Wrapper khi được khởi tạo.

---

## 4. Cấu trúc thư mục

```text
Finora/
│   ├── .github/workflows/                 # GitHub Actions CI workflows
│   │   ├── frontend-ci.yml                # CI độc lập cho Frontend (Node 24)
│   │   ├── backend-ci.yml                 # CI độc lập cho Backend (JDK 21 + Gradle)
│   │   └── full-ci.yml                    # CI điều phối song song Frontend & Backend
│
├── database/                              # Thiết kế CSDL MySQL 8, SQL scripts & ERD
│   ├── sql/                               # 01_create_database.sql .. 05_sample_data.sql
│   ├── diagrams/                          # finora-erd.drawio, finora-erd.png, finora-erd.md
│   ├── documentation/                     # database-schema.md, table-relationships.md, data-dictionary.md
│   ├── migrations/                        # Quy hoạch Flyway (migration chạy thật ở backend/)
│   └── README.md
│
├── frontend/                              # Mã nguồn Frontend (React 19 + TypeScript + Vite 7)
│   ├── src/
│   │   ├── assets/                        # Hình ảnh minh họa, avatar, hóa đơn mẫu
│   │   ├── components/                    # UI component dùng chung (Button, Card, Charts, DataTable, ...)
│   │   ├── contexts/                      # AuthContext, ToastContext
│   │   ├── hooks/                         # useAsyncData, useUnsavedChanges
│   │   ├── layouts/                       # AppLayout, AuthLayout, Header, Sidebar, MobileNav
│   │   ├── pages/                         # 12 màn hình chức năng chính
│   │   ├── services/                      # apiClient.ts, các service theo module & sandboxStore.ts
│   │   ├── styles/                        # index.css
│   │   ├── types/                         # TypeScript domain models (index.ts)
│   │   └── utils/                         # Format VND/ngày tháng, validation & unit tests
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── README.md
│
├── backend/                               # Backend Java 21 + Spring Boot 3.5.16 + Gradle (Phase 1: Login)
│   ├── gradle/wrapper/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/finora/
│   │   │   │   ├── FinoraApplication.java
│   │   │   │   ├── config/                # SecurityConfig, DemoUserInitializer
│   │   │   │   ├── security/              # JWT & Spring Security handlers
│   │   │   │   ├── controller/            # AuthController (/api/v1/auth/login)
│   │   │   │   ├── service/               # AuthService, AuthServiceImpl
│   │   │   │   ├── repository/            # UserRepository
│   │   │   │   ├── entity/                # User, UserRole, UserStatus
│   │   │   │   ├── dto/                   # Login DTOs & ApiResponse/ApiErrorResponse
│   │   │   │   ├── mapper/                # UserMapper
│   │   │   │   ├── exception/             # GlobalExceptionHandler & custom exceptions
│   │   │   │   └── util/                  # EmailNormalizer
│   │   │   └── resources/
│   │   │       ├── application*.yml
│   │   │       └── db/migration/          # V1__create_users_table.sql
│   │   └── test/                          # Integration & unit tests (JUnit 5 + MockMvc)
│   ├── .env.example
│   ├── build.gradle
│   ├── settings.gradle
│   ├── gradlew / gradlew.bat
│   └── README.md
│
├── docs/                                  # Tài liệu quy hoạch & đặc tả hệ thống
│   ├── project-overview.md
│   ├── architecture.md
│   ├── database-design.md
│   ├── api-specification.md
│   ├── development-roadmap.md
│   ├── conventions.md
│   └── devops.md
│
├── .gitignore
└── README.md
```

---

## 5. Hướng dẫn cài đặt và chạy Frontend

Yêu cầu môi trường: **Node.js** (khuyến nghị v20+ hoặc v24 theo cấu hình CI) và **npm**.

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Mặc định giao diện chạy tại `http://localhost:5173`.

- Chế độ `VITE_DATA_MODE=api` (mặc định trong `.env.example`) sẽ gọi tới `http://localhost:8080/api/v1`.
- Do **Backend chưa được triển khai**, khi đăng nhập hoặc gọi API ở chế độ `api` sẽ báo không kết nối được máy chủ kèm nút chuyển nhanh sang **Chế độ Sandbox** (`localStorage`) để trải nghiệm toàn bộ giao diện và luồng dữ liệu mẫu.

Kiểm tra chất lượng Frontend (quy trình build độc lập):

```bash
cd frontend
npm run lint
npm test
npm run build
```

Xem chi tiết tại [frontend/README.md](./frontend/README.md).

---

## 6. Trạng thái hiện tại của các thành phần

| Thành phần | Trạng thái | Ghi chú |
| --- | --- | --- |
| **Frontend (UI, Login API & Sandbox)** | **Đã triển khai** | Hoàn chỉnh 12 màn hình responsive theo Stitch, kết nối `POST /api/v1/auth/login` ở chế độ `api` và giữ nguyên chế độ `sandbox`. |
| **Backend Phase 1 (Login + JWT + Security)** | **Đã triển khai (đang kiểm chứng MySQL live)** | Đã khởi tạo Spring Boot 3.5.16 + Gradle 8.14.3 + JDK 21, Flyway `V1__create_users_table.sql`, BCrypt, JWT, `DemoUserInitializer` (dev) và 11 test pass qua Gradle. |
| **Backend Phase 2+ (CRUD & AI)** | **Chưa triển khai** | Đăng ký, Giao dịch, Danh mục, Ngân sách, Báo cáo, Thùng rác, OCR, AI chưa xây dựng. |
| **Database (MySQL 8 + Flyway)** | **Phase 1 đã có migration `users`; 7 bảng sau ở mức thiết kế** | Đã có `V1__create_users_table.sql` và bộ tài liệu `database/`; cần thông tin `backend/.env` để kết nối và kiểm chứng live trên MySQL Server cục bộ. |
| **GitHub Actions CI** | **Sẵn sàng cho cả FE & BE** | `frontend-ci.yml`, `backend-ci.yml` và `full-ci.yml` đều đã sẵn sàng chạy độc lập. |
| **Docker & CD** | **Chưa triển khai** | Mới ở mức định hướng trong [docs/devops.md](./docs/devops.md). |
| **AI Services thực tế** | **Chưa triển khai** | Mới có UI và mô phỏng Sandbox; chưa kết nối mô hình AI thật. |

---

## 7. Định hướng phát triển Backend & Tài liệu dự án

Khi bắt đầu giai đoạn triển khai Backend trong `backend/`:

1. Khởi tạo project **Java 21 + Spring Boot 3.x** với **Gradle Groovy DSL** (`build.gradle`, `settings.gradle`, Gradle Wrapper), package gốc `com.finora`.
2. Cấu hình **MySQL 8** cùng **Flyway** và **Spring Data JPA / Hibernate** theo mô hình Modular Monolith phân lớp (`Controller -> Service -> Repository -> Entity`).
3. Triển khai **Spring Security + JWT**, **Spring Boot Validation**, xử lý lỗi tập trung (`code` + `message`) và **Springdoc OpenAPI**.
4. Hiện thực các nhóm REST API `/api/v1` khớp với hợp đồng dữ liệu Frontend tại [docs/api-specification.md](./docs/api-specification.md), kiểm thử bằng **JUnit 5, Mockito, MockMvc** và kích hoạt đầy đủ `backend-ci.yml` / `full-ci.yml`.

Xem thêm toàn bộ tài liệu hệ thống trong `docs/`:
- [Tổng quan dự án](docs/project-overview.md)
- [Kiến trúc hệ thống](docs/architecture.md)
- [Thiết kế cơ sở dữ liệu MySQL 8 (dự kiến)](docs/database-design.md)
- [Đặc tả REST API (dự kiến)](docs/api-specification.md)
- [Lộ trình phát triển](docs/development-roadmap.md)
- [Quy ước lập trình & Git](docs/conventions.md)
- [Tài liệu DevOps & CI/CD](docs/devops.md)
- [Tài liệu & SQL Database MySQL 8](database/README.md)
- [Sơ đồ ERD Database](database/diagrams/finora-erd.md)
- [Tài liệu định hướng Backend](backend/README.md)
