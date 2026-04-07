<?php
header('Content-Type: application/json');

$host = 'localhost';
$db   = 'valeweb';
$user = 'root';
$pass = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Verificar y agregar columnas faltantes en config
    $columns = ['bank_name', 'bank_alias', 'bank_type', 'bank_account', 'bank_holder'];
    foreach ($columns as $col) {
        try {
            $pdo->exec("ALTER TABLE config ADD COLUMN $col VARCHAR(255) DEFAULT ''");
        } catch (Exception $e) {
            // La columna ya existe, continuar
        }
    }
    
    // Crear tabla de pedidos si no existe
    $pdo->exec("CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_name VARCHAR(100),
        client_phone VARCHAR(20),
        address VARCHAR(255),
        location VARCHAR(255),
        items TEXT,
        total DECIMAL(12,0),
        status ENUM('nuevo', 'confirmado', 'enviado', 'entregado', 'cancelado') DEFAULT 'nuevo',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    
} catch (PDOException $e) {
    die(json_encode(['error' => 'Error de conexión: ' . $e->getMessage()]));
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ($action) {
    case 'upload_image':
        header('Content-Type: application/json');
        
        if (!isset($_FILES['image'])) {
            echo json_encode(['error' => 'No se recibió imagen']);
            break;
        }
        
        $file = $_FILES['image'];
        $allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        
        if (!in_array($file['type'], $allowed)) {
            echo json_encode(['error' => 'Tipo de archivo no permitido']);
            break;
        }
        
        $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = uniqid('prod_') . '.' . $ext;
        $uploadDir = __DIR__ . '/uploads/';
        
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        if (move_uploaded_file($file['tmp_name'], $uploadDir . $filename)) {
            echo json_encode([
                'success' => true,
                'filename' => $filename,
                'url' => 'uploads/' . $filename
            ]);
        } else {
            echo json_encode(['error' => 'Error al subir imagen']);
        }
        break;

    case 'get_products':
        $stmt = $pdo->query("SELECT * FROM products ORDER BY id DESC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'add_product':
        $data = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("INSERT INTO products (name, category, price, image, description, status) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$data['name'], $data['category'], $data['price'], $data['image'] ?? '', $data['description'] ?? '', $data['status'] ?? 'disponible']);
        echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Producto agregado']);
        break;

    case 'update_product':
        $data = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("UPDATE products SET name=?, category=?, price=?, image=?, description=?, status=? WHERE id=?");
        $stmt->execute([$data['name'], $data['category'], $data['price'], $data['image'] ?? '', $data['description'] ?? '', $data['status'], $data['id']]);
        echo json_encode(['message' => 'Producto actualizado']);
        break;

    case 'delete_product':
        $id = $_GET['id'];
        $stmt = $pdo->prepare("DELETE FROM products WHERE id=?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Producto eliminado']);
        break;

    case 'get_config':
        $stmt = $pdo->query("SELECT * FROM config LIMIT 1");
        $config = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$config) {
            $pdo->exec("INSERT INTO config (id, shop_name, phone, admin_password) VALUES (1, 'Valentina', '', 'admin123')");
            $config = ['shop_name' => 'Valentina', 'phone' => '', 'admin_password' => 'admin123'];
        }
        echo json_encode($config);
        break;

    case 'save_config':
        $data = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("UPDATE config SET shop_name=?, phone=?, admin_password=?, bank_name=?, bank_alias=?, bank_type=?, bank_account=?, bank_holder=? WHERE id=1");
        $stmt->execute([
            $data['shop_name'], 
            $data['phone'], 
            $data['admin_password'],
            $data['bank_name'] ?? '',
            $data['bank_alias'] ?? '',
            $data['bank_type'] ?? '',
            $data['bank_account'] ?? '',
            $data['bank_holder'] ?? ''
        ]);
        echo json_encode(['message' => 'Configuración guardada']);
        break;

    case 'save_order':
        $data = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("INSERT INTO orders (client_name, client_phone, address, location, items, total) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $data['client_name'] ?? 'Cliente',
            $data['client_phone'] ?? '',
            $data['address'] ?? '',
            $data['location'] ?? '',
            json_encode($data['items']),
            $data['total']
        ]);
        echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Pedido guardado']);
        break;

    case 'get_orders':
        try {
            $stmt = $pdo->query("SELECT * FROM orders ORDER BY id DESC");
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
            foreach ($orders as &$order) {
                $order['items'] = json_decode($order['items'], true);
            }
            echo json_encode($orders);
        } catch (Exception $e) {
            echo json_encode(['error' => $e->getMessage()]);
        }
        break;

    case 'update_order_status':
        $data = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("UPDATE orders SET status=? WHERE id=?");
        $stmt->execute([$data['status'], $data['id']]);
        echo json_encode(['message' => 'Estado actualizado']);
        break;

    default:
        echo json_encode(['status' => 'API funcionando']);
}