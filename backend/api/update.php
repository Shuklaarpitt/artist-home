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

$post_id = $_POST['id'] ?? null;
$title = $_POST['title'] ?? '';
$description = $_POST['description'] ?? '';
$item_type = $_POST['type'] ?? 'content';

if (!$post_id || !$title) {
    http_response_code(400);
    echo json_encode(["error" => "ID and Title are required"]);
    exit();
}

try {
    $table = ($item_type === 'series') ? 'story_series' : 'content';
    $media_column = ($item_type === 'series') ? 'cover_image_url' : 'media_path';

    $stmt = $conn->prepare("SELECT {$media_column} AS current_media, creator_id FROM {$table} WHERE id = :id");
    $stmt->execute(['id' => $post_id]);
    $post = $stmt->fetch();

    if (!$post || $post['creator_id'] !== $userData['id']) {
        http_response_code(403);
        echo json_encode(["error" => "Permission denied"]);
        exit();
    }

    $new_media_path = $post['current_media']; 

    if (isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
        $cloud_name = $_ENV['CLOUDINARY_CLOUD_NAME'];
        $api_key = $_ENV['CLOUDINARY_API_KEY'];
        $api_secret = $_ENV['CLOUDINARY_API_SECRET'];

        $file_tmp = $_FILES['file']['tmp_name'];
        $file_type = mime_content_type($file_tmp);
        $file_name = $_FILES['file']['name'];

        $timestamp = time();
        $signature = sha1("timestamp=" . $timestamp . $api_secret);

        $ch = curl_init("https://api.cloudinary.com/v1_1/{$cloud_name}/auto/upload");
        $cfile = new CURLFile($file_tmp, $file_type, $file_name);
        
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, [
            'file' => $cfile,
            'api_key' => $api_key,
            'timestamp' => $timestamp,
            'signature' => $signature
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

        $response = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $result = json_decode($response, true);

        if ($http_code === 200 && isset($result['secure_url'])) {
            $new_media_path = $result['secure_url'];

            if ($post['current_media'] && strpos($post['current_media'], 'cloudinary.com') !== false) {
                $parts = explode('/', parse_url($post['current_media'], PHP_URL_PATH));
                $public_id = pathinfo(end($parts), PATHINFO_FILENAME);
                
                $resource_type = 'image';
                if (strpos($post['current_media'], '/video/') !== false) $resource_type = 'video';
                if (strpos($post['current_media'], '/raw/') !== false) $resource_type = 'raw';

                $del_timestamp = time();
                $del_signature = sha1("public_id=" . $public_id . "&timestamp=" . $del_timestamp . $api_secret);

                $del_ch = curl_init("https://api.cloudinary.com/v1_1/{$cloud_name}/{$resource_type}/destroy");
                curl_setopt($del_ch, CURLOPT_POST, true);
                curl_setopt($del_ch, CURLOPT_POSTFIELDS, [
                    'public_id' => $public_id,
                    'api_key' => $api_key,
                    'timestamp' => $del_timestamp,
                    'signature' => $del_signature
                ]);
                curl_setopt($del_ch, CURLOPT_RETURNTRANSFER, true);
                curl_exec($del_ch);
                curl_close($del_ch);
            }
        } else {
            http_response_code(500);
            echo json_encode(["error" => "Failed to upload new file to cloud"]);
            exit();
        }
    }

    $updateStmt = $conn->prepare("UPDATE {$table} SET title = :title, description = :description, {$media_column} = :media_path WHERE id = :id");
    $updateStmt->execute([
        'title' => $title,
        'description' => $description,
        'media_path' => $new_media_path,
        'id' => $post_id
    ]);

    http_response_code(200);
    echo json_encode([
        "message" => "Updated successfully",
        "newImageUrl" => $new_media_path
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database update failed: " . $e->getMessage()]);
}
?>