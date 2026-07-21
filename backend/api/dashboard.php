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

// THE FIX: Use the verify_jwt function instead of raw base64 decoding
$userData = verify_jwt($token);

if (!$userData || !isset($userData['id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid token"]);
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
            'content' as item_type,
            cover_image_path
        FROM content 
        WHERE creator_id = :creator_id1 AND series_id IS NULL 
        
        UNION ALL
        
        SELECT 
            id, 
            title, 
            sub_type as mediaType, 
            description, 
            cover_image_url as imageUrl, 
            created_at,
            'series' as item_type,
            NULL as cover_image_path
        FROM story_series 
        WHERE creator_id = :creator_id2
        
        ORDER BY created_at DESC
    ");
    
    $stmt->execute([
        'creator_id1' => $userData['id'],
        'creator_id2' => $userData['id']
    ]);
    
    $dashboardData = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode($dashboardData);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to load dashboard: " . $e->getMessage()]);
}
?>