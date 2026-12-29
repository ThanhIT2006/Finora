# Finora — Backend (Java 21 + Spring Boot 3.x + Gradle)

> **Trạng thái hiện tại (Phase 1 — Đã triển khai khởi tạo & Login):**  
> - **Đã triển khai:** Khung dự án **Java 21 + Spring Boot 3.5.16 + Gradle Groovy DSL**, kết nối **MySQL 8** qua biến môi trường, **Flyway** (`V1__create_users_table.sql`), **Spring Security + Stateless JWT + BCrypt**, `DemoUserInitializer` (profile `dev`), và API `POST /api/v1/auth/login` kèm 11 test JUnit 5 / MockMvc.  
> - **Chưa triển khai:** Đăng ký, Quên/Đổi mật khẩu, Refresh Token, Logout API, CRUD người dùng, Giao dịch, Danh mục, Ngân sách, Báo cáo, Thùng rác và AI Services.

---

## 1. Stack công nghệ đang sử dụng

- **Ngôn ngữ:** Java 21 LTS
- **Framework:** Spring Boot `3.5.16` (Modular Monolith phân lớp)
- **Build Tool:** Gradle `8.14.3` — **Groovy DSL (`build.gradle`, `settings.gradle`, Gradle Wrapper)**
- **Web & Validation:** `spring-boot-starter-web`, `spring-boot-starter-validation` (Jakarta Validation)
- **ORM & Migration:** `spring-boot-starter-data-jpa` (Hibernate) + **Flyway** (`flyway-core`, `flyway-mysql`)
- **Database:** **MySQL 8** (`com.mysql:mysql-connector-j`)
- **Security & JWT:** `spring-boot-starter-security` (Stateless Session + `BCryptPasswordEncoder`) + `jjwt` (`0.12.6`)
- **Testing:** JUnit 5, MockMvc, Spring Security Test, H2 (`MODE=MySQL`) cho kiểm thử độc lập

---

## 2. Cấu trúc package & thư mục hiện tại

Package gốc thống nhất: **`com.finora`**.

```text
backend/
├── gradle/wrapper/
│   ├── gradle-wrapper.jar
│   └── gradle-wrapper.properties
├── src/
│   ├── main/
│   │   ├── java/com/finora/
│   │   │   ├── FinoraApplication.java
│   │   │   ├── config/               # SecurityConfig (CORS, Stateless), DemoUserProperties, DemoUserInitializer
│   │   │   ├── security/             # JwtProperties, JwtService, JwtAuthenticationFilter, CustomUserDetailsService,
│   │   │   │                         # RestAuthenticationEntryPoint, RestAccessDeniedHandler
│   │   │   ├── controller/           # AuthController (POST /api/v1/auth/login)
│   │   │   ├── service/              # AuthService, AuthServiceImpl
│   │   │   ├── repository/           # UserRepository
│   │   │   ├── entity/               # User, UserRole, UserStatus
│   │   │   ├── dto/                  # ApiResponse, ApiErrorResponse, LoginRequest, LoginResponseData, LoginUserDto
│   │   │   ├── mapper/               # UserMapper
│   │   │   ├── exception/            # GlobalExceptionHandler, InvalidCredentialsException,
│   │   │   │                         # AccountLockedException, InvalidJwtConfigurationException
│   │   │   └── util/                 # EmailNormalizer
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── db/migration/
│   │           └── V1__create_users_table.sql
│   └── test/
│       ├── java/com/finora/
│       │   ├── AuthLoginIntegrationTest.java
│       │   ├── InvalidJwtConfigIntegrationTest.java
│       │   ├── ProdProfileDemoSeederDisabledTest.java
│       │   └── security/JwtServiceTest.java
│       └── resources/
│           └── application-test.yml
├── .env.example
├── build.gradle
├── settings.gradle
├── gradlew
├── gradlew.bat
└── README.md
```

---

## 3. Cấu hình MySQL 8 & Biến môi trường

