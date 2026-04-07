<?php
header('Content-Type: application/json');

$host = 'localhost';
$db   = 'valeweb';
$user = 'root';
$pass = '';

try {
    $pdo = new PDO("mysql:host=$host;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `$db`");
    
    $pdo->exec("CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL,
        price DECIMAL(12,0) NOT NULL,
        image TEXT,
        description TEXT,
        status ENUM('disponible', 'agotado', 'vendido') DEFAULT 'disponible',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    
    $pdo->exec("CREATE TABLE IF NOT EXISTS config (
        id INT PRIMARY KEY DEFAULT 1,
        shop_name VARCHAR(100) DEFAULT 'Valentina',
        phone VARCHAR(20),
        admin_password VARCHAR(100) DEFAULT 'admin123'
    )");
    
    $stmt = $pdo->query("SELECT COUNT(*) as cnt FROM config");
    if ($stmt->fetch()['cnt'] == 0) {
        $pdo->exec("INSERT INTO config (id, shop_name, phone, admin_password) VALUES (1, 'Valentina', '', 'admin123')");
    }
    
    echo json_encode(['status' => 'ok', 'message' => 'Base de datos creada correctamente']);
    
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}