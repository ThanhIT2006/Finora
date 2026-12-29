# Đặc Tả REST API — Finora (Dự Kiến)

> **Trạng thái chung:**  
> - **ĐÃ TRIỂN KHAI (Backend Phase 1):** `POST /api/v1/auth/login` (cùng `JwtAuthenticationFilter`, `GlobalExceptionHandler` chuẩn `{ success: false, code, message }`).  
> - **DỰ KIẾN – CHƯA TRIỂN KHAI:** Toàn bộ các API còn lại (`/auth/register`, `/auth/me`, `/auth/logout`, `/users/*`, `/transactions/*`, `/categories/*`, `/budgets/*`, `/reports/*`, `/trash/*`, `/ai/*`).  
> Tài liệu được đối chiếu trực tiếp với mã nguồn thực tế của Frontend tại `frontend/src/services/*.ts`, `frontend/src/services/apiClient.ts`, `frontend/src/types/index.ts` và Backend `com.finora.controller.AuthController`.

---

## Quy ước chung

- **Base URL thống nhất:** `http://localhost:8080/api/v1` (khớp với `VITE_API_BASE_URL`).
- **Xác thực:** Sử dụng JWT Bearer Token trong header `Authorization: Bearer <token>` (ngoại trừ `POST /auth/login` và `POST /auth/register`).
- **Định dạng dữ liệu:**
  - Request/Response mặc định: `application/json` (riêng quét OCR hóa đơn sử dụng `multipart/form-data`).
  - Tiền tệ: Số nguyên đơn vị **VND** (ví dụ `115000`, `20000000`).
  - Ngày tháng nghiệp vụ: chuỗi ISO `YYYY-MM-DD`; thời điểm: chuỗi ISO-8601 (`YYYY-MM-DDTHH:mm:ssZ`).
- **Cơ chế giải nén dữ liệu của `apiClient.ts`:**
  - Nếu JSON trả về là object có key `data` và tổng số key `<= 3` (ví dụ `{ "data": <payload> }`), `apiClient.ts` sẽ tự động trả về `payload.data`; hoặc Backend có thể trả trực tiếp `<payload>`.
- **Format lỗi chuẩn (khớp `ApiError` trong `apiClient.ts`):**
  ```json
  {
    "code": "VALIDATION_ERROR",
    "message": "Thông điệp lỗi tiếng Việt rõ ràng cho người dùng"
  }
  ```

---

## 1. Nhóm Authentication (`authService.ts`)

### 1.1. Đăng nhập *(ĐÃ TRIỂN KHAI — BACKEND PHASE 1)*
- **Method & Endpoint:** `POST /api/v1/auth/login`
- **Mục đích:** Xác thực email và mật khẩu bằng BCrypt, kiểm tra trạng thái `ACTIVE` và cấp JWT access token.
- **Request:**
  ```json
  {
    "email": "demo@finora.local",
    "password": "********"
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Đăng nhập thành công",
    "data": {
      "accessToken": "<jwt_token>",
      "tokenType": "Bearer",
      "user": {
        "id": 1,
        "fullName": "Finora Demo",
        "email": "demo@finora.local",
        "role": "USER"
      }
    }
  }
  ```
  *(Frontend `authService.ts` nhận `data` thông qua cơ chế giải nén tự động của `apiClient.ts`, lưu `accessToken` vào `finora_auth_token` và ánh xạ `fullName` sang `User.name` / `User.fullName` mà không lưu mật khẩu).*
- **HTTP Status:** `200 OK`, `400 Bad Request` (`VALIDATION_ERROR`), `401 Unauthorized` (`INVALID_CREDENTIALS`), `403 Forbidden` (`ACCOUNT_LOCKED`), `500 Internal Server Error` (`JWT_CONFIGURATION_ERROR`).
- **Quy tắc nghiệp vụ:** Email hợp lệ (`@Email`, `@NotBlank`), password không rỗng (`@NotBlank`); kiểm tra BCrypt hash; từ chối nếu tài khoản bị khóa (`status != ACTIVE`); tuyệt đối không trả `password` trong response.

