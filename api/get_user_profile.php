<?php
require_once 'db.php';

$target_user_id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$current_user_id = isset($_GET['current_user_id']) ? (int) $_GET['current_user_id'] : 0;

if (!$target_user_id) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID required']);
    exit();
}

try {
    // 1. Get User Info
    $stmt = $pdo->prepare("SELECT id, username, email, avatar_url, status_text, created_at FROM users WHERE id = ?");
    $stmt->execute([$target_user_id]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(404);
        echo json_encode(['error' => 'User not found']);
        exit();
    }

    // 2. Get Stats
    $stats = [];

    // Followers
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM follows WHERE followed_id = ?");
    $stmt->execute([$target_user_id]);
    $stats['followers'] = $stmt->fetchColumn();

    // Following
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM follows WHERE follower_id = ?");
    $stmt->execute([$target_user_id]);
    $stats['following'] = $stmt->fetchColumn();

    // Cars Count
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM cars WHERE user_id = ?");
    $stmt->execute([$target_user_id]);
    $stats['carCount'] = $stmt->fetchColumn();

    // 3. Get Recent Cars
    $stmt = $pdo->prepare("SELECT id, model_name, photo_url FROM cars WHERE user_id = ? ORDER BY created_at DESC LIMIT 4");
    $stmt->execute([$target_user_id]);
    $stats['recentCars'] = $stmt->fetchAll();

    // 4. Check if Following
    $is_following = false;
    if ($current_user_id && $current_user_id !== $target_user_id) {
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM follows WHERE follower_id = ? AND followed_id = ?");
        $stmt->execute([$current_user_id, $target_user_id]);
        $is_following = $stmt->fetchColumn() > 0;
    }

    echo json_encode([
        'user' => $user,
        'stats' => $stats,
        'is_following' => $is_following
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>