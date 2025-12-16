<?php
require_once 'db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

$user_id = $_POST['user_id'] ?? null;
$model_name = $_POST['model_name'] ?? '';
$series = $_POST['series'] ?? '';
$year = $_POST['year'] ?? '';
$type = $_POST['type'] ?? 'Mainline';
$notes = $_POST['notes'] ?? '';

if (!$user_id || !$model_name) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit();
}

$photo_url = null;

if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
    $uploadDir = __DIR__ . '/../public/uploads/cars/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $fileExt = pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION);
    $fileName = uniqid() . '.' . $fileExt;
    $uploadFile = $uploadDir . $fileName;

    if (move_uploaded_file($_FILES['photo']['tmp_name'], $uploadFile)) {
        // relative path for frontend
        $photo_url = '/uploads/cars/' . $fileName;
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to upload image']);
        exit();
    }
}

try {
    $stmt = $pdo->prepare("INSERT INTO cars (user_id, model_name, series, year, type, notes, photo_url) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([$user_id, $model_name, $series, $year, $type, $notes, $photo_url]);
    $car_id = $pdo->lastInsertId();

    // Auto-create a post for the feed
    $post_content = "Added a new " . $type . " to the collection: " . $model_name;
    $post_stmt = $pdo->prepare("INSERT INTO posts (user_id, content, image_url, car_id) VALUES (?, ?, ?, ?)");
    $post_stmt->execute([$user_id, $post_content, $photo_url, $car_id]);

    echo json_encode(['message' => 'Car added successfully', 'id' => $car_id]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>