### 1.2. Đăng ký tài khoản *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/auth/register`
- **Mục đích:** Đăng ký người dùng mới, khởi tạo tùy chọn mặc định và danh mục mặc định.
- **Request:**
  ```json
  {
    "name": "Nguyễn Minh Anh",
    "email": "minhanh.nguyen@gmail.com",
    "password": "********"
  }
  ```
- **Response (`201 Created`):** `AuthSession` (`user`, `token`, `preferences`).
- **HTTP Status:** `201 Created`, `400 Bad Request`, `409 Conflict`.
- **Quy tắc nghiệp vụ:** `name` tối thiểu 2 ký tự; `email` duy nhất (`409` nếu trùng); `password` tối thiểu 8 ký tự (theo validation trên `RegisterPage.tsx`); tự động seed danh mục thu/chi mặc định và `user_preferences`.

### 1.3. Lấy thông tin phiên hiện tại *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `GET /api/v1/auth/me`
- **Mục đích:** Khôi phục phiên đăng nhập khi tải lại ứng dụng bằng JWT token hiện tại.
- **Request:** Header `Authorization: Bearer <token>`.
- **Response (`200 OK`):** Đối tượng `User` (`id`, `name`, `email`, `avatarUrl`, `createdAt`).
- **HTTP Status:** `200 OK`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ & Lưu ý đồng bộ:** Hiện tại `authService.getCurrentSession()` gọi `apiRequest<User>('/auth/me')` và tự gắn `preferences` mặc định ở client. Khi triển khai Backend, đề xuất nâng cấp trả về `{ user, preferences }` (hoặc dùng endpoint lấy preferences) và đồng bộ lại `authService.ts` để giữ nguyên cài đặt người dùng khi reload trang.

### 1.4. Đăng xuất *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/auth/logout`
- **Mục đích:** Thông báo đăng xuất phiên hiện tại về phía server (nếu có cơ chế thu hồi token).
- **Request:** Header `Authorization: Bearer <token>`.
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `401 Unauthorized`.

---

## 2. Nhóm User / Profile (`settingsService.ts`)

### 2.1. Cập nhật hồ sơ cá nhân *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `PUT /api/v1/users/profile`
- **Mục đích:** Cập nhật họ tên, email và ảnh đại diện người dùng.
- **Request:** `{ "name": "Nguyễn Minh Anh", "email": "minhanh.nguyen@gmail.com", "avatarUrl": "..." }`
- **Response (`200 OK`):** `AuthSession` đã cập nhật.
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `409 Conflict`.
- **Quy tắc nghiệp vụ:** Email hợp lệ và không trùng với tài khoản khác.

### 2.2. Đổi mật khẩu *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `PUT /api/v1/users/password`
- **Mục đích:** Thay đổi mật khẩu đăng nhập.
- **Request:** `{ "currentPassword": "********", "newPassword": "********" }`
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `400 Bad Request`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ:** Kiểm tra đúng `currentPassword`; `newPassword` tối thiểu 8 ký tự (khớp `SettingsPage.tsx`) và khác mật khẩu cũ.

### 2.3. Cập nhật tùy chọn cá nhân *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `PUT /api/v1/users/preferences`
- **Mục đích:** Cập nhật cài đặt cá nhân (`UserPreferences`).
- **Request:** Một phần hoặc toàn bộ `UserPreferences`, ví dụ:
  ```json
  {
    "budgetAlertThreshold": 80,
    "autoAiCategorySuggestion": true
  }
  ```
- **Response (`200 OK`):** `AuthSession` chứa `preferences` mới.
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ:** `budgetAlertThreshold` nằm trong `50..100` (UI `SettingsPage.tsx` hiện cho phép chọn `80` hoặc `90`).

---

## 3. Nhóm Transactions (`transactionService.ts`)

