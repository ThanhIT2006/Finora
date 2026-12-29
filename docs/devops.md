# Tài Liệu DevOps & CI/CD — Finora

Tài liệu này quy định quy trình Git, kiểm thử tự động (CI) bằng **GitHub Actions**, bảo mật cấu hình và định hướng container hóa / triển khai tự động (CD) cho dự án **Finora** (`React + Spring Boot + Gradle + MySQL 8`).

---

## 1. Phân biệt trạng thái CI hiện tại, CI dự kiến và CD tương lai

| Hạng mục | Trạng thái | Mô tả thực tế |
| --- | --- | --- |
| **Frontend CI** (`frontend-ci.yml`) | **Sẵn sàng vận hành** | Frontend đã có `package.json`, `package-lock.json`, `lint`, `test` và `build`; các bước đã được kiểm tra thực tế trên local. |
| **Backend CI** (`backend-ci.yml`) | **Sẵn sàng vận hành (Phase 1)** | Backend đã khởi tạo Gradle Wrapper (`8.14.3`), JDK 21 và 11 test (`AuthLoginIntegrationTest`, `InvalidJwtConfigIntegrationTest`, `ProdProfileDemoSeederDisabledTest`, `JwtServiceTest`) chạy trên profile `test` (H2 `MODE=MySQL` + Flyway), không phụ thuộc MySQL local. |
| **Full CI** (`full-ci.yml`) | **Điều phối song song FE/BE** | Cả `frontend-ci` và `backend-ci` đều tự động kích hoạt độc lập khi `backend/build.gradle` và `backend/gradlew` tồn tại. |
| **Docker & Docker Compose** | **Định hướng tương lai** | Chưa tạo `Dockerfile` hoặc `docker-compose.yml` ở giai đoạn quy hoạch do Backend và cấu hình DB chưa được xác minh thực tế. |
| **CD (Continuous Deployment)** | **Định hướng tương lai** | Triển khai tự động lên môi trường staging/production sẽ thực hiện sau khi hoàn tất Backend, tích hợp MySQL 8 và đóng gói Docker. |

---

## 2. Vai trò của DevOps trong Finora

- **Đảm bảo chất lượng liên tục:** Mọi thay đổi mã nguồn ở `frontend/` và `backend/` đều phải vượt qua kiểm tra type-check/lint, unit test và build tự động trước khi gộp vào nhánh chính.
- **Tách biệt quy trình build FE và BE:** Frontend (Node.js 24 / npm) và Backend (JDK 21 / Gradle Groovy DSL) vận hành độc lập theo từng thư mục (`frontend/`, `backend/`), lỗi ở một phía không bị che giấu bởi phía còn lại.
- **An toàn cấu hình & bảo mật:** Không lưu thông tin nhạy cảm trong mã nguồn hay workflow; chuẩn hóa quản lý secrets qua GitHub Actions Secrets / Environment Secrets.

---

## 3. Quy trình Git & Chiến lược phân nhánh (Branch Strategy)

### Các nhánh chính
- **`main`:** Mã nguồn ổn định cao nhất, luôn sẵn sàng đóng gói/phát hành; không push trực tiếp, chỉ nhận code qua Pull Request đã vượt qua CI.
- **`develop`:** Nhánh tích hợp phát triển chung giữa Frontend, Backend và Tài liệu.

### Các nhánh làm việc
- `feat/fe-<ten-tinh-nang>`: Phát triển tính năng Frontend.
- `feat/be-<ten-tinh-nang>`: Phát triển tính năng Backend.
- `fix/<mo-ta-ngan>`: Sửa lỗi Frontend, Backend hoặc CI.
- `docs/<mo-ta-ngan>`: Cập nhật tài liệu kiến trúc/đặc tả.
- `chore/<mo-ta-ngan>`: Chuẩn hóa cấu hình, workflow, dependencies.

### Quy ước Commit
Tuân thủ **Conventional Commits** (`feat(...)`, `fix(...)`, `docs(...)`, `refactor(...)`, `test(...)`, `chore(...)`), xem chi tiết tại [docs/conventions.md](./conventions.md).

---

## 4. Quy trình Pull Request (PR)

1. Tạo nhánh mới từ `develop` (hoặc `main` đối với hotfix).
2. Kiểm tra cục bộ trước khi mở PR:
   - Với `frontend/`: chạy `npm run lint`, `npm test`, `npm run build`.
   - Với `backend/` *(khi đã khởi tạo)*: chạy `./gradlew test --no-daemon` và `./gradlew build --no-daemon`.
3. Tạo Pull Request vào nhánh đích kèm mô tả rõ phạm vi thay đổi, ảnh/kết quả kiểm tra (nếu sửa UI/API) và cập nhật tài liệu liên quan trong `docs/`.
4. Đảm bảo tất cả **GitHub Actions checks** bắt buộc đạt trạng thái xanh (không tắt check, không gộp PR khi CI đang đỏ).
5. Review chéo ít nhất 1 thành viên trước khi merge; khuyến nghị sử dụng **Squash and merge** hoặc **Rebase and merge** để giữ lịch sử Git gọn sạch.

---

## 5. Kiến trúc GitHub Actions Workflows

Toàn bộ workflow đặt tại `.github/workflows/`:

### 5.1. Frontend CI ([.github/workflows/frontend-ci.yml](../.github/workflows/frontend-ci.yml))
- **Trigger:** `push` và `pull_request` tới `main`/`develop` khi có thay đổi trong `frontend/**` hoặc chính workflow, kèm `workflow_dispatch`.
- **Môi trường:** `ubuntu-latest`, **Node.js 24** với npm cache dựa trên `frontend/package-lock.json`.
- **Các bước thực thi (trong `frontend/`):**
  1. `npm ci`: Cài dependency chính xác theo lockfile.
  2. Kiểm tra nếu `package.json` có script `lint` thì chạy `npm run lint` (`tsc --noEmit`).
  3. Kiểm tra nếu `package.json` có script `test` thì chạy `npm test`.
  4. Chạy `npm run build` để kiểm tra đóng gói production.
  5. Khi thất bại (`if: failure()`), tự động upload log lỗi (`frontend/ci-*.log`, npm logs) làm artifact để truy vết.

