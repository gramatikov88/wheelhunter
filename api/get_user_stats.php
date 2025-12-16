<?php
require_once 'db.php';

$user_id = isset($_GET['user_id']) ? (int) $_GET['user_id'] : 0;

if (!$user_id) {
    echo json_encode(['error' => 'Missing ID']);
    exit();
}

try {
    // Followers count
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM follows WHERE followed_id = ?");
    $stmt->execute([$user_id]);
    $followers = $stmt->fetchColumn();

    // Following count
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM follows WHERE follower_id = ?");
    $stmt->execute([$user_id]);
    $following = $stmt->fetchColumn();

    // Notification count (unread)
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = FALSE");
    $stmt->execute([$user_id]);
    $unread_notifications = $stmt->fetchColumn();

    // Log for debugging
    error_log("User Stats for ID $user_id: Followers: $followers, Following: $following");

    echo json_encode([
        'followers' => (int) $followers,
        'following' => (int) $following,
        'unread_notifications' => (int) $unread_notifications
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'DB error']);
}
?>