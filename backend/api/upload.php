<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$headers = function_exists('apache_request_headers') ? apache_request_headers() : [];
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');

if (empty($authHeader)) {
    http_response_code(401);
    echo json_encode(["error" => "Unauthorized. Missing token."]);
    exit();
}

$tokenParts = explode(' ', $authHeader);
$token = $tokenParts[1] ?? '';
$userData = verify_jwt($token);

if (!$userData || !isset($userData['id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid token."]);
    exit();
}
$creator_id = $userData['id'];

$title = $_POST['title'] ?? '';
$mediaType = $_POST['mediaType'] ?? 'art';
$description = $_POST['description'] ?? '';
$tags = $_POST['tags'] ?? '';

$storyMode = $_POST['storyMode'] ?? 'standalone';
$seriesId = !empty($_POST['seriesId']) ? (int)$_POST['seriesId'] : null;
$chapterNumber = !empty($_POST['chapterNumber']) ? (int)$_POST['chapterNumber'] : null;
$subType = $_POST['subType'] ?? 'novel';

if (empty($title)) {
    http_response_code(400);
    echo json_encode(["error" => "Title is required."]);
    exit();
}

function uploadToCloudinary($fileData) {
    $cloud_name = $_ENV['CLOUDINARY_CLOUD_NAME'];
    $api_key = $_ENV['CLOUDINARY_API_KEY'];
    $api_secret = $_ENV['CLOUDINARY_API_SECRET'];

    $file_tmp = $fileData['tmp_name'];
    $file_type = mime_content_type($file_tmp);
    $file_name = $fileData['name'];

    $is_pdf = (strtolower(pathinfo($file_name, PATHINFO_EXTENSION)) === 'pdf');
    $resource_type = $is_pdf ? 'raw' : 'auto';

    $timestamp = time();
    $signature = sha1("timestamp=" . $timestamp . $api_secret);

    $ch = curl_init("https://api.cloudinary.com/v1_1/{$cloud_name}/{$resource_type}/upload");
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
        return $result['secure_url'];
    }
    return false;
}

$media_path = null;
$cover_path = null;

if (isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
    $media_path = uploadToCloudinary($_FILES['file']);
    if (!$media_path) {
        http_response_code(500);
        echo json_encode(["error" => "Main file upload failed."]);
        exit();
    }
}

if (isset($_FILES['coverFile']) && $_FILES['coverFile']['error'] === UPLOAD_ERR_OK) {
    $cover_path = uploadToCloudinary($_FILES['coverFile']);
    if (!$cover_path) {
        http_response_code(500);
        echo json_encode(["error" => "Cover image upload failed."]);
        exit();
    }
}

try {
    if ($mediaType === 'story' && $storyMode === 'new_series') {
        $stmt = $conn->prepare("INSERT INTO story_series (creator_id, title, sub_type, description, cover_image_url) VALUES (:creator_id, :title, :sub_type, :description, :cover)");
        $stmt->execute([
            'creator_id' => $creator_id,
            'title' => $title,
            'sub_type' => $subType,
            'description' => $description,
            'cover' => $media_path
        ]);
        $message = "Series Created Successfully!";

    } else {
        if ($mediaType === 'story' && $storyMode === 'standalone') {
            $final_media_type = $subType; 
        } else if ($mediaType === 'story' && $storyMode === 'new_chapter') {
            $final_media_type = $subType . '-chapter'; 
        } else {
            $final_media_type = $mediaType; 
        }

        $stmt = $conn->prepare("INSERT INTO content (creator_id, series_id, chapter_number, title, media_type, description, tags, media_path, cover_image_path) VALUES (:creator_id, :series_id, :chapter_number, :title, :media_type, :description, :tags, :media_path, :cover_path)");
        $stmt->execute([
            'creator_id' => $creator_id,
            'series_id' => $seriesId, 
            'chapter_number' => $chapterNumber,
            'title' => $title,
            'media_type' => $final_media_type,
            'description' => $description,
            'tags' => $tags,
            'media_path' => $media_path,
            'cover_path' => $cover_path 
        ]);
        $message = "Content published successfully!";
    }

    http_response_code(201);
    echo json_encode(["message" => $message]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to save post to database: " . $e->getMessage()]);
}
?>