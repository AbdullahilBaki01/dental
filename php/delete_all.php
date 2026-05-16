<?php
// =============================================
// delete_all.php — Delete ALL Appointments
// AbrarActive Dental
// =============================================

include 'db.php';

$sql = "DELETE FROM appointments";

if ($conn->query($sql)) {
    // Auto increment reset করো যাতে নতুন id 1 থেকে শুরু হয়
    $conn->query("ALTER TABLE appointments AUTO_INCREMENT = 1");
    echo json_encode([
        "success" => true,
        "message" => "All appointments deleted.",
        "deleted" => $conn->affected_rows
    ]);
} else {
    echo json_encode(["success" => false, "message" => "Failed: " . $conn->error]);
}

$conn->close();
?>