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
    echo json_encode(["error" => "Unauthorized."]);
    exit();
}

$jwtToken = $matches[1];
$token = verify_jwt($jwtToken);

if (!$token || !isset($token['id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid token."]);
    exit();
}

$user_id = $token['id'];
$action = $_GET['action'] ?? '';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'preferences') {
        $stmt = $conn->prepare("SELECT email_alerts, public_profile FROM users WHERE id = :id");
        $stmt->execute(['id' => $user_id]);
        $prefs = $stmt->fetch(PDO::FETCH_ASSOC);
        
        http_response_code(200);
        echo json_encode([
            "email_alerts" => (bool)($prefs['email_alerts'] ?? true),
            "public_profile" => (bool)($prefs['public_profile'] ?? true)
        ]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents("php://input"), true);

        if ($action === 'update-preferences') {
            $email_alerts = isset($data['email_alerts']) ? (int)$data['email_alerts'] : 1;
            $public_profile = isset($data['public_profile']) ? (int)$data['public_profile'] : 1;

            $stmt = $conn->prepare("UPDATE users SET email_alerts = :ea, public_profile = :pp WHERE id = :id");
            $stmt->execute(['ea' => $email_alerts, 'pp' => $public_profile, 'id' => $user_id]);
            
            http_response_code(200);
            echo json_encode(["message" => "Preferences saved"]);
            exit();
        }

        if ($action === 'change-password') {
            $current_password = $data['current_password'] ?? '';
            $new_password = $data['new_password'] ?? '';

            if (empty($current_password) || empty($new_password)) {
                http_response_code(400);
                echo json_encode(["error" => "Both current and new passwords are required."]);
                exit();
            }

            $stmt = $conn->prepare("SELECT password FROM users WHERE id = :id");
            $stmt->execute(['id' => $user_id]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($current_password, $user['password'])) {
                http_response_code(403);
                echo json_encode(["error" => "Incorrect current password."]);
                exit();
            }

            $hashed_new = password_hash($new_password, PASSWORD_BCRYPT);
            $updateStmt = $conn->prepare("UPDATE users SET password = :password WHERE id = :id");
            $updateStmt->execute(['password' => $hashed_new, 'id' => $user_id]);

            http_response_code(200);
            echo json_encode(["message" => "Password updated successfully."]);
            exit();
        }

        if ($action === 'delete-account') {
            $password = $data['password'] ?? '';

            if (empty($password)) {
                http_response_code(400);
                echo json_encode(["error" => "Password is required."]);
                exit();
            }

            $stmt = $conn->prepare("SELECT password FROM users WHERE id = :id");
            $stmt->execute(['id' => $user_id]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($password, $user['password'])) {
                http_response_code(403);
                echo json_encode(["error" => "Incorrect password. Account deletion aborted."]);
                exit();
            }

            $deleteStmt = $conn->prepare("DELETE FROM users WHERE id = :id");
            $deleteStmt->execute(['id' => $user_id]);

            http_response_code(200);
            echo json_encode(["message" => "Account permanently deleted."]);
            exit();
        }
    }

    http_response_code(400);
    echo json_encode(["error" => "Invalid action specified."]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database error: " . $e->getMessage()]);
}
?>