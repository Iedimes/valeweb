CREATE DATABASE IF NOT EXISTS valeweb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE valeweb;

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(12,0) NOT NULL,
    image TEXT,
    description TEXT,
    status ENUM('disponible', 'agotado', 'vendido') DEFAULT 'disponible',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS config (
    id INT PRIMARY KEY DEFAULT 1,
    shop_name VARCHAR(100) DEFAULT 'Valentina',
    phone VARCHAR(20),
    admin_password VARCHAR(100) DEFAULT 'admin123',
    bank_name VARCHAR(100),
    bank_alias VARCHAR(50),
    bank_type VARCHAR(50),
    bank_account VARCHAR(50),
    bank_holder VARCHAR(100)
);

INSERT INTO config (id, shop_name, phone, admin_password) VALUES (1, 'Valentina', '', 'admin123') ON DUPLICATE KEY UPDATE shop_name=VALUES(shop_name);

ALTER TABLE config ADD COLUMN IF NOT EXISTS bank_name VARCHAR(100) AFTER admin_password;
ALTER TABLE config ADD COLUMN IF NOT EXISTS bank_alias VARCHAR(50) AFTER bank_name;
ALTER TABLE config ADD COLUMN IF NOT EXISTS bank_type VARCHAR(50) AFTER bank_alias;
ALTER TABLE config ADD COLUMN IF NOT EXISTS bank_account VARCHAR(50) AFTER bank_type;
ALTER TABLE config ADD COLUMN IF NOT EXISTS bank_holder VARCHAR(100) AFTER bank_account;