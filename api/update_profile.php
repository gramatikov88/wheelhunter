<?php
require_once 'db.php';

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->id)) {
    echo json_encode(['error' => 'Invalid data']);
    exit();
}

$id = (int) $data->id;
$status_text = htmlspecialchars($data->status_text);

// Update user status
$stmt = $pdo->prepare("UPDATE users SET status_text = ? WHERE id = ?");

if ($stmt->execute([$status_text, $id])) {
    echo json_encode(['message' => 'Profile updated successfully']);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to update profile']);
}
?>