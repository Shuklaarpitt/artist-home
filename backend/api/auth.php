<?php
require_once 'config.php';
require_once 'mailer.php';

// 1. Dynamic Frontend URL Setup
$frontend_url = rtrim($_ENV['FRONTEND_URL'] ?? 'http://localhost:5173', '/');

// 2. Parse Raw Input Safely
$data = json_decode(file_get_contents("php://input"));
if (!$data) {
    http_response_code(400); 
    echo json_encode(["error" => "Invalid JSON payload."]); 
    exit();
}

$path = str_replace('/api', '', parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$isLogin = ($path === '/auth/login');

// Extract and sanitize input variables with null-coalescing to prevent PHP warnings
$rawEmail = $data->email ?? '';
$password = $data->password ?? '';
$email = filter_var(trim($rawEmail), FILTER_VALIDATE_EMAIL);

if (!$email || empty($password)) {
    http_response_code(400); 
    echo json_encode(["error" => "A valid email and password are required."]); 
    exit();
}

// Read admin email from environment variable rather than hardcoding strings
$adminEmail = $_ENV['ADMIN_EMAIL'] ?? 'shuklaarpit383@zohomail.in';
$assignedRole = ($email === $adminEmail) ? 'admin' : 'creator';

try {
    if (!$isLogin) {
        // --- REGISTRATION LOGIC ---
        $rawName = $data->name ?? '';
        $name = htmlspecialchars(strip_tags(trim($rawName)));

        if (empty($name)) {
            http_response_code(400);
            echo json_encode(["error" => "Name is required for registration."]);
            exit();
        }
        
        // Check for existing user
        $checkStmt = $conn->prepare("SELECT id FROM users WHERE email = :email");
        $checkStmt->execute(['email' => $email]);
        if ($checkStmt->rowCount() > 0) {
            http_response_code(409); 
            echo json_encode(["error" => "Email is already registered."]); 
            exit();
        }

        $hashed = password_hash($password, PASSWORD_BCRYPT);
        $verification_token = bin2hex(random_bytes(32));

        // Use Database Transaction to prevent orphaned accounts on mail failure
        $conn->beginTransaction();

        $stmt = $conn->prepare("INSERT INTO users (name, email, password, role, verification_token, is_verified) VALUES (:name, :email, :password, :role, :token, 0)");
        $stmt->execute([
            'name' => $name, 
            'email' => $email, 
            'password' => $hashed,
            'role' => $assignedRole,
            'token' => $verification_token
        ]);

        // Dispatch Email
        $verification_link = $frontend_url . "/verify?token=" . $verification_token;
        $subject = 'Verify your Artist Home account';
        $body = "
            <h2>Welcome to the Studio, {$name}!</h2>
            <p>Please click the button below to verify your email address and activate your account.</p>
            <br>
            <a href='{$verification_link}' style='display: inline-block; padding: 12px 24px; background-color: #4f46e5; color: white; text-decoration: none; border-radius: 8px; font-weight: bold;'>Verify Email</a>
            <p style='margin-top: 20px; font-size: 12px; color: #64748b;'>If you didn't create an account, you can safely ignore this email.</p>
        ";

        $mail_sent = send_studio_alert($email, $name, $subject, $body);

        if (!$mail_sent) {
            // Roll back the user creation so they can try signing up again
            $conn->rollBack();
            http_response_code(500); 
            echo json_encode(["error" => "Failed to send verification email. Account was not created. Please try again."]); 
            exit();
        }

        // Commit transaction if email succeeds
        $conn->commit();

        http_response_code(201);
        echo json_encode(["message" => "Studio created successfully! Check your inbox to verify your email."]);
        exit();

    } else {
        // --- LOGIN LOGIC ---
        $stmt = $conn->prepare("SELECT id, name, password, role, status, is_verified FROM users WHERE email = :email");
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            
            if ($user['status'] === 'suspended') {
                http_response_code(403); 
                echo json_encode(["error" => "Your account has been suspended."]); 
                exit();
            }

            if ((int)$user['is_verified'] === 0) {
                http_response_code(403); 
                echo json_encode(["error" => "Please verify your email address before logging in."]); 
                exit();
            }
            
            $finalRole = ($email === $adminEmail) ? 'admin' : $user['role'];
            $token = create_jwt(['id' => $user['id'], 'role' => $finalRole]);
            
            http_response_code(200);
            echo json_encode([
                "token" => $token, 
                "user" => [
                    "id" => $user['id'], 
                    "name" => $user['name'], 
                    "role" => $finalRole
                ]
            ]);
        } else {
            http_response_code(401); 
            echo json_encode(["error" => "Invalid email or password."]);
        }
    }
} catch (Exception $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }
    http_response_code(500); 
    echo json_encode(["error" => "An internal server error occurred during authentication."]);
}
?>