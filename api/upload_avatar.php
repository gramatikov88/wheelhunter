<?php
require_once 'db.php';

$user_id = isset($_POST['user_id']) ? (int) $_POST['user_id'] : 0;

if (!$user_id) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID required']);
    exit();
}

$avatar_url = null;

if (isset($_FILES['avatar']) && $_FILES['avatar']['error'] === UPLOAD_ERR_OK) {
    $uploadDir = __DIR__ . '/../public/uploads/avatars/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $fileExt = pathinfo($_FILES['avatar']['name'], PATHINFO_EXTENSION);
    $fileName = 'u' . $user_id . '_' . uniqid() . '.' . $fileExt;
    $uploadFile = $uploadDir . $fileName;

    if (move_uploaded_file($_FILES['avatar']['tmp_name'], $uploadFile)) {
        $avatar_url = '/uploads/avatars/' . $fileName;

        // Update DB
        $stmt = $pdo->prepare("UPDATE users SET avatar_url = ? WHERE id = ?");
        $stmt->execute([$avatar_url, $user_id]);

        echo json_encode(['message' => 'Avatar updated', 'avatar_url' => $avatar_url]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to upload']);
    }
} else {
    http_response_code(400);
    echo json_encode(['error' => 'No file uploaded']);
}
?>