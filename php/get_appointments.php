<?php
// =============================================
// get_appointments.php — Fetch All Appointments
// AbrarActive Dental
// =============================================

include 'db.php';

$result = $conn->query(
    "SELECT id, doctor, date, time, name, age, gender, email, phone, status, submitted_at
     FROM appointments
     ORDER BY submitted_at DESC"
);

if (!$result) {
    echo json_encode(["success" => false, "message" => "Query failed: " . $conn->error]);
    exit;
}

$appointments = [];
while ($row = $result->fetch_assoc()) {
    $appointments[] = [
        "id"           => (int) $row['id'],
        "doctor"       => $row['doctor'],
        "date"         => $row['date'],
        "time"         => $row['time'],
        "name"         => $row['name'],
        "age"          => (int) $row['age'],
        "gender"       => $row['gender'],
        "email"        => $row['email'],
        "phone"        => $row['phone'],
        "status"       => $row['status'],
        "submittedAt"  => $row['submitted_at']   // script.js এর সাথে মিলানোর জন্য
    ];
}

echo json_encode($appointments);

$conn->close();
?>