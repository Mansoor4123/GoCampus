package models

import (
	"encoding/json"
	"testing"
	"time"
)

// ─── User Marshal / Unmarshal ───────────────────────────────────────────────────

func TestUser_MarshalJSON(t *testing.T) {
	user := User{
		ID:       "S001",
		Name:     "Ali Khan",
		Email:    "ali@campus.com",
		Password: "secret",
		Role:     RoleStudent,
	}

	data, err := json.Marshal(user)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var raw map[string]interface{}
	if err := json.Unmarshal(data, &raw); err != nil {
		t.Fatalf("Unmarshal to map failed: %v", err)
	}

	if raw["id"] != "S001" {
		t.Errorf("Expected id S001, got %v", raw["id"])
	}
	if raw["name"] != "Ali Khan" {
		t.Errorf("Expected name Ali Khan, got %v", raw["name"])
	}
	if raw["email"] != "ali@campus.com" {
		t.Errorf("Expected email ali@campus.com, got %v", raw["email"])
	}
	if raw["role"] != "student" {
		t.Errorf("Expected role student, got %v", raw["role"])
	}
}

func TestUser_UnmarshalJSON(t *testing.T) {
	jsonStr := `{"id":"T001","name":"Dr. Sarah","email":"sarah@campus.com","password":"hashed","role":"teacher"}`

	var user User
	if err := json.Unmarshal([]byte(jsonStr), &user); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if user.ID != "T001" {
		t.Errorf("Expected ID T001, got %s", user.ID)
	}
	if user.Name != "Dr. Sarah" {
		t.Errorf("Expected Name Dr. Sarah, got %s", user.Name)
	}
	if user.Email != "sarah@campus.com" {
		t.Errorf("Expected Email sarah@campus.com, got %s", user.Email)
	}
	if user.Role != RoleTeacher {
		t.Errorf("Expected Role teacher, got %s", user.Role)
	}
}

func TestUser_OmitEmptyPassword(t *testing.T) {
	user := User{
		ID:   "S001",
		Name: "Ali",
		Role: RoleStudent,
	}

	data, err := json.Marshal(user)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var raw map[string]interface{}
	json.Unmarshal(data, &raw)

	if _, exists := raw["password"]; exists {
		t.Error("Expected password field to be omitted when empty")
	}
}

func TestUser_UnmarshalInvalidJSON(t *testing.T) {
	invalidJSON := `{"id": 123, "name":}`
	var user User
	err := json.Unmarshal([]byte(invalidJSON), &user)
	if err == nil {
		t.Error("Expected error when unmarshalling invalid JSON, got nil")
	}
}

// ─── Subject Marshal / Unmarshal ────────────────────────────────────────────────

func TestSubject_MarshalJSON(t *testing.T) {
	subject := Subject{
		ID:        "SUB001",
		Name:      "Mathematics",
		Code:      "MATH101",
		TeacherID: "T001",
	}

	data, err := json.Marshal(subject)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded Subject
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.ID != subject.ID {
		t.Errorf("Expected ID %s, got %s", subject.ID, decoded.ID)
	}
	if decoded.Name != subject.Name {
		t.Errorf("Expected Name %s, got %s", subject.Name, decoded.Name)
	}
	if decoded.Code != subject.Code {
		t.Errorf("Expected Code %s, got %s", subject.Code, decoded.Code)
	}
	if decoded.TeacherID != subject.TeacherID {
		t.Errorf("Expected TeacherID %s, got %s", subject.TeacherID, decoded.TeacherID)
	}
}

func TestSubject_UnmarshalJSON(t *testing.T) {
	jsonStr := `{"id":"SUB002","name":"Physics","code":"PHY201","teacherId":"T002"}`

	var subject Subject
	if err := json.Unmarshal([]byte(jsonStr), &subject); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if subject.ID != "SUB002" {
		t.Errorf("Expected ID SUB002, got %s", subject.ID)
	}
	if subject.Code != "PHY201" {
		t.Errorf("Expected Code PHY201, got %s", subject.Code)
	}
}

// ─── AttendanceRecord Marshal / Unmarshal ───────────────────────────────────────

func TestAttendanceRecord_MarshalJSON(t *testing.T) {
	record := AttendanceRecord{
		ID:        "ATT001",
		SubjectID: "SUB001",
		StudentID: "S001",
		Date:      "2026-02-27",
		Status:    "present",
		MarkedBy:  "T001",
	}

	data, err := json.Marshal(record)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded AttendanceRecord
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded != record {
		t.Errorf("Round-trip mismatch: got %+v, want %+v", decoded, record)
	}
}

