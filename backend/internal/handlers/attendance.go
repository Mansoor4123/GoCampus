package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"

	"go-campus/internal/middleware"
	"go-campus/internal/models"
	"go-campus/internal/services"
	"go-campus/internal/storage"
)

// AttendanceHandler manages attendance marking and viewing.
type AttendanceHandler struct {
	attendanceStore *storage.AttendanceStore
	subjectStore    *storage.SubjectStore
	userStore       *storage.UserStore
	service         *services.AttendanceService
}

func NewAttendanceHandler(
	attendanceStore *storage.AttendanceStore,
	subjectStore *storage.SubjectStore,
	userStore *storage.UserStore,
) *AttendanceHandler {
	return &AttendanceHandler{
		attendanceStore: attendanceStore,
		subjectStore:    subjectStore,
		userStore:       userStore,
		service:         services.NewAttendanceService(),
	}
}

func (h *AttendanceHandler) HandleAttendance(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		h.get(w, r)
	case http.MethodPost:
		h.mark(w, r)
	default:
		writeJSON(w, http.StatusMethodNotAllowed, models.APIResponse{Success: false, Error: "method not allowed"})
	}
}

// HandleStudentAttendance returns attendance for the logged-in student.
func (h *AttendanceHandler) HandleStudentAttendance(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value(middleware.UserIDKey).(string)
	records, err := h.attendanceStore.GetByStudent(userID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to load attendance"})
		return
	}
	if records == nil {
		records = []models.AttendanceRecord{}
	}
	summary := h.service.GetSummary(records, h.subjectStore)
	if summary == nil {
		summary = []models.AttendanceSummary{}
	}
	writeJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data: map[string]interface{}{
			"records": records,
			"summary": summary,
		},
	})
}

func (h *AttendanceHandler) get(w http.ResponseWriter, r *http.Request) {
	subjectID := r.URL.Query().Get("subjectId")
	var records []models.AttendanceRecord
	var err error

	if subjectID != "" {
		records, err = h.attendanceStore.GetBySubject(subjectID)
	} else {
		records, err = h.attendanceStore.GetAll()
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to load attendance"})
		return
	}
	if records == nil {
		records = []models.AttendanceRecord{}
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: records})
}

// MarkAttendanceRequest is the request body for marking attendance.
type MarkAttendanceRequest struct {
	SubjectID string                  `json:"subjectId"`
	Date      string                  `json:"date"`
	Records   []AttendanceRecordInput `json:"records"`
}

type AttendanceRecordInput struct {
	StudentID string `json:"studentId"`
	Status    string `json:"status"`
}

func (h *AttendanceHandler) mark(w http.ResponseWriter, r *http.Request) {
	var req MarkAttendanceRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "invalid request body"})
		return
	}

	if req.SubjectID == "" || req.Date == "" || len(req.Records) == 0 {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "subjectId, date, and records are required"})
		return
	}

	teacherID := r.Context().Value(middleware.UserIDKey).(string)

	var records []models.AttendanceRecord
	for _, rec := range req.Records {
		records = append(records, models.AttendanceRecord{
			ID:        fmt.Sprintf("ATT%d", nextID()),
			SubjectID: req.SubjectID,
			StudentID: rec.StudentID,
			Date:      req.Date,
			Status:    rec.Status,
			MarkedBy:  teacherID,
		})
	}

	if err := h.attendanceStore.MarkAttendance(records); err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to mark attendance"})
		return
	}

	// Background goroutine for notification logging
	go func(count int) {
		fmt.Printf("  [notification] Attendance marked for %d students\n", count)
	}(len(records))

	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Message: "attendance marked successfully"})
}

// HandleStudents returns a list of all students (teacher-only).
func (h *AttendanceHandler) HandleStudents(w http.ResponseWriter, r *http.Request) {
	students, err := h.userStore.GetStudents()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to load students"})
		return
	}
	var safe []models.User
	for _, s := range students {
		s.Password = ""
		safe = append(safe, s)
	}
	if safe == nil {
		safe = []models.User{}
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: safe})
}