### 3.1. Danh sách giao dịch *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `GET /api/v1/transactions`
- **Mục đích:** Lấy danh sách giao dịch chưa xóa mềm có lọc và phân trang.
- **Request (Query Params):** `month`, `year`, `search`, `type` (`thu` | `chi`), `categoryId`, `fromDate` (`YYYY-MM-DD`), `toDate` (`YYYY-MM-DD`), `page`, `pageSize`.
- **Response (`200 OK`):** `PaginatedResult<Transaction>` (`items`, `total`, `page`, `pageSize`, `totalPages`).
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ:** Chỉ trả về giao dịch thuộc `userId` từ JWT và `deletedAt IS NULL`; sắp xếp mặc định `transactionDate DESC, createdAt DESC`.

### 3.2. Chi tiết giao dịch *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `GET /api/v1/transactions/{id}`
- **Mục đích:** Lấy thông tin chi tiết một giao dịch.
- **Request:** Path param `id`.
- **Response (`200 OK`):** `Transaction`.
- **HTTP Status:** `200 OK`, `401 Unauthorized`, `404 Not Found`.
- **Quy tắc nghiệp vụ:** Trả `404` nếu không tồn tại, đã xóa mềm hoặc không thuộc `userId` hiện tại.

### 3.3. Tạo giao dịch mới *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/transactions`
- **Mục đích:** Thêm giao dịch thu hoặc chi mới.
- **Request (`TransactionInput`):**
  ```json
  {
    "type": "chi",
    "amount": 115000,
    "categoryId": "cat-an-uong",
    "transactionDate": "2026-12-14",
    "description": "Cơm trưa văn phòng & cà phê Highlands",
    "paymentMethod": "Ví MoMo",
    "receiptId": null
  }
  ```
- **Response (`201 Created`):** `Transaction` vừa tạo (kèm `categoryName`, `categoryIcon`).
- **HTTP Status:** `201 Created`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`.
- **Quy tắc nghiệp vụ:** `amount` là số nguyên VND `> 0`; `categoryId` thuộc user, chưa xóa mềm và có `type` khớp với giao dịch; `transactionDate` đúng `YYYY-MM-DD`.

### 3.4. Cập nhật giao dịch *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `PUT /api/v1/transactions/{id}`
- **Mục đích:** Cập nhật thông tin giao dịch hiện có.
- **Request:** `TransactionInput`.
- **Response (`200 OK`):** `Transaction` sau cập nhật.
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`.
- **Quy tắc nghiệp vụ:** Kiểm tra quyền sở hữu, `deletedAt IS NULL`, và toàn bộ quy tắc hợp lệ như khi tạo mới.

### 3.5. Xóa mềm giao dịch *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `DELETE /api/v1/transactions/{id}`
- **Mục đích:** Chuyển giao dịch vào Thùng rác (`deletedAt = now`).
- **Request:** Path param `id`.
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `401 Unauthorized`, `404 Not Found`.
- **Quy tắc nghiệp vụ:** Không xóa cứng; loại giao dịch khỏi tính toán ngân sách và báo cáo tháng.

---

## 4. Nhóm Categories (`categoryService.ts`)

### 4.1. Danh sách danh mục *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `GET /api/v1/categories`
- **Mục đích:** Lấy danh sách danh mục thu/chi chưa xóa mềm của người dùng.
- **Request:** Không có body/query bắt buộc.
- **Response (`200 OK`):** `Category[]` (gồm `id`, `userId`, `name`, `type`, `icon`, `isDefault`, `transactionCount`, `deletedAt`).
- **HTTP Status:** `200 OK`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ:** `transactionCount` chỉ đếm các giao dịch chưa xóa mềm thuộc danh mục đó.

### 4.2. Tạo danh mục mới *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/categories`
- **Mục đích:** Tạo danh mục thu hoặc chi mới.
- **Request (`CategoryInput`):** `{ "name": "Cà phê", "type": "chi", "icon": "local_cafe" }`
- **Response (`201 Created`):** `Category`.
- **HTTP Status:** `201 Created`, `400 Bad Request`, `401 Unauthorized`, `409 Conflict`.
- **Quy tắc nghiệp vụ:** Tên không rỗng, không trùng tên trong cùng `(userId, type)` đối với các danh mục chưa xóa mềm.

