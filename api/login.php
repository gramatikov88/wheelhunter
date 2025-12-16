<?php
require_once 'db.php';

session_start();

$data = json_decode(file_get_contents("php://input"));

if (!$data) {
    echo json_encode(['error' => 'No data received']);
    exit();
}

$email = htmlspecialchars($data->email);
$password = $data->password;

if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(['error' => 'All fields are required']);
    exit();
}

// Fetch user
$stmt = $pdo->prepare("SELECT id, username, password_hash, avatar_url FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if ($user && password_verify($password, $user['password_hash'])) {
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];

    // Return user info (excluding password)
    unset($user['password_hash']);
    echo json_encode(['message' => 'Login successful', 'user' => $user]);
} else {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid credentials']);
}
?>