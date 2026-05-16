<?php
// =============================================
// update_status.php — Toggle/Update Status
// AbrarActive Dental
// =============================================

include 'db.php';

$data   = json_decode(file_get_contents("php://input"), true);
$id     = isset($data['id'])     ? intval($data['id'])                          : 0;
$status = isset($data['status']) ? $conn->real_escape_string($data['status'])   : '';

if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid appointment ID."]);
    exit;
}

$allowed_statuses = ['pending', 'completed'];
if (!in_array($status, $allowed_statuses)) {
    echo json_encode(["success" => false, "message" => "Invalid status value."]);
    exit;
}

$sql = "UPDATE appointments SET status='$status' WHERE id=$id";

if ($conn->query($sql)) {
    if ($conn->affected_rows > 0) {
        echo json_encode(["success" => true, "message" => "Status updated to '$status'."]);
    } else {
        echo json_encode(["success" => false, "message" => "Appointment not found."]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Update failed: " . $conn->error]);
}

$conn->close();
?>