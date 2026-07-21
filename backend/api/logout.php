<?php
require_once 'config.php';

// Destroy the cookie by setting its expiration date to the past
setcookie("artist_auth_token", "", [
    'expires' => time() - 3600,
    'path' => '/',
    'secure' => false, // Set to true in production
    'httponly' => true,
    'samesite' => 'Lax'
]);

http_response_code(200);
echo json_encode(["message" => "Logged out successfully"]);
?>