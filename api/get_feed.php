<?php
require_once 'db.php';

$user_id = isset($_GET['user_id']) ? (int) $_GET['user_id'] : 0;

try {
    // Fetch posts with user info, like counts, and checks if current user liked them
    $sql = "
        SELECT 
            p.*, 
            u.username, 
            u.avatar_url,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
            (SELECT COUNT(*) > 0 FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked,
            c.model_name,
            c.type as car_type
        FROM posts p
        JOIN users u ON p.user_id = u.id
        LEFT JOIN cars c ON p.car_id = c.id
        WHERE p.user_id = ? 
           OR p.user_id IN (SELECT followed_id FROM follows WHERE follower_id = ?)
        ORDER BY p.created_at DESC
        LIMIT 50
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$user_id, $user_id, $user_id]);
    $posts = $stmt->fetchAll();

    echo json_encode($posts);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>