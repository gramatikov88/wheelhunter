<?php
require_once 'db.php';

$data = json_decode(file_get_contents('php://input'), true);
$follower_id = isset($data['follower_id']) ? (int) $data['follower_id'] : 0;
$followed_id = isset($data['followed_id']) ? (int) $data['followed_id'] : 0;

if (!$follower_id || !$followed_id || $follower_id === $followed_id) {
    echo json_encode(['error' => 'Invalid data']);
    exit();
}

try {
    // Check if already following
    $stmt = $pdo->prepare("SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?");
    $stmt->execute([$follower_id, $followed_id]);
    $existing = $stmt->fetchColumn();

    if ($existing) {
        // Unfollow
        $stmt = $pdo->prepare("DELETE FROM follows WHERE follower_id = ? AND followed_id = ?");
        $stmt->execute([$follower_id, $followed_id]);
        $action = 'unfollowed';
    } else {
        // Follow
        $stmt = $pdo->prepare("INSERT INTO follows (follower_id, followed_id) VALUES (?, ?)");
        $stmt->execute([$follower_id, $followed_id]);
        $action = 'followed';

        // Notify the followed user
        $stmt = $pdo->prepare("INSERT INTO notifications (user_id, type, actor_id) VALUES (?, 'follow', ?)");
        $stmt->execute([$followed_id, $follower_id]);
    }

    echo json_encode(['success' => true, 'action' => $action]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>