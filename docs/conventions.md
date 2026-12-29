# Quy Ước Phát Triển Dự Án Finora (Conventions)

Tài liệu này quy định các tiêu chuẩn kỹ thuật thống nhất cho toàn bộ dự án **Finora** ở cả **Frontend**, **Backend**, **Gradle**, **Database** và **Git**.

---

## 1. Quy ước Frontend (React + TypeScript + Vite)

### Đặt tên thư mục và tệp
- Thư mục trong `frontend/src/` giữ nguyên cấu trúc chuẩn: `assets/`, `components/`, `contexts/`, `hooks/`, `layouts/`, `pages/`, `services/`, `styles/`, `types/`, `utils/`.
- **React Components / Pages / Layouts / Contexts:** dùng `PascalCase.tsx` (ví dụ: `DashboardPage.tsx`, `ConfirmDialog.tsx`, `AppLayout.tsx`, `AuthContext.tsx`).
- **Hooks:** dùng `camelCase.ts` bắt đầu bằng `use` (ví dụ: `useAsyncData.ts`, `useUnsavedChanges.ts`).
- **Services / Utils / Types:** dùng `camelCase.ts` (ví dụ: `transactionService.ts`, `apiClient.ts`, `format.ts`, `validation.ts`).
- **Unit Test:** đặt trong `__tests__/*.test.ts` (ví dụ: `businessLogic.test.ts`).

### Tổ chức Component & Giao diện
- Sử dụng Functional Component với TypeScript interface rõ ràng cho props.
- Tái sử dụng component dùng chung trong `frontend/src/components/common/` (`Button`, `InputField`, `Modal`, `ConfirmDialog`, `DataTable`, `StateViews`) và layout trong `frontend/src/layouts/`.
- Giữ nguyên hệ thống design token trong `frontend/tailwind.config.js` (màu sắc, font `Be Vietnam Pro` / `JetBrains Mono`, spacing `gutter-*`, responsive breakpoints).
- Mọi màn hình tải dữ liệu bất đồng bộ phải xử lý đủ 3 trạng thái: **Loading**, **Empty** và **Error** (`LoadingState`, `EmptyState`, `ErrorState`).

### Quản lý API & Xử lý lỗi
- Không gọi `fetch` trực tiếp bên trong `pages/` hoặc `components/`; mọi giao tiếp HTTP phải đi qua `frontend/src/services/*.ts` sử dụng `apiRequest()` từ `apiClient.ts`.
- Mọi service phải bảo toàn cơ chế chuyển đổi `getDataMode() === 'sandbox'` và `'api'` để Frontend luôn hoạt động độc lập khi Backend chưa chạy.
- Lỗi từ API được chuẩn hóa thành `ApiError` (`status`, `code`, `message`, `isNetworkError`) và hiển thị thân thiện qua `ToastContext` hoặc `ErrorState`.

---

## 2. Quy ước Backend (Java 21 + Spring Boot 3.x)

### Package gốc & Phân lớp
- **Package gốc thống nhất:** `com.finora` (tuyệt đối không tạo `com.finora.backend`, `com.example` hay package gốc khác).
- Tên package luôn viết **chữ thường**:
  - `com.finora.config`
  - `com.finora.security`
  - `com.finora.controller`
  - `com.finora.service`
  - `com.finora.repository`
  - `com.finora.entity`
  - `com.finora.dto`
  - `com.finora.mapper`
  - `com.finora.exception`
  - `com.finora.util`
- **Class Java:** `PascalCase` gắn hậu tố theo vai trò (`*Controller`, `*Service`, `*ServiceImpl`, `*Repository`, `*Entity` hoặc tên miền rõ nghĩa, `*Request`, `*Response`, `*Mapper`, `*Exception`).
- **Method và biến:** `camelCase`.

### Trách nhiệm từng tầng
- **Controller:** Chỉ tiếp nhận HTTP Request, kiểm tra đầu vào bằng `@Valid`, gọi Service và trả DTO. Không viết logic nghiệp vụ hoặc gọi Repository trực tiếp trong Controller.
- **Service:** Xử lý toàn bộ nghiệp vụ, quản lý transaction (`@Transactional`), kiểm tra quyền sở hữu dữ liệu theo `userId` lấy từ `SecurityContext` (JWT).
- **Repository:** Truy vấn MySQL 8 qua Spring Data JPA (`JpaRepository`).
- **Entity:** Ánh xạ bảng DB; **không** trả trực tiếp Entity ra Controller.
- **DTO:** Tách Request DTO và Response DTO, khớp tên field JSON với `frontend/src/types/index.ts`.
- **Mapper:** Chuyển đổi dữ liệu giữa Entity và DTO.
- **Exception:** Xử lý lỗi tập trung bằng `@RestControllerAdvice` trong `com.finora.exception`, trả về JSON thống nhất `{ "code": "...", "message": "..." }`.

