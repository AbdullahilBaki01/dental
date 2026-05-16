<?php
// =============================================
// login.php — Admin Login Check
// AbrarActive Dental
// =============================================

include 'db.php';

// POST data পড়ো
$data     = json_decode(file_get_contents("php://input"), true);
$email    = isset($data['email'])    ? trim($data['email'])    : '';
$password = isset($data['password']) ? $data['password']       : '';

if (empty($email) || empty($password)) {
    echo json_encode(["success" => false, "message" => "Email এবং password দিতে হবে।"]);
    exit;
}

// Hardcoded credentials (simple, secure enough for single-admin use)
$valid_email    = 'admin@abrardental.com';
$valid_password = 'Dental@2026';

if ($email === $valid_email && $password === $valid_password) {
    echo json_encode([
        "success" => true,
        "message" => "Login successful",
        "email"   => $email
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password. Please try again."
    ]);
}

$conn->close();
?>