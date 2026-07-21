<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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

$data = json_decode(file_get_contents("php://input"), true);
$post_id = $data['id'] ?? null;

if (!$post_id) {
    http_response_code(400);
    echo json_encode(["error" => "Post ID is required"]);
    exit();
}

try {
    $stmt = $conn->prepare("SELECT media_path, creator_id FROM content WHERE id = :id");
    $stmt->execute(['id' => $post_id]);
    $post = $stmt->fetch();

    if (!$post) {
        http_response_code(404);
        echo json_encode(["error" => "Post not found"]);
        exit();
    }

    if ($post['creator_id'] !== $userData['id']) {
        http_response_code(403);
        echo json_encode(["error" => "You do not have permission to delete this"]);
        exit();
    }

    $media_path = $post['media_path'];

    if ($media_path && strpos($media_path, 'cloudinary.com') !== false) {
        $cloud_name = $_ENV['CLOUDINARY_CLOUD_NAME'];
        $api_key = $_ENV['CLOUDINARY_API_KEY'];
        $api_secret = $_ENV['CLOUDINARY_API_SECRET'];

        $parts = explode('/', parse_url($media_path, PHP_URL_PATH));
        $public_id = pathinfo(end($parts), PATHINFO_FILENAME);
        
        $resource_type = 'image';
        if (strpos($media_path, '/video/') !== false) $resource_type = 'video';
        if (strpos($media_path, '/raw/') !== false) $resource_type = 'raw';

        $timestamp = time();
        $signature = sha1("public_id=" . $public_id . "&timestamp=" . $timestamp . $api_secret);

        $ch = curl_init("https://api.cloudinary.com/v1_1/{$cloud_name}/{$resource_type}/destroy");
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, [
            'public_id' => $public_id,
            'api_key' => $api_key,
            'timestamp' => $timestamp,
            'signature' => $signature
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_exec($ch);
        curl_close($ch);
    } elseif ($media_path) {
        $physical_path = __DIR__ . '/..' . $media_path;
        if (file_exists($physical_path)) { unlink($physical_path); }
    }

    $deleteStmt = $conn->prepare("DELETE FROM content WHERE id = :id");
    $deleteStmt->execute(['id' => $post_id]);

    http_response_code(200);
    echo json_encode(["message" => "Content deleted successfully"]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to delete content"]);
}
?>