<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$headers = apache_request_headers();
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');

if (empty($authHeader) || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    http_response_code(401);
    echo json_encode(["error" => "You must be logged in to report content."]);
    exit();
}

$token = $matches[1];
$userData = verify_jwt($token);

if (!$userData || !isset($userData['id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid token."]);
    exit();
}

$reporter_id = $userData['id'];
$data = json_decode(file_get_contents("php://input"), true);
$content_id = $data['content_id'] ?? null;
$reason = trim(htmlspecialchars(strip_tags($data['reason'] ?? '')));

if (!$content_id || empty($reason)) {
    http_response_code(400);
    echo json_encode(["error" => "Content ID and a valid reason are required."]);
    exit();
}

try {
    $checkContent = $conn->prepare("SELECT id FROM content WHERE id = :id");
    $checkContent->execute(['id' => $content_id]);
    if ($checkContent->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(["error" => "The content you are trying to report does not exist."]);
        exit();
    }

    $checkSpam = $conn->prepare("SELECT id FROM reports WHERE content_id = :content_id AND reporter_id = :reporter_id");
    $checkSpam->execute([
        'content_id' => $content_id,
        'reporter_id' => $reporter_id
    ]);

    if ($checkSpam->rowCount() > 0) {
        http_response_code(409);
        echo json_encode(["error" => "You have already reported this content. Our team is reviewing it."]);
        exit();
    }

    $stmt = $conn->prepare("INSERT INTO reports (content_id, reporter_id, reason) VALUES (:content_id, :reporter_id, :reason)");
    $stmt->execute([
        'content_id' => $content_id,
        'reporter_id' => $reporter_id,
        'reason' => $reason
    ]);

    http_response_code(201);
    echo json_encode(["message" => "Report submitted successfully."]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database error: " . $e->getMessage()]);
}
?>