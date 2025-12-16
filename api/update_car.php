<?php
require_once 'db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

// Check for file upload first as multipart/form-data
$car_id = $_POST['car_id'] ?? null;
$user_id = $_POST['user_id'] ?? null;
$model_name = $_POST['model_name'] ?? '';
$series = $_POST['series'] ?? '';
$year = $_POST['year'] ?? '';
$type = $_POST['type'] ?? 'Mainline';
$notes = $_POST['notes'] ?? '';

if (!$car_id || !$user_id) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid parameters']);
    exit();
}

try {
    // Verify ownership
    $stmt = $pdo->prepare("SELECT user_id, photo_url FROM cars WHERE id = ?");
    $stmt->execute([$car_id]);
    $car = $stmt->fetch();

    if (!$car || $car['user_id'] != $user_id) {
        http_response_code(403);
        echo json_encode(['error' => 'Unauthorized']);
        exit();
    }

    $photo_url = $car['photo_url']; // Keep existing photo by default

    // Handle new photo upload
    if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = __DIR__ . '/../public/uploads/cars/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $fileExt = pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION);
        $fileName = uniqid() . '.' . $fileExt;
        $uploadFile = $uploadDir . $fileName;

        if (move_uploaded_file($_FILES['photo']['tmp_name'], $uploadFile)) {
            $photo_url = '/uploads/cars/' . $fileName;
        }
    }

    // Update car
    $stmt = $pdo->prepare("UPDATE cars SET model_name = ?, series = ?, year = ?, type = ?, notes = ?, photo_url = ? WHERE id = ?");
    $stmt->execute([$model_name, $series, $year, $type, $notes, $photo_url, $car_id]);

    echo json_encode(['success' => true]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>