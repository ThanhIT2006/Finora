-- =============================================================================
-- Finora - 02_create_tables.sql
-- Hệ quản trị CSDL: MySQL 8.0+ (InnoDB, utf8mb4_unicode_ci)
-- Trạng thái:
--   - Bảng `users`: ĐÃ CHỐT VÀ TRIỂN KHAI ở Backend Phase 1
--     (`backend/src/main/resources/db/migration/V1__create_users_table.sql`).
--   - Các bảng còn lại: THIẾT KẾ DỰ KIẾN cho các Phase tiếp theo.
-- =============================================================================

USE `finora_db`;

-- -----------------------------------------------------------------------------
-- 1. Bảng users: Tài khoản người dùng & thông tin xác thực [ĐÃ TRIỂN KHAI PHASE 1]
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
    `id`         BIGINT       NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính tự tăng',
    `full_name`  VARCHAR(100) NOT NULL COMMENT 'Họ và tên hiển thị',
    `email`      VARCHAR(255) NOT NULL COMMENT 'Email đăng nhập (duy nhất)',
    `password`   VARCHAR(255) NOT NULL COMMENT 'Mật khẩu đã băm BCrypt',
    `role`       VARCHAR(30)  NOT NULL DEFAULT 'USER' COMMENT 'USER | ADMIN',
    `status`     VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE | LOCKED | INACTIVE',
    `created_at` DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `pk_users` PRIMARY KEY (`id`),
    CONSTRAINT `uq_users_email` UNIQUE (`email`),
    CONSTRAINT `chk_users_role` CHECK (`role` IN ('USER', 'ADMIN')),
    CONSTRAINT `chk_users_status` CHECK (`status` IN ('ACTIVE', 'LOCKED', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Tài khoản người dùng Finora (Phase 1 Login)';

-- -----------------------------------------------------------------------------
-- 2. Bảng user_preferences: Tùy chọn cá nhân hóa (1-1 với users) [DỰ KIẾN]
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user_preferences` (
    `user_id`                      BIGINT           NOT NULL COMMENT 'Khóa chính kiêm FK tới users(id)',
    `currency`                     VARCHAR(10)      NOT NULL DEFAULT 'VND' COMMENT 'Đơn vị tiền tệ',
    `date_format`                  VARCHAR(20)      NOT NULL DEFAULT 'DD/MM/YYYY' COMMENT 'Định dạng ngày hiển thị',
    `budget_alert_threshold`       TINYINT UNSIGNED NOT NULL DEFAULT 80 COMMENT 'Ngưỡng cảnh báo ngân sách (%)',
    `auto_ai_category_suggestion`  TINYINT(1)       NOT NULL DEFAULT 1 COMMENT 'Bật/tắt gợi ý danh mục AI',
    `created_at`                   DATETIME(6)      NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`                   DATETIME(6)      NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `pk_user_preferences` PRIMARY KEY (`user_id`),
    CONSTRAINT `fk_user_preferences_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `chk_user_preferences_threshold` CHECK (`budget_alert_threshold` BETWEEN 50 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Tùy chọn cá nhân của người dùng (1-1 với users)';

-- -----------------------------------------------------------------------------
-- 3. Bảng accounts: Ví / Phương thức thanh toán (Đề xuất chuẩn hóa) [DỰ KIẾN]
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `accounts` (
    `id`              CHAR(36)     NOT NULL COMMENT 'UUID ví/tài khoản',
    `user_id`         BIGINT       NOT NULL COMMENT 'Chủ sở hữu ví',
    `name`            VARCHAR(100) NOT NULL COMMENT 'Tên ví/phương thức (Ví MoMo, Tiền mặt...)',
    `account_type`    VARCHAR(30)  NOT NULL COMMENT 'CASH | BANK | E_WALLET | CARD',
    `initial_balance` BIGINT       NOT NULL DEFAULT 0 COMMENT 'Số dư ban đầu (VND)',
    `is_default`      TINYINT(1)   NOT NULL DEFAULT 0 COMMENT 'Đánh dấu ví mặc định',
    `created_at`      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    `deleted_at`      DATETIME(6)  NULL     COMMENT 'Thời điểm xóa mềm',
    `is_active`       TINYINT(1)   GENERATED ALWAYS AS (IF(`deleted_at` IS NULL, 1, NULL)) STORED,
    CONSTRAINT `pk_accounts` PRIMARY KEY (`id`),
    CONSTRAINT `fk_accounts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `chk_accounts_type` CHECK (`account_type` IN ('CASH', 'BANK', 'E_WALLET', 'CARD')),
    CONSTRAINT `uq_accounts_user_name_active` UNIQUE (`user_id`, `name`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Danh sách ví/tài khoản thanh toán (đề xuất chuẩn hóa từ paymentMethod)';

-- -----------------------------------------------------------------------------
-- 4. Bảng categories: Danh mục thu nhập & chi tiêu [DỰ KIẾN]
--    Cho phép user_id IS NULL với danh mục mẫu hệ thống (is_default = 1)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categories` (
    `id`          CHAR(36)    NOT NULL COMMENT 'UUID danh mục',
    `user_id`     BIGINT      NULL     COMMENT 'NULL nếu là mẫu mặc định hệ thống, ngược lại FK tới users(id)',
    `name`        VARCHAR(80) NOT NULL COMMENT 'Tên danh mục',
    `type`        VARCHAR(10) NOT NULL COMMENT 'thu | chi',
    `icon`        VARCHAR(64) NOT NULL COMMENT 'Tên icon Material Symbols',
    `is_default`  TINYINT(1)  NOT NULL DEFAULT 0 COMMENT '1 nếu là danh mục mặc định',
    `created_at`  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    `deleted_at`  DATETIME(6) NULL     COMMENT 'Thời điểm xóa mềm (Thùng rác)',
    `owner_scope` VARCHAR(36) GENERATED ALWAYS AS (COALESCE(CAST(`user_id` AS CHAR(36)), 'SYSTEM')) STORED,
    `is_active`   TINYINT(1)  GENERATED ALWAYS AS (IF(`deleted_at` IS NULL, 1, NULL)) STORED,
    CONSTRAINT `pk_categories` PRIMARY KEY (`id`),
    CONSTRAINT `fk_categories_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `chk_categories_type` CHECK (`type` IN ('thu', 'chi')),
    CONSTRAINT `chk_categories_owner_default` CHECK (`is_default` = 1 OR `user_id` IS NOT NULL),
    CONSTRAINT `uq_categories_owner_type_name_active` UNIQUE (`owner_scope`, `type`, `name`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Danh mục thu nhập và chi tiêu';

-- -----------------------------------------------------------------------------
-- 5. Bảng transaction_attachments: Ảnh hóa đơn & kết quả OCR [DỰ KIẾN]
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `transaction_attachments` (
    `id`                     CHAR(36)     NOT NULL COMMENT 'UUID hóa đơn đính kèm (receiptId)',
    `user_id`                BIGINT       NOT NULL COMMENT 'Người tải ảnh lên',
    `file_url`               TEXT         NOT NULL COMMENT 'Đường dẫn/Object key lưu trữ ảnh',
    `original_filename`      VARCHAR(255) NULL     COMMENT 'Tên tệp gốc',
    `mime_type`              VARCHAR(50)  NOT NULL COMMENT 'image/jpeg | image/png | image/webp',
    `file_size_bytes`        INT UNSIGNED NOT NULL COMMENT 'Kích thước tệp (<= 10MB)',
    `merchant`               VARCHAR(150) NULL     COMMENT 'Tên cửa hàng trích xuất bởi OCR',
    `receipt_date`           DATE         NULL     COMMENT 'Ngày trên hóa đơn',
    `extracted_total_amount` BIGINT       NULL     COMMENT 'Tổng tiền OCR trích xuất (VND)',
    `extracted_items_json`   JSON         NULL     COMMENT 'Danh sách mặt hàng ReceiptLineItem[]',
    `extraction_status`      VARCHAR(20)  NOT NULL COMMENT 'success | failed',
    `error_message`          TEXT         NULL     COMMENT 'Thông báo lỗi nếu OCR thất bại',
    `created_at`             DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`             DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    `deleted_at`             DATETIME(6)  NULL     COMMENT 'Thời điểm xóa mềm',
    CONSTRAINT `pk_transaction_attachments` PRIMARY KEY (`id`),
    CONSTRAINT `fk_attachments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `chk_attachments_mime` CHECK (`mime_type` IN ('image/jpeg', 'image/png', 'image/webp')),
    CONSTRAINT `chk_attachments_size` CHECK (`file_size_bytes` > 0 AND `file_size_bytes` <= 10485760),
    CONSTRAINT `chk_attachments_status` CHECK (`extraction_status` IN ('success', 'failed'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Ảnh hóa đơn OCR và dữ liệu trích xuất';

-- -----------------------------------------------------------------------------
-- 6. Bảng transactions: Giao dịch thu nhập & chi tiêu [DỰ KIẾN]
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `transactions` (
    `id`               CHAR(36)     NOT NULL COMMENT 'UUID giao dịch',
    `user_id`          BIGINT       NOT NULL COMMENT 'Chủ sở hữu giao dịch',
    `category_id`      CHAR(36)     NOT NULL COMMENT 'Danh mục phân loại',
    `account_id`       CHAR(36)     NULL     COMMENT 'Ví/tài khoản (đề xuất mở rộng)',
    `receipt_id`       CHAR(36)     NULL     COMMENT 'Hóa đơn OCR đính kèm (0..1)',
    `type`             VARCHAR(10)  NOT NULL COMMENT 'thu | chi',
    `amount`           BIGINT       NOT NULL COMMENT 'Số tiền nguyên dương (VND)',
    `transaction_date` DATE         NOT NULL COMMENT 'Ngày phát sinh (YYYY-MM-DD)',
    `description`      VARCHAR(500) NOT NULL COMMENT 'Mô tả giao dịch',
    `payment_method`   VARCHAR(50)  NOT NULL COMMENT 'Tên phương thức thanh toán hiển thị trên FE',
    `created_at`       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    `deleted_at`       DATETIME(6)  NULL     COMMENT 'Thời điểm xóa mềm (Thùng rác)',
    CONSTRAINT `pk_transactions` PRIMARY KEY (`id`),
    CONSTRAINT `fk_transactions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `fk_transactions_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
    CONSTRAINT `fk_transactions_account` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_transactions_receipt` FOREIGN KEY (`receipt_id`) REFERENCES `transaction_attachments` (`id`) ON DELETE SET NULL,
    CONSTRAINT `uq_transactions_receipt_id` UNIQUE (`receipt_id`),
    CONSTRAINT `chk_transactions_type` CHECK (`type` IN ('thu', 'chi')),
    CONSTRAINT `chk_transactions_amount` CHECK (`amount` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Giao dịch thu chi cá nhân';

-- -----------------------------------------------------------------------------
-- 7. Bảng budgets: Ngân sách chi tiêu theo danh mục và tháng/năm [DỰ KIẾN]
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `budgets` (
    `id`           CHAR(36)          NOT NULL COMMENT 'UUID ngân sách',
    `user_id`      BIGINT            NOT NULL COMMENT 'Chủ sở hữu ngân sách',
    `category_id`  CHAR(36)          NOT NULL COMMENT 'Danh mục chi tiêu áp dụng',
    `month`        TINYINT UNSIGNED  NOT NULL COMMENT 'Tháng áp dụng (1..12)',
    `year`         SMALLINT UNSIGNED NOT NULL COMMENT 'Năm áp dụng (>= 2000)',
    `limit_amount` BIGINT            NOT NULL COMMENT 'Hạn mức chi tiêu (VND)',
    `created_at`   DATETIME(6)       NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`   DATETIME(6)       NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    `deleted_at`   DATETIME(6)       NULL     COMMENT 'Thời điểm xóa mềm (Thùng rác)',
    `is_active`    TINYINT(1)        GENERATED ALWAYS AS (IF(`deleted_at` IS NULL, 1, NULL)) STORED,
    CONSTRAINT `pk_budgets` PRIMARY KEY (`id`),
    CONSTRAINT `fk_budgets_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `fk_budgets_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
    CONSTRAINT `chk_budgets_month` CHECK (`month` BETWEEN 1 AND 12),
    CONSTRAINT `chk_budgets_year` CHECK (`year` >= 2000),
    CONSTRAINT `chk_budgets_limit` CHECK (`limit_amount` > 0),
    CONSTRAINT `uq_budgets_user_cat_period_active` UNIQUE (`user_id`, `category_id`, `month`, `year`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Hạn mức ngân sách theo danh mục và tháng';

-- -----------------------------------------------------------------------------
-- 8. Bảng financial_goals: Mục tiêu tiết kiệm (ĐỀ XUẤT MỞ RỘNG - CHƯA CÓ UI FE)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `financial_goals` (
    `id`             CHAR(36)     NOT NULL COMMENT 'UUID mục tiêu tài chính',
    `user_id`        BIGINT       NOT NULL COMMENT 'Chủ sở hữu mục tiêu',
    `account_id`     CHAR(36)     NULL     COMMENT 'Ví tích lũy liên kết (tùy chọn)',
    `name`           VARCHAR(120) NOT NULL COMMENT 'Tên mục tiêu tiết kiệm',
    `target_amount`  BIGINT       NOT NULL COMMENT 'Số tiền mục tiêu (VND)',
    `current_amount` BIGINT       NOT NULL DEFAULT 0 COMMENT 'Số tiền đã tích lũy (VND)',
    `target_date`    DATE         NULL     COMMENT 'Hạn hoàn thành dự kiến',
    `status`         VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE | COMPLETED | CANCELLED',
    `created_at`     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    `deleted_at`     DATETIME(6)  NULL     COMMENT 'Thời điểm xóa mềm',
    `is_active`      TINYINT(1)   GENERATED ALWAYS AS (IF(`deleted_at` IS NULL, 1, NULL)) STORED,
    CONSTRAINT `pk_financial_goals` PRIMARY KEY (`id`),
    CONSTRAINT `fk_financial_goals_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
    CONSTRAINT `fk_financial_goals_account` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`) ON DELETE SET NULL,
    CONSTRAINT `chk_financial_goals_target` CHECK (`target_amount` > 0),
    CONSTRAINT `chk_financial_goals_current` CHECK (`current_amount` >= 0),
    CONSTRAINT `chk_financial_goals_status` CHECK (`status` IN ('ACTIVE', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT `uq_financial_goals_user_name_active` UNIQUE (`user_id`, `name`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Mục tiêu tài chính cá nhân (đề xuất mở rộng tương lai, chưa có UI Frontend)';
