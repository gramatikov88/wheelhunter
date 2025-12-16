<?php
require_once 'db.php';

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->user_id) || !isset($data->post_id)) {
    echo json_encode(['error' => 'Invalid parameters']);
    exit();
}

$user_id = (int) $data->user_id;
$post_id = (int) $data->post_id;

try {
    // Check if already liked
    $stmt = $pdo->prepare("SELECT * FROM likes WHERE user_id = ? AND post_id = ?");
    $stmt->execute([$user_id, $post_id]);

    if ($stmt->rowCount() > 0) {
        // Unlike
        $pdo->prepare("DELETE FROM likes WHERE user_id = ? AND post_id = ?")->execute([$user_id, $post_id]);
        $action = 'unliked';
    } else {
        // Like
        $pdo->prepare("INSERT INTO likes (user_id, post_id) VALUES (?, ?)")->execute([$user_id, $post_id]);
        $action = 'liked';

        // Notify post owner
        $stmtOwner = $pdo->prepare("SELECT user_id FROM posts WHERE id = ?");
        $stmtOwner->execute([$post_id]);
        $postOwnerId = $stmtOwner->fetchColumn();

        if ($postOwnerId && $postOwnerId != $user_id) {
            $notifStmt = $pdo->prepare("INSERT INTO notifications (user_id, actor_id, type, reference_id) VALUES (?, ?, 'like', ?)");
            $notifStmt->execute([$postOwnerId, $user_id, $post_id]);
        }
    }

    echo json_encode(['status' => 'success', 'action' => $action]);


} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>