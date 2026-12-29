-- =============================================================================
-- Finora - 03_create_indexes.sql
-- Hệ quản trị CSDL: MySQL 8.0+
-- Mục đích: Tạo các chỉ mục (Index) tối ưu hóa truy vấn lọc tháng, báo cáo,
--           tính toán ngân sách và danh sách Thùng rác.
-- =============================================================================

USE `finora_db`;

-- Accounts: lọc ví đang hoạt động của user
CREATE INDEX `idx_accounts_user_deleted`
    ON `accounts` (`user_id`, `deleted_at`);

-- Categories: lọc danh mục theo user, loại thu/chi và trạng thái xóa mềm
CREATE INDEX `idx_categories_user_type_deleted`
    ON `categories` (`user_id`, `type`, `deleted_at`);

-- Transaction Attachments: liệt kê lịch sử ảnh hóa đơn theo người dùng
CREATE INDEX `idx_attachments_user_created`
    ON `transaction_attachments` (`user_id`, `created_at` DESC);

-- Transactions: truy vấn danh sách có phân trang theo ngày phát sinh & lọc soft delete
CREATE INDEX `idx_transactions_user_deleted_date`
    ON `transactions` (`user_id`, `deleted_at`, `transaction_date` DESC, `created_at` DESC);

-- Transactions: tổng hợp chi tiêu theo danh mục, loại giao dịch và khoảng ngày (Báo cáo & Ngân sách)
CREATE INDEX `idx_transactions_user_cat_type_date`
    ON `transactions` (`user_id`, `category_id`, `type`, `deleted_at`, `transaction_date`);

-- Transactions: lọc giao dịch theo ví/tài khoản
CREATE INDEX `idx_transactions_account_deleted`
    ON `transactions` (`account_id`, `deleted_at`);

-- Budgets: truy vấn ngân sách theo kỳ tháng/năm của người dùng
CREATE INDEX `idx_budgets_user_period_deleted`
    ON `budgets` (`user_id`, `year`, `month`, `deleted_at`);

-- Financial Goals: truy vấn mục tiêu tài chính theo trạng thái và thời hạn
CREATE INDEX `idx_financial_goals_user_status_deleted`
    ON `financial_goals` (`user_id`, `status`, `deleted_at`);
