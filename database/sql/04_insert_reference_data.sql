-- =============================================================================
-- Finora - 04_insert_reference_data.sql
-- Hệ quản trị CSDL: MySQL 8.0+
-- Mục đích: Nạp bộ danh mục mặc định cấp hệ thống (user_id = NULL, is_default = 1)
--           làm dữ liệu tham chiếu để Backend sao chép khi người dùng đăng ký mới.
-- Nguồn đối chiếu: frontend/src/services/sandboxStore.ts
-- =============================================================================

USE `finora_db`;

INSERT IGNORE INTO `categories` (`id`, `user_id`, `name`, `type`, `icon`, `is_default`, `deleted_at`) VALUES
    -- 8 Danh mục chi tiêu mặc định
    ('00000000-0000-4000-8000-000000000101', NULL, 'Ăn uống',        'chi', 'restaurant',        1, NULL),
    ('00000000-0000-4000-8000-000000000102', NULL, 'Di chuyển',      'chi', 'directions_car',    1, NULL),
    ('00000000-0000-4000-8000-000000000103', NULL, 'Mua sắm',        'chi', 'shopping_bag',      1, NULL),
    ('00000000-0000-4000-8000-000000000104', NULL, 'Giải trí',       'chi', 'movie',             1, NULL),
    ('00000000-0000-4000-8000-000000000105', NULL, 'Hóa đơn',        'chi', 'bolt',              1, NULL),
    ('00000000-0000-4000-8000-000000000106', NULL, 'Sức khỏe',       'chi', 'health_and_safety', 1, NULL),
    ('00000000-0000-4000-8000-000000000107', NULL, 'Giáo dục',       'chi', 'school',            1, NULL),
    ('00000000-0000-4000-8000-000000000108', NULL, 'Khác',           'chi', 'more_horiz',        1, NULL),

    -- 5 Danh mục thu nhập mặc định
    ('00000000-0000-4000-8000-000000000201', NULL, 'Lương',          'thu', 'payments',          1, NULL),
    ('00000000-0000-4000-8000-000000000202', NULL, 'Thưởng',         'thu', 'card_giftcard',     1, NULL),
    ('00000000-0000-4000-8000-000000000203', NULL, 'Kinh doanh',     'thu', 'storefront',        1, NULL),
    ('00000000-0000-4000-8000-000000000204', NULL, 'Đầu tư',         'thu', 'trending_up',       1, NULL),
    ('00000000-0000-4000-8000-000000000205', NULL, 'Thu nhập khác',  'thu', 'attach_money',      1, NULL);