### 4.3. Cập nhật danh mục *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `PUT /api/v1/categories/{id}`
- **Mục đích:** Sửa tên, loại hoặc icon danh mục.
- **Request (`CategoryInput`):** `{ "name": "...", "type": "thu" | "chi", "icon": "..." }`
- **Response (`200 OK`):** `Category`.
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`, `409 Conflict`.
- **Quy tắc nghiệp vụ:** Không cho phép đổi `type` nếu danh mục đã có giao dịch gắn kết (hoặc kiểm tra nhất quán loại thu/chi).

### 4.4. Xóa mềm danh mục *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `DELETE /api/v1/categories/{id}`
- **Mục đích:** Chuyển danh mục vào Thùng rác (`deletedAt = now`).
- **Request:** Path param `id`.
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`.
- **Quy tắc nghiệp vụ:** Bảo toàn giao dịch lịch sử (không xóa dây chuyền giao dịch); xác định rõ có cho phép xóa mềm danh mục mặc định hay không khi triển khai Backend.

---

## 5. Nhóm Budgets (`budgetService.ts`)

### 5.1. Danh sách ngân sách theo tháng *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `GET /api/v1/budgets?month={month}&year={year}`
- **Mục đích:** Lấy danh sách ngân sách của tháng/năm kèm số liệu đã chi và trạng thái cảnh báo.
- **Request (Query Params):** `month` (`1..12`), `year`.
- **Response (`200 OK`):** `Budget[]` (`id`, `userId`, `categoryId`, `categoryName`, `categoryIcon`, `month`, `year`, `limitAmount`, `spentAmount`, `remainingAmount`, `usagePercent`, `status`, `deletedAt`).
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ & Lưu ý đồng bộ:**
  - `spentAmount` = tổng `amount` các giao dịch `type = 'chi'`, `deletedAt IS NULL` thuộc `categoryId` trong `month/year`.
  - `remainingAmount = limitAmount - spentAmount`, `usagePercent = Math.round((spentAmount / limitAmount) * 100)`.
  - Trong `sandboxStore.ts`, trạng thái tính là `exceeded` khi `usagePercent > 100`, `warning` khi `usagePercent >= budgetAlertThreshold` (mặc định 80), ngược lại `normal`. Cần chốt đồng nhất `> 100` (hoặc `>= 100` nếu muốn cảnh báo vượt ngay tại mốc 100%) khi triển khai Backend.

### 5.2. Tạo hoặc cập nhật (Upsert) ngân sách *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/budgets`
- **Mục đích:** Tạo ngân sách mới hoặc cập nhật hạn mức nếu đã tồn tại trong cùng tháng/danh mục.
- **Request (`BudgetInput`):**
  ```json
  {
    "categoryId": "cat-an-uong",
    "month": 12,
    "year": 2026,
    "limitAmount": 6000000
  }
  ```
- **Response (`200 OK` / `201 Created`):** `Budget`.
- **HTTP Status:** `200 OK` / `201 Created`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`.
- **Quy tắc nghiệp vụ:** `limitAmount > 0` (VND); `categoryId` phải tồn tại, chưa xóa mềm và có `type = 'chi'`.

### 5.3. Cập nhật ngân sách theo ID *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `PUT /api/v1/budgets/{id}`
- **Mục đích:** Cập nhật hạn mức ngân sách theo ID.
- **Request (`BudgetInput`):** `{ "categoryId": "...", "month": 12, "year": 2026, "limitAmount": 6500000 }`
- **Response (`200 OK`):** `Budget`.
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`.

### 5.4. Xóa mềm ngân sách *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `DELETE /api/v1/budgets/{id}`
- **Mục đích:** Chuyển ngân sách vào Thùng rác (`deletedAt = now`).
- **Request:** Path param `id`.
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `401 Unauthorized`, `404 Not Found`.

