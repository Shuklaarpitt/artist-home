<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$query = $_GET['q'] ?? '';
if (empty(trim($query))) {
    http_response_code(200);
    echo json_encode(["creators" => [], "works" => [], "suggestions" => []]);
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

$searchTerm = "%{$query}%";

try {
    $stmtCreators = $conn->prepare("
        SELECT id, name, profile_image, bio 
        FROM users 
        WHERE public_profile = 1 AND role != 'admin' AND (name LIKE :q1 OR bio LIKE :q2)
        LIMIT 10
    ");
    $stmtCreators->execute(['q1' => $searchTerm, 'q2' => $searchTerm]);
    $creators = $stmtCreators->fetchAll(PDO::FETCH_ASSOC);

    $stmtWorks = $conn->prepare("
        SELECT 
            c.id, c.title, c.media_type as mediaType, c.description, c.media_path as imageUrl, c.created_at, 
            u.name as creator, u.profile_image as creator_image,
            (SELECT COUNT(*) FROM likes WHERE content_id = c.id) as total_likes,
            (SELECT COUNT(*) FROM comments WHERE content_id = c.id) as total_comments,
            (SELECT COUNT(*) FROM likes WHERE content_id = c.id AND user_id = :user_id1) as is_liked,
            'content' as item_type,
            0 as chapter_count,
            c.cover_image_path
        FROM content c 
        JOIN users u ON c.creator_id = u.id 
        WHERE u.public_profile = 1 AND (c.title LIKE :q1 OR c.description LIKE :q2 OR c.tags LIKE :q3 OR c.media_type LIKE :q4) 

        UNION ALL

        SELECT 
            s.id, s.title, CONCAT('series-', s.sub_type) as mediaType, s.description, s.cover_image_url as imageUrl, s.created_at, 
            u.name as creator, u.profile_image as creator_image,
            0 as total_likes, 0 as total_comments, 0 as is_liked,
            'series' as item_type,
            (SELECT COUNT(*) FROM content WHERE series_id = s.id) as chapter_count,
            NULL as cover_image_path
        FROM story_series s 
        JOIN users u ON s.creator_id = u.id 
        WHERE u.public_profile = 1 AND (s.title LIKE :q5 OR s.description LIKE :q6 OR s.sub_type LIKE :q7)

        ORDER BY created_at DESC
        LIMIT 50
    ");
    
    $stmtWorks->execute([
        'user_id1' => $user_id, 
        'q1' => $searchTerm, 
        'q2' => $searchTerm, 
        'q3' => $searchTerm, 
        'q4' => $searchTerm,
        'q5' => $searchTerm,
        'q6' => $searchTerm,
        'q7' => $searchTerm
    ]);
    
    $works = $stmtWorks->fetchAll(PDO::FETCH_ASSOC);

    $suggestions = [];
    foreach ($creators as $c) { $suggestions[] = $c['name']; }
    foreach ($works as $w) { $suggestions[] = $w['title']; }
    
    $suggestions = array_slice(array_values(array_unique($suggestions)), 0, 8);

    http_response_code(200);
    echo json_encode([
        "creators" => $creators, 
        "works" => $works, 
        "suggestions" => $suggestions
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Search failed: " . $e->getMessage()]);
}
?>