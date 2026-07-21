<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$series_id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if (!$series_id) {
    http_response_code(400);
    echo json_encode(["error" => "Series ID required."]);
    exit();
}

try {
    // 1. Fetch the Parent Series Data
    $stmtSeries = $conn->prepare("
        SELECT s.id, s.title, s.sub_type, s.description, s.cover_image_url, s.status, s.created_at, 
               u.name as creator, u.profile_image as creator_image 
        FROM story_series s 
        JOIN users u ON s.creator_id = u.id 
        WHERE s.id = :id
    ");
    $stmtSeries->execute(['id' => $series_id]);
    $series = $stmtSeries->fetch(PDO::FETCH_ASSOC);

    if (!$series) {
        http_response_code(404);
        echo json_encode(["error" => "Series not found."]);
        exit();
    }

    // 2. Fetch the Child Chapters
    $stmtChapters = $conn->prepare("
        SELECT id, title, chapter_number, media_type, created_at 
        FROM content 
        WHERE series_id = :id 
        ORDER BY chapter_number ASC
    ");
    $stmtChapters->execute(['id' => $series_id]);
    $chapters = $stmtChapters->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode([
        "series" => $series,
        "chapters" => $chapters
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to fetch series data."]);
}
?>