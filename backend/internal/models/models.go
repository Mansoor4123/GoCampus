package models

import "time"

// Role defines user types in the system.
type Role string

const (
	RoleTeacher Role = "teacher"
	RoleStudent Role = "student"
)

// User represents a registered user (teacher or student).
type User struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password,omitempty"`
	Role     Role   `json:"role"`
}

// LoginRequest is the request body for authentication.
type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// LoginResponse is returned on successful authentication.
type LoginResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

// Subject represents an academic subject.
type Subject struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Code      string `json:"code"`
	TeacherID string `json:"teacherId"`
}

// AttendanceRecord stores a single attendance entry.
type AttendanceRecord struct {
	ID        string `json:"id"`
	SubjectID string `json:"subjectId"`
	StudentID string `json:"studentId"`
	Date      string `json:"date"`
	Status    string `json:"status"`
	MarkedBy  string `json:"markedBy"`
}

// AttendanceSummary is a computed summary per subject.
type AttendanceSummary struct {
	SubjectID   string  `json:"subjectId"`
	SubjectName string  `json:"subjectName"`
	Total       int     `json:"total"`
	Present     int     `json:"present"`
	Absent      int     `json:"absent"`
	Percentage  float64 `json:"percentage"`
}

// Note represents uploaded study material.
type Note struct {
	ID        string    `json:"id"`
	SubjectID string    `json:"subjectId"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	FileName  string    `json:"fileName"`
	FileURL   string    `json:"fileUrl"`
	TeacherID string    `json:"teacherId"`
	CreatedAt time.Time `json:"createdAt"`
}

// Mark stores a score entry for an exam.
type Mark struct {
	ID        string  `json:"id"`
	SubjectID string  `json:"subjectId"`
	StudentID string  `json:"studentId"`
	ExamType  string  `json:"examType"`
	Score     float64 `json:"score"`
	MaxScore  float64 `json:"maxScore"`
	TeacherID string  `json:"teacherId"`
}

// MarkWithGrade extends Mark with computed grade info.
type MarkWithGrade struct {
	Mark
	SubjectName string  `json:"subjectName"`
	Grade       string  `json:"grade"`
	Percentage  float64 `json:"percentage"`
}

// Announcement is a teacher-posted notice.
type Announcement struct {
	ID        string    `json:"id"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	TeacherID string    `json:"teacherId"`
	Author    string    `json:"author"`
	CreatedAt time.Time `json:"createdAt"`
}

// ClassStats holds aggregate statistics for the teacher dashboard.
type ClassStats struct {
	TotalStudents int     `json:"totalStudents"`
	TotalSubjects int     `json:"totalSubjects"`
	AvgAttendance float64 `json:"avgAttendance"`
	AvgMarks      float64 `json:"avgMarks"`
	Announcements int     `json:"announcements"`
	TotalNotes    int     `json:"totalNotes"`
}

// APIResponse is the standard wrapper for all API responses.
type APIResponse struct {
	Success bool        `json:"success"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
}