---

## 6. Nhóm Reports (`reportService.ts`)

### 6.1. Báo cáo tài chính tháng *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `GET /api/v1/reports/monthly?month={month}&year={year}`
- **Mục đích:** Cung cấp dữ liệu tổng hợp phục vụ Dashboard và trang Báo cáo tháng.
- **Request (Query Params):** `month` (`1..12`), `year`.
- **Response (`200 OK`):** `MonthlySummaryReport` (`totalIncome`, `totalExpense`, `balance`, `savingsRate`, `totalBudgetLimit`, `totalBudgetRemaining`, `budgetUsagePercent`, `prevMonthIncome`, `prevMonthExpense`, `prevMonthBalance`, `incomeChangePercent`, `expenseChangePercent`, `balanceDiff`, `weeklyBreakdown`, `sixMonthTrend`, `categoryBreakdown`, `transactionCount`).
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ:** Chỉ tổng hợp bản ghi có `deletedAt IS NULL`; nếu tháng trước chưa có số liệu làm mẫu số, các trường `*ChangePercent` trả `null`.

---

## 7. Nhóm Trash (`trashService.ts`)

### 7.1. Danh sách mục trong Thùng rác *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `GET /api/v1/trash`
- **Mục đích:** Lấy các mục đã xóa mềm (`giao-dich`, `danh-muc`, `ngan-sach`).
- **Request (Query Params):** `kind` (`giao-dich` | `danh-muc` | `ngan-sach`), `search`, `days` (`7d` | `30d`).
- **Response (`200 OK`):** `TrashItem[]` (`id`, `entityId`, `kind`, `title`, `meta`, `deletedAt`).
- **HTTP Status:** `200 OK`, `401 Unauthorized`.

### 7.2. Khôi phục một mục *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/trash/restore`
- **Mục đích:** Khôi phục một giao dịch, danh mục hoặc ngân sách từ Thùng rác (`deletedAt = null`).
- **Request:** `{ "kind": "giao-dich", "entityId": "tx-trash-1" }`
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`, `409 Conflict`.

### 7.3. Khôi phục tất cả *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/trash/restore-all`
- **Mục đích:** Khôi phục toàn bộ mục trong Thùng rác của người dùng.
- **Request:** Không có body.
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `401 Unauthorized`.

### 7.4. Xóa vĩnh viễn một mục *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `DELETE /api/v1/trash/hard-delete`
- **Mục đích:** Xóa cứng một mục khỏi MySQL 8.
- **Request:** `{ "kind": "giao-dich" | "danh-muc" | "ngan-sach", "entityId": "..." }`
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`.
- **Lưu ý tương thích kỹ thuật:** `trashService.ts` hiện gửi JSON body với method `DELETE`. Spring Boot hỗ trợ `@RequestBody` trên `@DeleteMapping`, tuy nhiên một số reverse proxy có thể lọc body của `DELETE`; cần kiểm tra cấu hình hạ tầng khi deploy hoặc thống nhất chuyển sang path/query param nếu cần sau này.

### 7.5. Xóa vĩnh viễn toàn bộ Thùng rác *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `DELETE /api/v1/trash/hard-delete-all`
- **Mục đích:** Xóa cứng toàn bộ bản ghi đang nằm trong Thùng rác của người dùng.
- **Request:** Không có body.
- **Response (`200 OK` / `204 No Content`):** Rỗng.
- **HTTP Status:** `200 OK` / `204 No Content`, `401 Unauthorized`.

---

## 8. Nhóm AI (`aiService.ts`)

### 8.1. Gợi ý phân loại giao dịch *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/ai/categorize`
- **Mục đích:** Dự đoán danh mục phù hợp từ mô tả giao dịch.
- **Request:** `{ "description": "Cơm trưa văn phòng & cà phê", "amount": 115000, "type": "chi" }`
- **Response (`200 OK`):** `AiCategorySuggestion` (`categoryId`, `categoryName`, `confidence`, `reason`).
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ:** Chỉ chọn từ danh mục hợp lệ của user (`type` khớp và `deletedAt IS NULL`), không tự lưu giao dịch.

