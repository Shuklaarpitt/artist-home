<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$headers = apache_request_headers();
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');

if (!$authHeader || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    http_response_code(401);
    echo json_encode(["error" => "Unauthorized."]);
    exit();
}

$jwtToken = $matches[1];
$token = verify_jwt($jwtToken);

if (!$token || !isset($token['id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid token."]);
    exit();
}

$user_id = $token['id'];

try {
    $export_data = [];

    $stmt = $conn->prepare("SELECT id, name, email, role, bio, instagram, twitter, website, created_at FROM users WHERE id = :id");
    $stmt->execute(['id' => $user_id]);
    $export_data['profile'] = $stmt->fetch(PDO::FETCH_ASSOC);

    $stmt = $conn->prepare("SELECT id, title, description, media_type, media_path, tags, created_at FROM content WHERE creator_id = :id");
    $stmt->execute(['id' => $user_id]);
    $export_data['portfolio'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $stmt = $conn->prepare("SELECT amount, status, created_at, (SELECT name FROM users WHERE id = sender_id) as sender_name FROM tips WHERE receiver_id = :id");
    $stmt->execute(['id' => $user_id]);
    $export_data['earnings'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $stmt = $conn->prepare("SELECT amount, status, created_at, (SELECT name FROM users WHERE id = receiver_id) as receiver_name FROM tips WHERE sender_id = :id");
    $stmt->execute(['id' => $user_id]);
    $export_data['contributions'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $stmt = $conn->prepare("SELECT comment_text, created_at, (SELECT title FROM content WHERE id = content_id) as post_title FROM comments WHERE user_id = :id");
    $stmt->execute(['id' => $user_id]);
    $export_data['comments'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    header('Content-Type: application/json; charset=utf-8');
    header('Content-Disposition: attachment; filename="artist_home_data_export_' . date('Y-m-d') . '.json"');
    
    echo json_encode($export_data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    exit();

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database error during data compilation."]);
}
?>