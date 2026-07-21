<?php
require_once 'config.php';

// 1. Authenticate the User
$headers = apache_request_headers();
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');
$user_id = null;

if (!empty($authHeader)) {
    $tokenParts = explode(' ', $authHeader);
    $token = $tokenParts[1] ?? '';
    $userData = verify_jwt($token);
    
    if ($userData && isset($userData['id'])) {
        $user_id = $userData['id'];
    }
}

// --- GET REQUEST: Fetch all comments for a post ---
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $content_id = $_GET['content_id'] ?? null;

    if (!$content_id) {
        http_response_code(400);
        echo json_encode(["error" => "Content ID required"]);
        exit();
    }

    try {
        $stmt = $conn->prepare("
            SELECT c.id, c.comment_text as text, c.created_at, u.name as commenter 
            FROM comments c 
            JOIN users u ON c.user_id = u.id 
            WHERE c.content_id = :content_id 
            ORDER BY c.created_at DESC
        ");
        $stmt->execute(['content_id' => $content_id]);
        $comments = $stmt->fetchAll();

        http_response_code(200);
        echo json_encode($comments);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Database error"]);
    }
    exit();
}

// --- POST REQUEST: Add a new comment ---
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!$user_id) {
        http_response_code(401);
        echo json_encode(["error" => "You must be logged in to comment"]);
        exit();
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $content_id = $data['content_id'] ?? null;
    $comment_text = trim($data['text'] ?? '');

    if (!$content_id || empty($comment_text)) {
        http_response_code(400);
        echo json_encode(["error" => "Content ID and text are required"]);
        exit();
    }

    try {
        $stmt = $conn->prepare("INSERT INTO comments (user_id, content_id, comment_text) VALUES (:user_id, :content_id, :text)");
        $stmt->execute([
            'user_id' => $user_id, 
            'content_id' => $content_id, 
            'text' => $comment_text
        ]);

        $nameStmt = $conn->prepare("SELECT name FROM users WHERE id = :id");
        $nameStmt->execute(['id' => $user_id]);
        $real_user_name = $nameStmt->fetchColumn() ?: 'User';

        http_response_code(201);
        echo json_encode([
            "id" => $conn->lastInsertId(),
            "text" => htmlspecialchars($comment_text),
            "commenter" => $real_user_name, 
            "created_at" => date("Y-m-d H:i:s")
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Failed to post comment"]);
    }
    exit();
}

http_response_code(405);
echo json_encode(["error" => "Method not allowed"]);
?>