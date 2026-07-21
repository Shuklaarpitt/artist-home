<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$headers = apache_request_headers();
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');
$user_id = 0;

if (!empty($authHeader) && preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    $userData = verify_jwt($matches[1]);
    if ($userData && isset($userData['id'])) { 
        $user_id = (int)$userData['id']; 
    }
}

try {
    $query = "
        SELECT 
            c.id, 
            c.title, 
            c.media_type as mediaType, 
            c.description, 
            c.media_path as imageUrl, 
            c.created_at, 
            u.name as creator, 
            u.profile_image as creator_image,
            (SELECT COUNT(*) FROM likes WHERE content_id = c.id) as total_likes,
            (SELECT COUNT(*) FROM comments WHERE content_id = c.id) as total_comments,
            (SELECT COUNT(*) FROM likes WHERE content_id = c.id AND user_id = {$user_id}) as is_liked,
            'content' as item_type,
            0 as chapter_count,
            c.cover_image_path
        FROM content c 
        JOIN users u ON c.creator_id = u.id 
        WHERE c.series_id IS NULL AND u.public_profile = 1

        UNION ALL

        SELECT 
            s.id, 
            s.title, 
            CONCAT('series-', s.sub_type) as mediaType, 
            s.description, 
            s.cover_image_url as imageUrl, 
            s.created_at, 
            u.name as creator, 
            u.profile_image as creator_image,
            0 as total_likes, 
            0 as total_comments,
            0 as is_liked,
            'series' as item_type,
            (SELECT COUNT(*) FROM content WHERE series_id = s.id) as chapter_count,
            NULL as cover_image_path
        FROM story_series s 
        JOIN users u ON s.creator_id = u.id 
        WHERE u.public_profile = 1

        ORDER BY created_at DESC 
        LIMIT 50
    ";

    $stmt = $conn->prepare($query);
    $stmt->execute();
    $feed = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode($feed);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to fetch unified feed."]);
}
?>