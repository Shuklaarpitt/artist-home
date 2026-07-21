<?php
require_once 'config.php';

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

if (!$userData || !isset($userData['id']) || $userData['role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(["error" => "Access Denied. Admin clearance required."]);
    exit();
}

$action = $_GET['action'] ?? '';

try {
    if ($action === 'stats' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $users = $conn->query("SELECT COUNT(*) as total FROM users")->fetch()['total'];
        $content = $conn->query("SELECT COUNT(*) as total FROM content")->fetch()['total'];
        $reports = $conn->query("SELECT COUNT(*) as total FROM reports")->fetch()['total'];
        $revenue = $conn->query("SELECT SUM(amount) as total FROM tips WHERE status IN ('success', 'successful')")->fetch()['total'] ?? 0;
        
        http_response_code(200);
        echo json_encode(["users" => (int)$users, "content" => (int)$content, "reports" => (int)$reports, "revenue" => (float)$revenue]);
        exit();
    }

    if ($action === 'users' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $stmt = $conn->query("SELECT id, name, email, role, status FROM users ORDER BY id DESC");
        echo json_encode($stmt->fetchAll());
        exit();
    }

    if ($action === 'queue' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $stmt = $conn->query("
            SELECT r.id as report_id, c.id as content_id, c.title, c.media_type as type, u.name as creator, r.reason, DATE(r.created_at) as date
            FROM reports r JOIN content c ON r.content_id = c.id JOIN users u ON c.creator_id = u.id
        ");
        echo json_encode($stmt->fetchAll());
        exit();
    }

    if ($action === 'user-action' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents("php://input"), true);
        $target_id = $data['id'] ?? null;
        $new_status = $data['action'] === 'suspend' ? 'suspended' : 'active';
        
        if (!$target_id || $target_id == $userData['id']) {
            http_response_code(400); echo json_encode(["error" => "Invalid target."]); exit();
        }

        $stmt = $conn->prepare("UPDATE users SET status = :status WHERE id = :id");
        $stmt->execute(['status' => $new_status, 'id' => $target_id]);
        
        echo json_encode(["message" => "User status updated"]);
        exit();
    }

    if ($action === 'moderate' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents("php://input"), true);
        $report_id = $data['id'] ?? null;
        $mod_action = $data['action'] ?? null;

        if (!$report_id) {
            http_response_code(400); echo json_encode(["error" => "Report ID required"]); exit();
        }

        if ($mod_action === 'delete') {
            $stmt = $conn->prepare("SELECT content_id FROM reports WHERE id = :id");
            $stmt->execute(['id' => $report_id]);
            $content_id = $stmt->fetchColumn();

            if ($content_id) {
                // Fetch the path to destroy from Cloudinary
                $mediaStmt = $conn->prepare("SELECT media_path FROM content WHERE id = :id");
                $mediaStmt->execute(['id' => $content_id]);
                $media_path = $mediaStmt->fetchColumn();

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
                    curl_setopt($ch, CURLOPT_POSTFIELDS, ['public_id' => $public_id, 'api_key' => $api_key, 'timestamp' => $timestamp, 'signature' => $signature]);
                    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                    curl_exec($ch);
                    curl_close($ch);
                }

                $conn->prepare("DELETE FROM content WHERE id = :id")->execute(['id' => $content_id]);
            }
        } else {
            $conn->prepare("DELETE FROM reports WHERE id = :id")->execute(['id' => $report_id]);
        }
        echo json_encode(["message" => "Moderation applied"]);
        exit();
    }

    http_response_code(404);
    echo json_encode(["error" => "Endpoint not found"]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database Error: " . $e->getMessage()]);
}
?>