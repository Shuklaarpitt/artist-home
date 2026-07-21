<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$headers = apache_request_headers();
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');

if (!$authHeader || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    http_response_code(401);
    echo json_encode(["error" => "Unauthorized. Please log in."]);
    exit();
}

$token = $matches[1];
$decodedToken = verify_jwt($token);

if (!$decodedToken || !isset($decodedToken['id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid token structure."]);
    exit();
}

$current_user_id = $decodedToken['id'];

// --- GET REQUEST ---
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $stmt = $conn->prepare("SELECT name, bio, instagram, twitter, website, profile_image FROM users WHERE id = :id");
        $stmt->execute(['id' => $current_user_id]);
        $profile = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$profile) {
            http_response_code(404);
            echo json_encode(["error" => "User not found."]);
            exit();
        }
        
        http_response_code(200);
        echo json_encode($profile);
        exit();
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["error" => "Database error: " . $e->getMessage()]);
        exit();
    }
}

// --- POST REQUEST ---
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!$data) { $data = $_POST; }

    $name = isset($data['name']) ? htmlspecialchars(strip_tags($data['name'])) : null;
    $bio = isset($data['bio']) ? $data['bio'] : null;
    $instagram = isset($data['instagram']) ? $data['instagram'] : null;
    $twitter = isset($data['twitter']) ? $data['twitter'] : null;
    $website = isset($data['website']) ? $data['website'] : null;

    try {
        $stmt = $conn->prepare("SELECT profile_image FROM users WHERE id = :id");
        $stmt->execute(['id' => $current_user_id]);
        $userRow = $stmt->fetch();
        $new_image_path = $userRow['profile_image'] ?? null;

        if (isset($_FILES['profile_image']) && $_FILES['profile_image']['error'] === UPLOAD_ERR_OK) {
            $cloud_name = $_ENV['CLOUDINARY_CLOUD_NAME'];
            $api_key = $_ENV['CLOUDINARY_API_KEY'];
            $api_secret = $_ENV['CLOUDINARY_API_SECRET'];
            
            $file_tmp = $_FILES['profile_image']['tmp_name'];
            $file_type = mime_content_type($file_tmp);
            $file_name = $_FILES['profile_image']['name'];
            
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
                $new_image_path = $result['secure_url'];
                
                if ($userRow['profile_image'] && strpos($userRow['profile_image'], 'cloudinary.com') !== false) {
                    $parts = explode('/', parse_url($userRow['profile_image'], PHP_URL_PATH));
                    $public_id = pathinfo(end($parts), PATHINFO_FILENAME);
                    
                    $del_timestamp = time();
                    $del_signature = sha1("public_id=" . $public_id . "&timestamp=" . $del_timestamp . $api_secret);
                    $del_ch = curl_init("https://api.cloudinary.com/v1_1/{$cloud_name}/image/destroy");
                    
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
                echo json_encode(["error" => "Failed to upload image to cloud."]);
                exit();
            }
        }

        $updateStmt = $conn->prepare("
            UPDATE users 
            SET name = :name, bio = :bio, instagram = :instagram, twitter = :twitter, website = :website, profile_image = :profile_image 
            WHERE id = :id
        ");
        
        $updateStmt->execute([
            'name' => $name,
            'bio' => $bio,
            'instagram' => $instagram,
            'twitter' => $twitter,
            'website' => $website,
            'profile_image' => $new_image_path,
            'id' => $current_user_id
        ]);
        
        http_response_code(200);
        echo json_encode(["message" => "Profile updated successfully", "profile_image" => $new_image_path]);

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["error" => "Database error: " . $e->getMessage()]);
    }
}
?>