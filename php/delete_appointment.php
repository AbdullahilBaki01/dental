<?php
// =============================================
// delete_appointment.php — Delete One Appointment
// AbrarActive Dental
// =============================================

include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);
$id   = isset($data['id']) ? intval($data['id']) : 0;

if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid appointment ID."]);
    exit;
}

$sql = "DELETE FROM appointments WHERE id=$id";

if ($conn->query($sql)) {
    if ($conn->affected_rows > 0) {
        echo json_encode(["success" => true, "message" => "Appointment deleted."]);
    } else {
        echo json_encode(["success" => false, "message" => "Appointment not found."]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Delete failed: " . $conn->error]);
}

$conn->close();
?>