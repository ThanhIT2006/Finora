-- =============================================================================
-- Finora - 01_create_database.sql
-- Hệ quản trị CSDL: MySQL 8.0+
-- Mục đích: Khởi tạo database `finora_db` với charset utf8mb4 chuẩn tiếng Việt.
-- Lưu ý: Chưa thực thi trên môi trường production; chỉ chạy khi khởi tạo DB mới.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `finora_db`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `finora_db`;
