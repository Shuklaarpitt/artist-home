<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $id = $_GET['id'] ?? null;
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(["error" => "Content ID is required"]);
        exit();
    }

    try {
        // We use AS to translate your database columns into the exact keys React expects
        $stmt = $conn->prepare("
            SELECT c.*, 
                   c.creator_id AS user_id, 
                   c.media_path AS imageUrl, 
                   c.media_type AS mediaType, 
                   u.name AS creator 
            FROM content c 
            JOIN users u ON c.creator_id = u.id 
            WHERE c.id = :id
        ");
        $stmt->execute(['id' => $id]);
        $content = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$content) {
            http_response_code(404);
            echo json_encode(["error" => "Content not found"]);
            exit();
        }

        http_response_code(200);
        echo json_encode($content);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["error" => "Database Error: " . $e->getMessage()]);
    }
    exit();
}