func TestAttendanceRecord_UnmarshalJSON(t *testing.T) {
	jsonStr := `{"id":"ATT002","subjectId":"SUB001","studentId":"S002","date":"2026-02-27","status":"absent","markedBy":"T001"}`

	var record AttendanceRecord
	if err := json.Unmarshal([]byte(jsonStr), &record); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if record.Status != "absent" {
		t.Errorf("Expected Status absent, got %s", record.Status)
	}
	if record.StudentID != "S002" {
		t.Errorf("Expected StudentID S002, got %s", record.StudentID)
	}
}

// ─── Mark Marshal / Unmarshal ───────────────────────────────────────────────────

func TestMark_MarshalJSON(t *testing.T) {
	mark := Mark{
		ID:        "M001",
		SubjectID: "SUB001",
		StudentID: "S001",
		ExamType:  "midterm",
		Score:     85.5,
		MaxScore:  100,
		TeacherID: "T001",
	}

	data, err := json.Marshal(mark)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded Mark
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.Score != 85.5 {
		t.Errorf("Expected Score 85.5, got %f", decoded.Score)
	}
	if decoded.MaxScore != 100 {
		t.Errorf("Expected MaxScore 100, got %f", decoded.MaxScore)
	}
	if decoded.ExamType != "midterm" {
		t.Errorf("Expected ExamType midterm, got %s", decoded.ExamType)
	}
}

func TestMark_UnmarshalInvalidScore(t *testing.T) {
	jsonStr := `{"id":"M001","score":"not-a-number"}`
	var mark Mark
	err := json.Unmarshal([]byte(jsonStr), &mark)
	if err == nil {
		t.Error("Expected error when unmarshalling string into float64 score, got nil")
	}
}

// ─── MarkWithGrade Marshal / Unmarshal ──────────────────────────────────────────

func TestMarkWithGrade_MarshalJSON(t *testing.T) {
	mwg := MarkWithGrade{
		Mark: Mark{
			ID:        "M001",
			SubjectID: "SUB001",
			StudentID: "S001",
			ExamType:  "final",
			Score:     92,
			MaxScore:  100,
			TeacherID: "T001",
		},
		SubjectName: "Mathematics",
		Grade:       "A+",
		Percentage:  92.0,
	}

	data, err := json.Marshal(mwg)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var raw map[string]interface{}
	json.Unmarshal(data, &raw)

	if raw["subjectName"] != "Mathematics" {
		t.Errorf("Expected subjectName Mathematics, got %v", raw["subjectName"])
	}
	if raw["grade"] != "A+" {
		t.Errorf("Expected grade A+, got %v", raw["grade"])
	}
	// Embedded Mark fields should be flattened
	if raw["examType"] != "final" {
		t.Errorf("Expected examType final, got %v", raw["examType"])
	}
}

func TestMarkWithGrade_UnmarshalJSON(t *testing.T) {
	jsonStr := `{"id":"M002","subjectId":"SUB002","studentId":"S001","examType":"quiz","score":78,"maxScore":100,"teacherId":"T001","subjectName":"Physics","grade":"B+","percentage":78}`

	var mwg MarkWithGrade
	if err := json.Unmarshal([]byte(jsonStr), &mwg); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if mwg.Grade != "B+" {
		t.Errorf("Expected Grade B+, got %s", mwg.Grade)
	}
	if mwg.Mark.Score != 78 {
		t.Errorf("Expected Score 78, got %f", mwg.Mark.Score)
	}
}

// ─── Note Marshal / Unmarshal ───────────────────────────────────────────────────

func TestNote_MarshalJSON(t *testing.T) {
	createdAt := time.Date(2026, 2, 27, 10, 0, 0, 0, time.UTC)
	note := Note{
		ID:        "N001",
		SubjectID: "SUB001",
		Title:     "Chapter 1 Notes",
		Content:   "Introduction to Calculus",
		FileName:  "ch1.pdf",
		TeacherID: "T001",
		CreatedAt: createdAt,
	}

	data, err := json.Marshal(note)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded Note
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.Title != "Chapter 1 Notes" {
		t.Errorf("Expected Title 'Chapter 1 Notes', got %s", decoded.Title)
	}
	if !decoded.CreatedAt.Equal(createdAt) {
		t.Errorf("Expected CreatedAt %v, got %v", createdAt, decoded.CreatedAt)
	}
}

