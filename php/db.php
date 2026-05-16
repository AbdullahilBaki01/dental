<?php
// =============================================
// db.php — Database Connection
// AbrarActive Dental
// =============================================

$host = "localhost";
$user = "root";
$pass = "";           // XAMPP-এ সাধারণত password খালি থাকে
$db   = "dental_db";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode([
        "success" => false,
        "message" => "Database connection failed: " . $conn->connect_error
    ]));
}

$conn->set_charset("utf8mb4");

// সব PHP file থেকে JSON response পাঠানোর জন্য header
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");
?>