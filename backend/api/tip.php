<?php
require_once 'config.php';

$keyId = $_ENV['RAZORPAY_KEY'];
$keySecret = $_ENV['RAZORPAY_SECRET'];

$headers = apache_request_headers();
$authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '');
$user_id = null;

if (!empty($authHeader)) {
    $tokenParts = explode(' ', $authHeader);
    $token = $tokenParts[1] ?? '';
    $userData = verify_jwt($token);
    if ($userData && isset($userData['id'])) {
        $user_id = $userData['id'];
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!$user_id) {
        http_response_code(401);
        echo json_encode(["error" => "You must be logged in to tip"]);
        exit();
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $content_id = $data['content_id'] ?? null;
    $receiver_id = $data['receiver_id'] ?? null;
    $amount = 100; 

    if (!$content_id || !$receiver_id) {
        http_response_code(400);
        echo json_encode(["error" => "Content ID and Receiver ID required"]);
        exit();
    }

    $amountInPaise = $amount * 100;

    $ch = curl_init('https://api.razorpay.com/v1/orders');
    curl_setopt($ch, CURLOPT_USERPWD, $keyId . ':' . $keySecret);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
        'amount' => $amountInPaise,
        'currency' => 'INR',
        'receipt' => 'txn_' . time()
    ]));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $razorpayOrder = json_decode($response, true);

    if ($httpCode !== 200 || isset($razorpayOrder['error'])) {
        http_response_code(500);
        echo json_encode(["error" => "Razorpay API Failed: " . ($razorpayOrder['error']['description'] ?? 'Unknown Error')]);
        exit();
    }

    $razorpay_order_id = $razorpayOrder['id'];

    try {
        $stmt = $conn->prepare("INSERT INTO tips (sender_id, receiver_id, content_id, amount, razorpay_order_id, status) VALUES (:sender, :receiver, :content, :amount, :order_id, 'created')");
        $stmt->execute([
            'sender' => $user_id,
            'receiver' => $receiver_id,
            'content' => $content_id,
            'amount' => $amount,
            'order_id' => $razorpay_order_id
        ]);

        http_response_code(200);
        echo json_encode([
            "order_id" => $razorpay_order_id,
            "amount" => $amount,
            "key" => $keyId 
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["error" => "DB Error: " . $e->getMessage()]);
    }
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true);
    $razorpay_order_id = $data['razorpay_order_id'] ?? null;
    $razorpay_payment_id = $data['razorpay_payment_id'] ?? null;
    $razorpay_signature = $data['razorpay_signature'] ?? null;

    if (!$razorpay_order_id || !$razorpay_payment_id || !$razorpay_signature) {
        http_response_code(400);
        echo json_encode(["error" => "Missing payment details from client"]);
        exit();
    }

    $generated_signature = hash_hmac('sha256', $razorpay_order_id . "|" . $razorpay_payment_id, $keySecret);

    if (hash_equals($generated_signature, $razorpay_signature)) {
        $stmt = $conn->prepare("UPDATE tips SET status = 'successful', razorpay_payment_id = :payment_id WHERE razorpay_order_id = :order_id");
        $stmt->execute(['payment_id' => $razorpay_payment_id, 'order_id' => $razorpay_order_id]);

        http_response_code(200);
        echo json_encode(["status" => "success", "message" => "Payment verified and recorded"]);
    } else {
        $stmt = $conn->prepare("UPDATE tips SET status = 'failed' WHERE razorpay_order_id = :order_id");
        $stmt->execute(['order_id' => $razorpay_order_id]);
        
        http_response_code(400);
        echo json_encode(["error" => "Cryptographic signature verification failed"]);
    }
    exit();
}

http_response_code(405);
echo json_encode(["error" => "Method not allowed"]);
?>