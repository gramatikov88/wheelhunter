<?php
require_once 'db.php';

$query = isset($_GET['q']) ? trim($_GET['q']) : '';

if (strlen($query) < 2) {
    echo json_encode([]);
    exit();
}

try {
    $stmt = $pdo->prepare("
        SELECT id, username, avatar_url, status_text 
        FROM users 
        WHERE username LIKE ? 
        LIMIT 20
    ");
    $stmt->execute(["%$query%"]);
    $users = $stmt->fetchAll();

    echo json_encode($users);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>