func TestNote_UnmarshalJSON(t *testing.T) {
	jsonStr := `{"id":"N002","subjectId":"SUB001","title":"Lecture 2","content":"Derivatives","fileName":"lec2.pdf","teacherId":"T001","createdAt":"2026-02-27T14:30:00Z"}`

	var note Note
	if err := json.Unmarshal([]byte(jsonStr), &note); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if note.FileName != "lec2.pdf" {
		t.Errorf("Expected FileName lec2.pdf, got %s", note.FileName)
	}
	if note.CreatedAt.Hour() != 14 {
		t.Errorf("Expected hour 14, got %d", note.CreatedAt.Hour())
	}
}

// ─── Announcement Marshal / Unmarshal ───────────────────────────────────────────

func TestAnnouncement_MarshalJSON(t *testing.T) {
	ann := Announcement{
		ID:        "A001",
		Title:     "Mid-Term Schedule",
		Content:   "Exams start next week",
		TeacherID: "T001",
		Author:    "Dr. Sarah Khan",
		CreatedAt: time.Date(2026, 2, 25, 9, 0, 0, 0, time.UTC),
	}

	data, err := json.Marshal(ann)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded Announcement
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.Title != "Mid-Term Schedule" {
		t.Errorf("Expected Title 'Mid-Term Schedule', got %s", decoded.Title)
	}
	if decoded.Author != "Dr. Sarah Khan" {
		t.Errorf("Expected Author 'Dr. Sarah Khan', got %s", decoded.Author)
	}
}

func TestAnnouncement_UnmarshalInvalidJSON(t *testing.T) {
	invalidJSON := `{"id": "A001", "createdAt": "not-a-date"}`
	var ann Announcement
	err := json.Unmarshal([]byte(invalidJSON), &ann)
	if err == nil {
		t.Error("Expected error for invalid date format, got nil")
	}
}

// ─── LoginRequest Marshal / Unmarshal ───────────────────────────────────────────

func TestLoginRequest_MarshalJSON(t *testing.T) {
	req := LoginRequest{
		Email:    "student@campus.com",
		Password: "mypassword",
	}

	data, err := json.Marshal(req)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded LoginRequest
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.Email != "student@campus.com" {
		t.Errorf("Expected Email student@campus.com, got %s", decoded.Email)
	}
	if decoded.Password != "mypassword" {
		t.Errorf("Expected Password mypassword, got %s", decoded.Password)
	}
}

func TestLoginRequest_UnmarshalJSON(t *testing.T) {
	jsonStr := `{"email":"admin@campus.com","password":"admin123"}`

	var req LoginRequest
	if err := json.Unmarshal([]byte(jsonStr), &req); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if req.Email != "admin@campus.com" {
		t.Errorf("Expected email admin@campus.com, got %s", req.Email)
	}
}

// ─── LoginResponse Marshal / Unmarshal ──────────────────────────────────────────

func TestLoginResponse_MarshalJSON(t *testing.T) {
	resp := LoginResponse{
		Token: "eyJhbGciOiJIUzI1NiJ9.test.token",
		User: User{
			ID:   "S001",
			Name: "Ali Khan",
			Role: RoleStudent,
		},
	}

	data, err := json.Marshal(resp)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded LoginResponse
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.Token != resp.Token {
		t.Errorf("Expected Token %s, got %s", resp.Token, decoded.Token)
	}
	if decoded.User.ID != "S001" {
		t.Errorf("Expected nested User.ID S001, got %s", decoded.User.ID)
	}
}

// ─── AttendanceSummary Marshal / Unmarshal ───────────────────────────────────────

func TestAttendanceSummary_MarshalJSON(t *testing.T) {
	summary := AttendanceSummary{
		SubjectID:   "SUB001",
		SubjectName: "Mathematics",
		Total:       20,
		Present:     18,
		Absent:      2,
		Percentage:  90.0,
	}

	data, err := json.Marshal(summary)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded AttendanceSummary
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.Total != 20 {
		t.Errorf("Expected Total 20, got %d", decoded.Total)
	}
	if decoded.Percentage != 90.0 {
		t.Errorf("Expected Percentage 90.0, got %f", decoded.Percentage)
	}
	if decoded.Absent != 2 {
		t.Errorf("Expected Absent 2, got %d", decoded.Absent)
	}
}

// ─── ClassStats Marshal / Unmarshal ─────────────────────────────────────────────

func TestClassStats_MarshalJSON(t *testing.T) {
	stats := ClassStats{
		TotalStudents: 30,
		TotalSubjects: 5,
		AvgAttendance: 87.5,
		AvgMarks:      76.2,
		Announcements: 3,
		TotalNotes:    12,
	}

	data, err := json.Marshal(stats)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded ClassStats
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.TotalStudents != 30 {
		t.Errorf("Expected TotalStudents 30, got %d", decoded.TotalStudents)
	}
	if decoded.AvgAttendance != 87.5 {
		t.Errorf("Expected AvgAttendance 87.5, got %f", decoded.AvgAttendance)
	}
}

