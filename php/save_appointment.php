<?php
// =============================================
// save_appointment.php — New Appointment Save
// AbrarActive Dental
// =============================================

include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

// সব field validate করো — isset() ব্যবহার করো taake string "0" নাও
$required = ['doctor', 'date', 'time', 'name', 'age', 'gender', 'email', 'phone'];
foreach ($required as $field) {
    if (!isset($data[$field]) || $data[$field] === '') {
        echo json_encode(["success" => false, "message" => "Missing field: $field"]);
        exit;
    }
}

$doctor = $conn->real_escape_string(trim($data['doctor']));
$date   = $conn->real_escape_string(trim($data['date']));
$time   = $conn->real_escape_string(trim($data['time']));
$name   = $conn->real_escape_string(trim($data['name']));

// Age numeric validation — intval() আগে is_numeric() চেক করো
if (!is_numeric($data['age'])) {
    echo json_encode(["success" => false, "message" => "Invalid age value. Must be a number."]);
    exit;
}
$age = (int) $data['age'];

$gender = $conn->real_escape_string(trim($data['gender']));
$email  = $conn->real_escape_string(trim($data['email']));
$phone  = $conn->real_escape_string(trim($data['phone']));

// Age validation
if ($age < 0 || $age > 120) {
    echo json_encode(["success" => false, "message" => "Invalid age. Must be between 0 and 120."]);
    exit;
}

// একই doctor, date, time-এ ২টার বেশি appointment আছে কিনা check করো
$check_sql = "SELECT COUNT(*) as cnt FROM appointments 
              WHERE doctor='$doctor' AND date='$date' AND time='$time'";
$check_result = $conn->query($check_sql);
$check_row    = $check_result->fetch_assoc();

if ($check_row['cnt'] >= 2) {
    echo json_encode([
        "success" => false,
        "message" => "Sorry, this time slot is already fully booked. Please select another time."
    ]);
    exit;
}

// Insert appointment
$sql = "INSERT INTO appointments (doctor, date, time, name, age, gender, email, phone, status)
        VALUES ('$doctor', '$date', '$time', '$name', $age, '$gender', '$email', '$phone', 'pending')";

if ($conn->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Appointment saved successfully!",
        "id"      => $conn->insert_id
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Database error: " . $conn->error
    ]);
}

$conn->close();
?>