---

## 3. Quy ước Gradle (Backend Build Tool)

- Sử dụng **Gradle với Groovy DSL** (`build.gradle`, `settings.gradle`) và Gradle Wrapper (`gradlew`, `gradlew.bat`).
- Quản lý toàn bộ dependency, plugin Spring Boot và phiên bản Java 21 thống nhất qua `build.gradle` (Groovy DSL).

---

## 4. Quy ước Database (MySQL 8 + Flyway)

- Hệ quản trị CSDL thống nhất: **MySQL 8** (InnoDB, `utf8mb4`, `utf8mb4_unicode_ci`).
- Tài liệu, SQL tham chiếu và sơ đồ ERD quy hoạch lưu tập trung tại `database/` (`sql/`, `diagrams/`, `documentation/`).
- Hệ thống migration chính thức duy nhất khi Backend chạy là **Flyway** đặt tại `backend/src/main/resources/db/migration/` (xem [database/migrations/README.md](../database/migrations/README.md)), tuân thủ quy tắc đặt tên:
  - `V1__create_core_tables.sql`, `V2__seed_default_categories.sql`, ... (dùng `snake_case`, hai dấu gạch dưới `__` sau số phiên bản).
- **Quy tắc đặt tên bảng & cột:**
  - Tên bảng: `snake_case` số nhiều (`users`, `user_preferences`, `accounts`, `categories`, `transaction_attachments`, `transactions`, `budgets`, `financial_goals`).
  - Tên cột: `snake_case` (`user_id`, `category_id`, `transaction_date`, `limit_amount`, `created_at`, `updated_at`, `deleted_at`).
  - Tên ràng buộc: `pk_*`, `fk_*`, `uq_*`, `idx_*`, `chk_*`.
- **Tiền tệ & Thời gian:** Tiền tệ dùng `BIGINT` (VND, không dùng `FLOAT`/`DOUBLE`); thời điểm dùng `DATETIME(6)` (UTC); ngày nghiệp vụ dùng `DATE`.
- **Soft Delete:** Sử dụng cột `deleted_at DATETIME(6) NULL` kết hợp cột sinh `is_active` cho các ràng buộc `UNIQUE`; dữ liệu chính thức luôn lọc `deleted_at IS NULL`.

---

## 5. Quy ước API

- Tiền tố thống nhất: `/api/v1/...`.
- Đặt tên resource theo danh từ số nhiều `kebab-case` (`/api/v1/transactions`, `/api/v1/categories`, `/api/v1/budgets`, `/api/v1/reports/monthly`).
- Đúng ngữ nghĩa HTTP Method (`GET`, `POST`, `PUT`, `DELETE`).
- Dữ liệu tiền tệ truyền nhận là số nguyên **VND**; ngày nghiệp vụ định dạng `YYYY-MM-DD`.

---

## 6. Quy ước Git & Bảo mật

- **Branch theo chức năng:**
  - `main`: Mã nguồn ổn định.
  - `develop`: Nhánh tích hợp phát triển chung.
  - Nhánh tính năng / sửa lỗi: `feat/fe-<ten>`, `feat/be-<ten>`, `fix/<mo-ta>`, `docs/<mo-ta>`.
- **Bảo mật file môi trường:**
  - Tuyệt đối **không commit** `.env`, `frontend/.env`, `backend/.env`, API key, `JWT_SECRET` hoặc mật khẩu DB vào Git.
  - Chỉ commit `.env.example` với giá trị mẫu không nhạy cảm.
- **Commit message (Conventional Commits):**
  ```text
  <type>(<scope>): <mô tả ngắn gọn rõ ràng>
  ```
  Ví dụ:
  - `docs(architecture): unify spring boot gradle and mysql 8 stack`
  - `chore(backend): prepare com.finora package folder structure`
  - `feat(be-auth): implement jwt login and register endpoints`
