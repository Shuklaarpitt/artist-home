<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$headers = apache_request_headers();
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');

if (empty($authHeader)) {
    http_response_code(401);
    echo json_encode(["error" => "Unauthorized"]);
    exit();
}

$tokenParts = explode(' ', $authHeader);
$token = $tokenParts[1] ?? '';
$userData = verify_jwt($token);

if (!$userData || !isset($userData['id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid token"]);
    exit();
}

$series_id = isset($_GET['series_id']) ? intval($_GET['series_id']) : 0;

if (!$series_id) {
    http_response_code(400);
    echo json_encode(["error" => "Missing series ID"]);
    exit();
}

try {
    $stmt = $conn->prepare("
        SELECT 
            id, 
            title, 
            media_type as mediaType, 
            description, 
            media_path as imageUrl, 
            created_at,
            'content' as item_type
        FROM content 
        WHERE creator_id = :creator_id AND series_id = :series_id
        ORDER BY created_at ASC
    ");
    
    $stmt->execute([
        'creator_id' => $userData['id'],
        'series_id' => $series_id
    ]);
    
    $chapters = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode($chapters);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to load chapters: " . $e->getMessage()]);
}
?>