### 5.2. Backend CI ([.github/workflows/backend-ci.yml](../.github/workflows/backend-ci.yml))
- **Trigger:** `push` và `pull_request` tới `main`/`develop` khi có thay đổi trong `backend/**` hoặc chính workflow, kèm `workflow_dispatch`.
- **Môi trường:** `ubuntu-latest`, **JDK 21** (Eclipse Temurin) và **Gradle** (`gradle/actions/setup-gradle@v4`).
- **Các bước thực thi (trong `backend/`):**
  1. Kiểm tra sự tồn tại của `build.gradle` và `gradlew`.
  2. Cấp quyền thực thi `chmod +x gradlew`.
  3. Chạy `./gradlew test --no-daemon` (JUnit 5 + MockMvc + H2 `MODE=MySQL` + Flyway `V1__create_users_table.sql`, không cần kết nối MySQL local).
  4. Chạy `./gradlew build --no-daemon`.
  5. Khi thất bại (`if: failure()`), upload `backend/build/reports/tests/` và `backend/build/test-results/` làm artifact.

### 5.3. Full CI ([.github/workflows/full-ci.yml](../.github/workflows/full-ci.yml))
- **Trigger:** `push` và `pull_request` tới `main`/`develop`, kèm `workflow_dispatch`.
- **Cơ chế điều phối:** Chạy hai job độc lập song song (`frontend-ci` và `backend-ci`, không ràng buộc `needs` để lỗi của một phần không che giấu phần còn lại):
  - `frontend-ci` luôn chạy kiểm tra Frontend độc lập.
  - `backend-ci` kiểm tra `backend/build.gradle` và `backend/gradlew` (`hashFiles(...) != ''`) và chạy đầy đủ Gradle `test` + `build` cho Backend.

---

## 6. Quản lý GitHub Secrets & Bảo mật

**Nguyên tắc bắt buộc:** Tuyệt đối không hardcode mật khẩu DB, `JWT_SECRET`, API key hoặc thông tin đăng nhập trong workflow YAML, `application.yml`, `.env.example` hay mã nguồn.

### Phân nhóm biến cần quản lý qua GitHub Secrets / Environment Secrets (giai đoạn sau)
- **Database (MySQL 8):** `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` (hoặc `SPRING_DATASOURCE_URL` dùng cho môi trường triển khai; khi chạy test CI có thể dùng H2/Testcontainers MySQL tùy cấu hình sau này).
- **Bảo mật ứng dụng:** `JWT_SECRET` (khóa ký token đủ độ dài tối thiểu 256-bit).
- **Tích hợp AI:** `AI_API_KEY` (hoặc khóa dịch vụ OCR / LLM / TTS).
- **Triển khai CD (tương lai):** `REGISTRY_USERNAME`, `REGISTRY_PASSWORD` / token, `SSH_PRIVATE_KEY`, `SERVER_HOST`.

Khuyến nghị tách **GitHub Environments** (`staging`, `production`) có cấu hình `Required reviewers` cho `production` trước khi phát hành.

---

## 7. Định hướng Docker, Docker Compose & CD tương lai

> **Lưu ý:** Chưa tạo file Docker trong giai đoạn quy hoạch hiện tại. Phần dưới đây là định hướng kiến trúc khi bước vào giai đoạn Docker hóa (Bước 9 trong [development-roadmap.md](./development-roadmap.md)).

### Định hướng đóng gói Container
- **Frontend (`frontend/Dockerfile` dự kiến):** Multi-stage build — Stage 1 dùng `node:24-alpine` chạy `npm ci && npm run build`; Stage 2 dùng `nginx:alpine` phục vụ tĩnh `dist/` (cấu hình SPA fallback `try_files $uri /index.html`).
- **Backend (`backend/Dockerfile` dự kiến):** Multi-stage build — Stage 1 dùng image Gradle/JDK 21 chạy `./gradlew bootJar --no-daemon`; Stage 2 dùng JRE 21 (`eclipse-temurin:21-jre-alpine`) chạy file `.jar` với user non-root.
- **Database (`MySQL 8`):** Sử dụng image chính thức `mysql:8.0` kèm volume lưu trữ bền vững và healthcheck (`mysqladmin ping`) trước khi Backend khởi động để Flyway chạy migration an toàn.

### Định hướng Docker Compose (môi trường local tích hợp / staging)
- Gồm 3 service chính trong `docker-compose.yml` (tương lai): `mysql` (MySQL 8), `backend` (Spring Boot API cổng 8080, phụ thuộc healthcheck `mysql`), `frontend` (Nginx cổng 80/5173).
- Toàn bộ thông tin nhạy cảm nạp từ file `.env` cục bộ (đã nằm trong `.gitignore`), không gắn cứng trong `docker-compose.yml`.

### Định hướng CD (Continuous Deployment)
1. Khi merge vào `main` (hoặc gắn tag phiên bản `v*`), workflow CD tương lai sẽ chạy sau khi `Full CI` thành công.
2. Build và push Docker image (`finora-frontend`, `finora-backend`) lên container registry (GHCR hoặc Docker Hub).
3. Triển khai lên server/cloud môi trường đích sử dụng biến môi trường bảo mật từ GitHub Environment Secrets, xác minh healthcheck `/actuator/health` và giao diện web sau deploy.
