# Finora — Frontend (React + TypeScript + Vite)

Ứng dụng Frontend cho hệ thống quản lý tài chính cá nhân **Finora**, triển khai bám sát toàn bộ thiết kế giao diện Desktop và Mobile từ Stitch.

---

## 1. Công nghệ sử dụng

- **Framework & Ngôn ngữ:** React `^19.0.0`, React DOM `^19.0.0`, TypeScript `~5.7.3`
- **Routing:** React Router (`react-router-dom` `^7.1.5`)
- **Build Tool:** Vite 7
- **Styling:** Tailwind CSS `^3.4.17`, PostCSS `^8.4.49`, Autoprefixer `^10.4.20`
- **Giao tiếp API:** Fetch API thông qua `src/services/apiClient.ts`
- **Fonts & Icons:** `Be Vietnam Pro`, `JetBrains Mono` và `Material Symbols Outlined` (`index.html`)
- **Kiểm thử đơn vị:** Node test runner (`node --test`) cho format và validation

---

## 2. Cấu trúc thư mục

```text
frontend/
├── src/
│   ├── assets/
│   │   └── images/               # Ảnh minh họa auth, avatar mặc định, hóa đơn mẫu
│   ├── components/
│   │   └── common/               # Button, Card, Charts, ConfirmDialog, DataTable,
│   │                             # FinoraLogo, InputField, Modal, StateViews, ToastContainer
│   ├── contexts/                 # AuthContext (phiên, dataMode, selectedMonthKey), ToastContext
│   ├── hooks/                    # useAsyncData, useUnsavedChanges
│   ├── layouts/                  # AppLayout, AuthLayout, Header, Sidebar, MobileNav, navItems.ts
│   ├── pages/                    # 12 màn hình chức năng chính
│   ├── services/                 # apiClient.ts, các service theo module & sandboxStore.ts
│   ├── styles/
│   │   └── index.css             # Tailwind layers & CSS base
│   ├── types/
│   │   └── index.ts              # TypeScript domain interfaces & types
│   ├── utils/
│   │   ├── __tests__/            # businessLogic.test.ts
│   │   ├── cn.ts
│   │   ├── format.ts             # Format VND, ngày DD/MM/YYYY, tháng MM/YYYY
│   │   └── validation.ts         # Validation form & file ảnh hóa đơn
│   ├── App.tsx                   # Khai báo routes & route guards
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env                          # Biến môi trường local (bị ignore bởi Git)
├── .env.example                  # Mẫu biến môi trường
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js            # Design tokens từ Stitch
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 3. Hướng dẫn cài đặt và chạy lệnh

Yêu cầu **Node.js** (khuyến nghị v20 LTS trở lên) và **npm**.

```bash
cd frontend
npm install
```

Tạo tệp `.env` từ `.env.example` nếu chưa có (trên Windows PowerShell dùng `Copy-Item .env.example .env`):

```bash
cp .env.example .env
```

Các lệnh làm việc trong thư mục `frontend/`:

```bash
# Chạy dev server (mặc định http://localhost:5173)
npm run dev

# Kiểm tra kiểu TypeScript (tsc --noEmit)
npm run lint

# Chạy unit test cho logic format và validation
npm test

# Kiểm tra TypeScript và build bản production vào frontend/dist/
npm run build

# Xem trước bản build production
npm run preview
```

---

## 4. Biến môi trường

Cấu hình trong `frontend/.env` (mẫu tại `frontend/.env.example`):

| Biến | Giá trị mặc định | Mô tả |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080/api/v1` | Base URL của Backend REST API. |
| `VITE_APP_NAME` | `Finora` | Tên ứng dụng hiển thị. |
| `VITE_DATA_MODE` | `api` | Chế độ nguồn dữ liệu mặc định (`api` hoặc `sandbox`). |

---

## 5. Hai chế độ dữ liệu: `sandbox` và `api`

Frontend hỗ trợ chuyển đổi linh hoạt giữa hai chế độ thông qua `getDataMode()` / `setDataMode()` trong `src/services/apiClient.ts` (lưu tại `localStorage` với khóa `finora_data_mode`) và `AuthContext`:

1. **Chế độ `sandbox` (Ngoại tuyến với `localStorage`):**
   - Dữ liệu mẫu và thao tác CRUD được xử lý cục bộ trong `src/services/sandboxStore.ts` (khóa `finora_sandbox_db_v1`).
   - Giúp trải nghiệm, kiểm thử đầy đủ toàn bộ giao diện và luồng nghiệp vụ khi Backend chưa tồn tại.
   - Có thể kích hoạt ngay tại màn hình Đăng nhập (*"Dùng thử Sandbox ngoại tuyến"*), tại thông báo lỗi mạng (`ErrorState`), hoặc trong trang Cài đặt.

2. **Chế độ `api` (Kết nối Backend thật):**
   - Mọi service trong `src/services/` gọi HTTP qua `apiRequest()` tới `VITE_API_BASE_URL` (`http://localhost:8080/api/v1`).
   - Tự động đính kèm `Authorization: Bearer <token>` từ `localStorage` (`finora_auth_token`), tự động xóa token khi nhận `401 Unauthorized` và ném `ApiError` (`isNetworkError: true`) khi không kết nối được máy chủ.

---

## 6. Cách kết nối Backend trong tương lai

Khi Backend Spring Boot được triển khai và chạy tại `http://localhost:8080`:

1. Đảm bảo `frontend/.env` có `VITE_API_BASE_URL=http://localhost:8080/api/v1` và `VITE_DATA_MODE=api`.
2. Đảm bảo Backend cấu hình CORS cho phép origin `http://localhost:5173` (môi trường dev) và các method `GET, POST, PUT, DELETE, OPTIONS`.
3. Nếu trình duyệt từng lưu chế độ `sandbox` trong `localStorage`, chuyển lại sang chế độ `api` trong trang Cài đặt hoặc xóa khóa `finora_data_mode`.
4. Kiểm tra các điểm đồng bộ contract đã ghi nhận trong [docs/api-specification.md](../docs/api-specification.md) (đặc biệt là phản hồi `preferences` ở `GET /auth/me` trong `authService.ts`).

---

## 7. Quy tắc bảo toàn giao diện & cấu trúc

- Giữ nguyên bảng màu, typography, spacing, border radius và responsive tokens trong `tailwind.config.js` cũng như `src/styles/index.css`.
- Mọi lời gọi HTTP phải đi qua `src/services/*.ts` và `apiClient.ts`, không gọi `fetch` trực tiếp trong page/component.
- Không sửa đổi cấu trúc thư mục và cơ chế Sandbox đang hoạt động ổn định.
