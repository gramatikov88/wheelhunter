<?php
require_once 'db.php';

$post_id = isset($_GET['post_id']) ? (int) $_GET['post_id'] : 0;

if (!$post_id) {
    echo json_encode([]);
    exit();
}

try {
    $stmt = $pdo->prepare("
        SELECT c.*, u.username, u.avatar_url 
        FROM comments c 
        JOIN users u ON c.user_id = u.id 
        WHERE c.post_id = ? 
        ORDER BY c.created_at ASC
    ");
    $stmt->execute([$post_id]);
    $comments = $stmt->fetchAll();

    echo json_encode($comments);
} catch (PDOException $e) {
    echo json_encode([]);
}
?>