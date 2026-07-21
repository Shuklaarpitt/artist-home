<?php
require_once 'config.php';
require_once 'mailer.php'; // Inject the central mailer

// 1. Define the dynamic frontend URL
$frontend_url = rtrim($_ENV['FRONTEND_URL'] ?? 'http://localhost:5173', '/');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);
$token = $data['token'] ?? null;

if (!$token) {
    http_response_code(400);
    echo json_encode(["error" => "Verification token is missing."]);
    exit();
}

try {
    // Select name and email so we can send the welcome message
    $stmt = $conn->prepare("SELECT id, name, email FROM users WHERE verification_token = :token AND is_verified = 0");
    $stmt->execute(['token' => $token]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid or expired verification token."]);
        exit();
    }

    // Flip the switch to verified and destroy the token
    $updateStmt = $conn->prepare("UPDATE users SET is_verified = 1, verification_token = NULL WHERE id = :id");
    $updateStmt->execute(['id' => $user['id']]);

    // --- DISPATCH THE WELCOME EMAIL ---
    $subject = "Welcome to Artist Home!";
    
    // 2. Inject the dynamic URL into the button href
    $body = "
        <h2>Your studio is ready, {$user['name']}.</h2>
        <p>Your email has been successfully verified and your account is now fully active.</p>
        <p>Here is what you can do next:</p>
        <ul style='color: #475569; padding-left: 20px;'>
            <li>Complete your profile and add your social links.</li>
            <li>Upload your first piece of content to your portfolio.</li>
            <li>Start sharing your studio link to receive tips from your audience.</li>
        </ul>
        <br>
        <a href='{$frontend_url}/login' style='display: inline-block; padding: 10px 20px; background-color: #0f172a; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;'>Go to Dashboard</a>
    ";

    // We don't check for failure here because the user is already verified in the DB. 
    // If the welcome email fails, it shouldn't stop them from logging in.
    send_studio_alert($user['email'], $user['name'], $subject, $body);

    http_response_code(200);
    echo json_encode(["message" => "Email verified successfully! You can now log in."]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database error during verification."]);
}
?>