// ─── APIResponse Marshal / Unmarshal ────────────────────────────────────────────

func TestAPIResponse_MarshalSuccess(t *testing.T) {
	resp := APIResponse{
		Success: true,
		Message: "operation completed",
		Data:    map[string]string{"key": "value"},
	}

	data, err := json.Marshal(resp)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var raw map[string]interface{}
	json.Unmarshal(data, &raw)

	if raw["success"] != true {
		t.Errorf("Expected success true, got %v", raw["success"])
	}
	if raw["message"] != "operation completed" {
		t.Errorf("Expected message 'operation completed', got %v", raw["message"])
	}
	// error field should be omitted (omitempty)
	if _, exists := raw["error"]; exists {
		t.Error("Expected error field to be omitted when empty")
	}
}

func TestAPIResponse_MarshalError(t *testing.T) {
	resp := APIResponse{
		Success: false,
		Error:   "something went wrong",
	}

	data, err := json.Marshal(resp)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var raw map[string]interface{}
	json.Unmarshal(data, &raw)

	if raw["success"] != false {
		t.Errorf("Expected success false, got %v", raw["success"])
	}
	if raw["error"] != "something went wrong" {
		t.Errorf("Expected error message, got %v", raw["error"])
	}
	// message should be omitted (omitempty)
	if _, exists := raw["message"]; exists {
		t.Error("Expected message field to be omitted when empty")
	}
	// data should be omitted (omitempty)
	if _, exists := raw["data"]; exists {
		t.Error("Expected data field to be omitted when nil")
	}
}

func TestAPIResponse_UnmarshalJSON(t *testing.T) {
	jsonStr := `{"success":true,"message":"ok","data":{"students":5}}`

	var resp APIResponse
	if err := json.Unmarshal([]byte(jsonStr), &resp); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if !resp.Success {
		t.Error("Expected Success true")
	}
	if resp.Message != "ok" {
		t.Errorf("Expected Message 'ok', got %s", resp.Message)
	}
}

// ─── Round-Trip Tests (Marshal then Unmarshal) ──────────────────────────────────

func TestUser_RoundTrip(t *testing.T) {
	original := User{
		ID:       "S005",
		Name:     "Fatima Zahra",
		Email:    "fatima@campus.com",
		Password: "hashed_pw",
		Role:     RoleStudent,
	}

	data, err := json.Marshal(original)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded User
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded.ID != original.ID || decoded.Name != original.Name ||
		decoded.Email != original.Email || decoded.Role != original.Role {
		t.Errorf("Round-trip mismatch:\n  got:  %+v\n  want: %+v", decoded, original)
	}
}

func TestMark_RoundTrip(t *testing.T) {
	original := Mark{
		ID:        "M010",
		SubjectID: "SUB003",
		StudentID: "S003",
		ExamType:  "final",
		Score:     45.5,
		MaxScore:  50,
		TeacherID: "T002",
	}

	data, err := json.Marshal(original)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded Mark
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if decoded != original {
		t.Errorf("Round-trip mismatch:\n  got:  %+v\n  want: %+v", decoded, original)
	}
}

// ─── Slice Marshal / Unmarshal ──────────────────────────────────────────────────

func TestUserSlice_MarshalUnmarshal(t *testing.T) {
	users := []User{
		{ID: "S001", Name: "Ali", Email: "ali@campus.com", Role: RoleStudent},
		{ID: "T001", Name: "Dr. Khan", Email: "khan@campus.com", Role: RoleTeacher},
	}

	data, err := json.Marshal(users)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var decoded []User
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if len(decoded) != 2 {
		t.Fatalf("Expected 2 users, got %d", len(decoded))
	}
	if decoded[0].Role != RoleStudent {
		t.Errorf("Expected first user role student, got %s", decoded[0].Role)
	}
	if decoded[1].Role != RoleTeacher {
		t.Errorf("Expected second user role teacher, got %s", decoded[1].Role)
	}
}

func TestEmptySlice_MarshalUnmarshal(t *testing.T) {
	var marks []Mark

	data, err := json.Marshal(marks)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	// nil slice marshals to "null"
	if string(data) != "null" {
		t.Errorf("Expected null for nil slice, got %s", string(data))
	}

	// Empty (non-nil) slice should marshal to "[]"
	emptyMarks := []Mark{}
	data2, _ := json.Marshal(emptyMarks)
	if string(data2) != "[]" {
		t.Errorf("Expected [] for empty slice, got %s", string(data2))
	}
}
