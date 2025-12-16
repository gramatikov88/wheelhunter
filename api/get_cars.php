<?php
require_once 'db.php';

$user_id = $_GET['user_id'] ?? null;

if (!$user_id) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID required']);
    exit();
}

$stmt = $pdo->prepare("SELECT * FROM cars WHERE user_id = ? ORDER BY created_at DESC");
$stmt->execute([$user_id]);
$cars = $stmt->fetchAll();

echo json_encode($cars);
?>