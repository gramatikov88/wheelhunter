<?php
require_once 'db.php';

$data = json_decode(file_get_contents('php://input'), true);
$user_id = isset($data['user_id']) ? (int) $data['user_id'] : 0;
$post_id = isset($data['post_id']) ? (int) $data['post_id'] : 0;
$content = isset($data['content']) ? trim($data['content']) : '';

if (!$user_id || !$post_id || !$content) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing data']);
    exit();
}

try {
    $stmt = $pdo->prepare("INSERT INTO comments (user_id, post_id, content) VALUES (?, ?, ?)");
    $stmt->execute([$user_id, $post_id, $content]);

    // Get the post owner to notify them
    $stmt = $pdo->prepare("SELECT user_id FROM posts WHERE id = ?");
    $stmt->execute([$post_id]);
    $post_owner = $stmt->fetchColumn();

    if ($post_owner && $post_owner != $user_id) {
        $stmt = $pdo->prepare("INSERT INTO notifications (user_id, actor_id, type, reference_id) VALUES (?, ?, 'comment', ?)");
        $stmt->execute([$post_owner, $user_id, $post_id]);
    }

    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>