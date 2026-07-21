<?php
require_once 'config.php';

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

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $content_id = $_GET['content_id'] ?? null;

    if (!$content_id) {
        http_response_code(400);
        echo json_encode(["error" => "Content ID required"]);
        exit();
    }

    try {
        $countStmt = $conn->prepare("SELECT COUNT(*) as total FROM likes WHERE content_id = :content_id");
        $countStmt->execute(['content_id' => $content_id]);
        $totalLikes = $countStmt->fetch()['total'];

        $isLiked = false;
        if ($user_id) {
            $checkStmt = $conn->prepare("SELECT id FROM likes WHERE user_id = :user_id AND content_id = :content_id");
            $checkStmt->execute(['user_id' => $user_id, 'content_id' => $content_id]);
            if ($checkStmt->fetch()) {
                $isLiked = true;
            }
        }

        http_response_code(200);
        echo json_encode(["totalLikes" => $totalLikes, "isLiked" => $isLiked]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Database error"]);
    }
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!$user_id) {
        http_response_code(401);
        echo json_encode(["error" => "You must be logged in to like a post"]);
        exit();
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $content_id = $data['content_id'] ?? null;

    if (!$content_id) {
        http_response_code(400);
        echo json_encode(["error" => "Content ID required"]);
        exit();
    }

    try {
        $checkStmt = $conn->prepare("SELECT id FROM likes WHERE user_id = :user_id AND content_id = :content_id");
        $checkStmt->execute(['user_id' => $user_id, 'content_id' => $content_id]);
        $existingLike = $checkStmt->fetch();

        if ($existingLike) {
            $delStmt = $conn->prepare("DELETE FROM likes WHERE id = :id");
            $delStmt->execute(['id' => $existingLike['id']]);
            $action = "unliked";
        } else {
            $insStmt = $conn->prepare("INSERT INTO likes (user_id, content_id) VALUES (:user_id, :content_id)");
            $insStmt->execute(['user_id' => $user_id, 'content_id' => $content_id]);
            $action = "liked";
        }

        $countStmt = $conn->prepare("SELECT COUNT(*) as total FROM likes WHERE content_id = :content_id");
        $countStmt->execute(['content_id' => $content_id]);
        $totalLikes = $countStmt->fetch()['total'];

        http_response_code(200);
        echo json_encode(["action" => $action, "totalLikes" => $totalLikes]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Database error"]);
    }
    exit();
}

http_response_code(405);
echo json_encode(["error" => "Method not allowed"]);
?>