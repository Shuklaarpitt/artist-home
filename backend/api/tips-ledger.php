<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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
$view = isset($_GET['view']) ? $_GET['view'] : 'supporter';

try {
    $isAdmin = (isset($decodedToken['role']) && $decodedToken['role'] === 'admin');
    
    $sql = "
        SELECT t.id, t.amount, t.status, t.created_at,
               sender.name AS sender_name,
               receiver.name AS receiver_name,
               c.title AS content_title
        FROM tips t
        JOIN users sender ON t.sender_id = sender.id
        JOIN users receiver ON t.receiver_id = receiver.id
        JOIN content c ON t.content_id = c.id
        WHERE t.status IN ('success', 'successful')
    ";
    
    $params = [];

    if ($view === 'admin') {
        if (!$isAdmin) {
            http_response_code(403);
            echo json_encode(["error" => "Forbidden. Admin access required."]);
            exit();
        }
    } elseif ($view === 'creator') {
        $sql .= " AND t.receiver_id = :user_id";
        $params['user_id'] = $current_user_id;
    } else {
        $sql .= " AND t.sender_id = :user_id";
        $params['user_id'] = $current_user_id;
    }

    $sql .= " ORDER BY t.created_at DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute($params);
    $ledger = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode([
        "is_admin" => $isAdmin,
        "transactions" => $ledger
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database error: " . $e->getMessage()]);
}
?>