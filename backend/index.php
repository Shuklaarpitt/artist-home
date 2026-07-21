<?php
// --- MASTER CORS SECURITY BLOCK ---
header("Access-Control-Allow-Origin: *"); 
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS"); 
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

// Instantly approve the browser's security pre-check before routing
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 0. Bypassing the router for physical files (like images)
$request_file = __DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (is_file($request_file)) {
    return false; // Tells the PHP built-in server to just serve the file directly
}

// 1. Global CORS Headers (Allows your Vite dev server to talk to PHP)
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// 2. Handle Preflight (OPTIONS) Requests immediately
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 3. Simple API Router
$request = $_SERVER['REQUEST_URI'];
$path = parse_url($request, PHP_URL_PATH);
$path = str_replace('/api', '', $path); // Strip /api from the URL

// Route the request to the correct file
switch ($path) {
    case '/auth/login':
    case '/auth/register':
        require __DIR__ . '/api/auth.php';
        break;
    case '/feed':
        require __DIR__ . '/api/feed.php';
        break;
    case '/upload':
        require __DIR__ . '/api/upload.php';
        break;
    case '/content':
        require __DIR__ . '/api/content.php';
        break;
    case '/dashboard':
        require __DIR__ . '/api/dashboard.php';
        break;
    case '/delete':
        require __DIR__ . '/api/delete.php';
        break;
    case '/update':
        require __DIR__ . '/api/update.php';
        break;
    case '/creator':
        require __DIR__ . '/api/creator.php';
        break;
    case '/like':
        require __DIR__ . '/api/like.php';
        break;
    case '/comment':
        require __DIR__ . '/api/comment.php';
        break;
    case '/tip':
        require __DIR__ . '/api/tip.php';
        break;
    case '/tips-ledger':
        require __DIR__ . '/api/tips-ledger.php';
        break;
    case '/update-profile':
        require __DIR__ . '/api/update-profile.php';
        break;
    case '/creator-profile':
        require __DIR__ . '/api/creator-profile.php';
        break;    
    default:
        http_response_code(404);
        echo json_encode(["error" => "Endpoint not found"]);
        break;
}
?>