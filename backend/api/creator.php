<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$creator_id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($creator_id === 0) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid creator ID provided."]);
    exit();
}

try {
    // UPDATED: Now selecting profile_image
    $profileStmt = $conn->prepare("SELECT id, name, bio, instagram, twitter, profile_image FROM users WHERE id = :id");
    $profileStmt->execute(['id' => $creator_id]);
    $profile = $profileStmt->fetch(PDO::FETCH_ASSOC);

    if (!$profile) {
        http_response_code(404);
        echo json_encode(["error" => "Creator not found."]);
        exit();
    }

    $contentStmt = $conn->prepare("
        SELECT id, title, description, media_type as mediaType, media_path as imageUrl, created_at 
        FROM content 
        WHERE creator_id = :id 
        ORDER BY created_at DESC
    ");
    $contentStmt->execute(['id' => $creator_id]);
    $works = $contentStmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode([
        "profile" => $profile,
        "works" => $works
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database error: " . $e->getMessage()]);
}
?>