### Bước 1: Tạo database `finora_db` trên MySQL 8
Nếu database chưa tồn tại trên MySQL Server cục bộ, tạo mới bằng:

```sql
CREATE DATABASE IF NOT EXISTS finora_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

*(Hoặc chạy [database/sql/01_create_database.sql](../database/sql/01_create_database.sql). Không xóa hoặc ghi đè database hiện có.)*

### Bước 2: Thiết lập biến môi trường
Sao chép `backend/.env.example` thành `backend/.env` (không commit lên Git). `application.yml` tự động nạp `backend/.env` thông qua `spring.config.import: optional:file:.env[.properties]` (biến môi trường hệ thống vẫn được ưu tiên cao hơn nếu được set trực tiếp):

| Biến | Mô tả | Mặc định ở `.env.example` |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | Profile Spring (`dev` hoặc `prod`) | `dev` |
| `SERVER_PORT` | Cổng HTTP Backend | `8080` |
| `DB_HOST` | Máy chủ MySQL 8 | `localhost` |
| `DB_PORT` | Cổng MySQL 8 | `3306` |
| `DB_NAME` | Tên schema MySQL 8 | `finora_db` |
| `DB_USERNAME` | Tài khoản MySQL | *(cần điền tài khoản thật)* |
| `DB_PASSWORD` | Mật khẩu MySQL | *(cần điền mật khẩu thật)* |
| `JWT_SECRET` | Khóa ký HS256 (tối thiểu 32 ký tự / 256-bit) | *(bắt buộc cấu hình)* |
| `JWT_EXPIRATION_MS` | Thời hạn access token (ms) | `86400000` (24 giờ) |
| `CORS_ALLOWED_ORIGINS` | Origin Frontend được phép | `http://localhost:5173` |

---

## 4. Hướng dẫn cấu hình tài khoản Demo (Chỉ profile `dev`)

Khi chạy với profile `dev` (`SPRING_PROFILES_ACTIVE=dev`), `DemoUserInitializer` tự động kiểm tra `email` đã tồn tại hay chưa; nếu chưa tồn tại sẽ tạo 1 tài khoản mặc định với mật khẩu băm BCrypt (không tạo trùng khi restart, không chạy ở profile `prod`, không ghi mật khẩu ra log):

- **Email:** `demo@finora.local` (`FINORA_DEMO_USER_EMAIL`)
- **Password:** `Finora@Demo2026!` (`FINORA_DEMO_USER_PASSWORD`)
- **Full name:** `Finora Demo` (`FINORA_DEMO_USER_FULL_NAME`)
- **Role:** `USER`
- **Status:** `ACTIVE`

---

## 5. Cách chạy & kiểm thử Backend

Yêu cầu: **JDK 21** (`JAVA_HOME` trỏ tới JDK 21).

```bash
cd backend

# Chạy bộ kiểm thử tự động (JUnit 5 + MockMvc + H2 MySQL mode + Flyway)
./gradlew test --no-daemon      # Windows PowerShell: .\gradlew.bat test --no-daemon

# Build đầy đủ + đóng gói JAR
./gradlew build --no-daemon     # Windows PowerShell: .\gradlew.bat build --no-daemon

# Khởi chạy server kết nối MySQL 8 (sau khi đã nạp biến môi trường DB_* và JWT_SECRET)
./gradlew bootRun --no-daemon   # Windows PowerShell: .\gradlew.bat bootRun --no-daemon
```

---

## 6. API hiện có (Phase 1)

- `POST /api/v1/auth/login` — Public (permitAll), nhận `{ "email", "password" }`, trả về `{ "success": true, "message": "Đăng nhập thành công", "data": { "accessToken", "tokenType": "Bearer", "user": { "id", "fullName", "email", "role" } } }`.
- Mọi endpoint khác mặc định yêu cầu xác thực JWT Bearer Token (`Authorization: Bearer <token>`), trả về `401 UNAUTHORIZED` nếu thiếu hoặc token không hợp lệ.
