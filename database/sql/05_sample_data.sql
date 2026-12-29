-- =============================================================================
-- Finora - 05_sample_data.sql
-- Hệ quản trị CSDL: MySQL 8.0+
-- Mục đích: Dữ liệu mẫu tổng hợp phục vụ kiểm thử cấu trúc bảng và quan hệ.
-- Bảo mật: KHÔNG chứa mật khẩu thật, API key hay thông tin cá nhân thật.
--           Trong Backend dev profile, tài khoản demo được seed tự động bởi
--           DemoUserInitializer (không dùng file này).
-- =============================================================================

USE `finora_db`;

-- 1. Người dùng mẫu tổng hợp (id = 1, placeholder hash không dùng cho production)
INSERT IGNORE INTO `users` (`id`, `full_name`, `email`, `password`, `role`, `status`) VALUES
    (
        1,
        'Người Dùng Demo Finora',
        'sample.user@finora.example',
        '$2a$10$DEMOPLACEHOLDERHASHNOTFORPRODUCTIONUSE000000000000000',
        'USER',
        'ACTIVE'
    );

-- 2. Tùy chọn cá nhân hóa (1-1 với users)
INSERT IGNORE INTO `user_preferences` (
    `user_id`, `currency`, `date_format`, `budget_alert_threshold`, `auto_ai_category_suggestion`
) VALUES (
    1, 'VND', 'DD/MM/YYYY', 80, 1
);

-- 3. Các ví / phương thức thanh toán mẫu tương ứng Frontend
INSERT IGNORE INTO `accounts` (`id`, `user_id`, `name`, `account_type`, `initial_balance`, `is_default`, `deleted_at`) VALUES
    ('22222222-2222-4222-8222-222222222201', 1, 'Ví MoMo',      'E_WALLET', 2000000, 1, NULL),
    ('22222222-2222-4222-8222-222222222202', 1, 'Chuyển khoản', 'BANK',     15000000, 0, NULL),
    ('22222222-2222-4222-8222-222222222203', 1, 'Tiền mặt',     'CASH',     1500000, 0, NULL),
    ('22222222-2222-4222-8222-222222222204', 1, 'Thẻ ghi nợ',   'CARD',     5000000, 0, NULL),
    ('22222222-2222-4222-8222-222222222205', 1, 'Ví ZaloPay',   'E_WALLET', 1000000, 0, NULL);

-- 4. Danh mục thuộc quyền sở hữu của người dùng mẫu (bao gồm 1 danh mục đã xóa mềm)
INSERT IGNORE INTO `categories` (`id`, `user_id`, `name`, `type`, `icon`, `is_default`, `deleted_at`) VALUES
    ('33333333-3333-4333-8333-333333333101', 1, 'Ăn uống',          'chi', 'restaurant',     1, NULL),
    ('33333333-3333-4333-8333-333333333102', 1, 'Di chuyển',        'chi', 'directions_car', 1, NULL),
    ('33333333-3333-4333-8333-333333333103', 1, 'Hóa đơn',          'chi', 'bolt',           1, NULL),
    ('33333333-3333-4333-8333-333333333201', 1, 'Lương',            'thu', 'payments',       1, NULL),
    ('33333333-3333-4333-8333-333333333901', 1, 'Du lịch cuối tuần', 'chi', 'flight',         0, '2026-12-11 14:20:00.000000');

-- 5. Ảnh hóa đơn OCR mẫu
INSERT IGNORE INTO `transaction_attachments` (
    `id`, `user_id`, `file_url`, `original_filename`, `mime_type`, `file_size_bytes`,
    `merchant`, `receipt_date`, `extracted_total_amount`, `extracted_items_json`,
    `extraction_status`, `error_message`, `deleted_at`
) VALUES (
    '44444444-4444-4444-8444-444444444401',
    1,
    'uploads/receipts/sample-receipt-01.jpg',
    'receipt_sample.jpg',
    'image/jpeg',
    682780,
    'Siêu thị Mẫu',
    '2026-12-14',
    115000,
    JSON_ARRAY(
        JSON_OBJECT('id', 'item-1', 'name', 'Cơm trưa văn phòng', 'quantity', 1, 'amount', 65000),
        JSON_OBJECT('id', 'item-2', 'name', 'Cà phê sữa đá', 'quantity', 1, 'amount', 50000)
    ),
    'success',
    NULL,
    NULL
);

-- 6. Giao dịch thu/chi mẫu (bao gồm 1 giao dịch gắn hóa đơn OCR và 1 giao dịch đã xóa mềm)
INSERT IGNORE INTO `transactions` (
    `id`, `user_id`, `category_id`, `account_id`, `receipt_id`,
    `type`, `amount`, `transaction_date`, `description`, `payment_method`, `deleted_at`
) VALUES
    (
        '55555555-5555-4555-8555-555555555101',
        1,
        '33333333-3333-4333-8333-333333333101',
        '22222222-2222-4222-8222-222222222201',
        '44444444-4444-4444-8444-444444444401',
        'chi', 115000, '2026-12-14', 'Cơm trưa văn phòng & cà phê', 'Ví MoMo', NULL
    ),
    (
        '55555555-5555-4555-8555-555555555102',
        1,
        '33333333-3333-4333-8333-333333333201',
        '22222222-2222-4222-8222-222222222202',
        NULL,
        'thu', 20000000, '2026-12-10', 'Lương tháng 12/2026 (dữ liệu mẫu)', 'Chuyển khoản', NULL
    ),
    (
        '55555555-5555-4555-8555-555555555901',
        1,
        '33333333-3333-4333-8333-333333333102',
        '22222222-2222-4222-8222-222222222201',
        NULL,
        'chi', 85000, '2026-12-13', 'Giao dịch mẫu trong Thùng rác', 'Ví MoMo', '2026-12-13 17:15:00.000000'
    );

-- 7. Ngân sách tháng mẫu
INSERT IGNORE INTO `budgets` (`id`, `user_id`, `category_id`, `month`, `year`, `limit_amount`, `deleted_at`) VALUES
    ('66666666-6666-4666-8666-666666666101', 1, '33333333-3333-4333-8333-333333333101', 12, 2026, 6000000, NULL),
    ('66666666-6666-4666-8666-666666666102', 1, '33333333-3333-4333-8333-333333333103', 12, 2026, 3500000, NULL);

-- 8. Mục tiêu tài chính mẫu (bảng đề xuất mở rộng)
INSERT IGNORE INTO `financial_goals` (
    `id`, `user_id`, `account_id`, `name`, `target_amount`, `current_amount`, `target_date`, `status`, `deleted_at`
) VALUES (
    '77777777-7777-4777-8777-777777777101',
    1,
    '22222222-2222-4222-8222-222222222202',
    'Quỹ dự phòng 6 tháng (mẫu)',
    60000000,
    15000000,
    '2027-06-30',
    'ACTIVE',
    NULL
);