### 8.2. Quét OCR hóa đơn từ hình ảnh *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/ai/ocr-receipt`
- **Mục đích:** Nhận ảnh hóa đơn và trích xuất dữ liệu giao dịch.
- **Request (`multipart/form-data`):** Field `receipt` (tệp ảnh `image/jpeg`, `image/png`, `image/webp`, dung lượng tối đa 10MB).
- **Response (`200 OK`):** `OcrReceiptResult` (`receiptId`, `imageUrl`, `merchant`, `receiptDate`, `totalAmount`, `suggestedCategoryId`, `suggestedCategoryName`, `items`, `extractionStatus`: `'success' | 'failed'`, `errorMessage`).
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `413 Payload Too Large`.
- **Quy tắc nghiệp vụ:** Validate định dạng và dung lượng file trên server; lưu bản ghi `transaction_attachments` để gắn `receiptId` khi người dùng xác nhận tạo giao dịch.

### 8.3. Tổng hợp báo cáo tài chính tháng bằng AI *(DỰ KIẾN – CHƯA TRIỂN KHAI)*
- **Method & Endpoint:** `POST /api/v1/ai/monthly-summary`
- **Mục đích:** Sinh nhận xét và khuyến nghị chi tiêu hằng tháng bằng AI.
- **Request:** `{ "month": 12, "year": 2026 }`
- **Response (`200 OK`):** `AiMonthlySummary` (`month`, `year`, `hasData`, `transactionCount`, `totalIncome`, `totalExpense`, `topExpenseCategory`, `expenseChangePercent`, `exceededBudgetCount`, `warningBudgetCount`, `sections`, `generatedAt`).
- **HTTP Status:** `200 OK`, `400 Bad Request`, `401 Unauthorized`.
- **Quy tắc nghiệp vụ:** Khi `transactionCount === 0`, trả `hasData: false` và không suy diễn số liệu ảo.

### 8.4. Tổng hợp báo cáo chi tiêu bằng giọng nói *(ĐỀ XUẤT MỞ RỘNG — CHƯA CÓ TRÊN FRONTEND)*
- **Method & Endpoint:** `POST /api/v1/ai/voice-summary` *(Dự kiến giai đoạn AI nâng cao)*
- **Mục đích:** Chuyển tóm tắt báo cáo chi tiêu tháng sang audio tiếng Việt (Text-to-Speech).
- **Ghi chú:** Chưa có phương thức gọi trong `aiService.ts` ở giai đoạn hiện tại.

---

## 9. Tổng hợp điểm chưa đồng bộ đã phát hiện khi đối chiếu Frontend

| Vấn đề phát hiện | Thực trạng Frontend | Phương án xử lý đề xuất (không sửa tên field FE) |
| --- | --- | --- |
| Phản hồi `GET /auth/me` | `authService.ts` nhận `User` và gán `preferences` mặc định ở client. | Khi triển khai Backend, trả `{ user, preferences }` từ `/auth/me` và cập nhật `authService.getCurrentSession()` đọc `preferences` thật. |
| Độ dài mật khẩu tối thiểu | `LoginPage.tsx` kiểm tra `>= 6`, `RegisterPage.tsx` và `SettingsPage.tsx` kiểm tra `>= 8`. | Backend chuẩn hóa quy tắc mật khẩu tối thiểu `8` ký tự khi đăng ký và đổi mật khẩu. |
| Ngưỡng `exceeded` ngân sách | `sandboxStore.ts` dùng `usagePercent > 100`. | Thống nhất rule `usagePercent > 100` (hoặc `>= 100` nếu cập nhật đồng bộ cả Sandbox và Backend sau). |
| `DELETE` có JSON body ở Trash | `trashService.hardDelete` gửi `{ kind, entityId }` qua `DELETE`. | Backend hỗ trợ `@DeleteMapping` với `@RequestBody` và kiểm tra proxy khi triển khai. |
