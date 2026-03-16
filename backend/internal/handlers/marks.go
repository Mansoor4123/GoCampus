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

// MarksHandler manages marks entry and retrieval.
type MarksHandler struct {
	marksStore   *storage.MarksStore
	subjectStore *storage.SubjectStore
	gradeService *services.GradeService
}

func NewMarksHandler(marksStore *storage.MarksStore, subjectStore *storage.SubjectStore) *MarksHandler {
	return &MarksHandler{
		marksStore:   marksStore,
		subjectStore: subjectStore,
		gradeService: services.NewGradeService(),
	}
}

func (h *MarksHandler) HandleMarks(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		h.get(w, r)
	case http.MethodPost:
		h.upsert(w, r)
	default:
		writeJSON(w, http.StatusMethodNotAllowed, models.APIResponse{Success: false, Error: "method not allowed"})
	}
}

// HandleStudentMarks returns marks for the logged-in student.
func (h *MarksHandler) HandleStudentMarks(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value(middleware.UserIDKey).(string)
	marks, err := h.marksStore.GetByStudent(userID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to load marks"})
		return
	}
	withGrades := h.gradeService.GetMarksWithGrades(marks, h.subjectStore)
	if withGrades == nil {
		withGrades = []models.MarkWithGrade{}
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: withGrades})
}

func (h *MarksHandler) get(w http.ResponseWriter, r *http.Request) {
	subjectID := r.URL.Query().Get("subjectId")
	studentID := r.URL.Query().Get("studentId")

	var marks []models.Mark
	var err error

	if subjectID != "" {
		marks, err = h.marksStore.GetBySubject(subjectID)
	} else if studentID != "" {
		marks, err = h.marksStore.GetByStudent(studentID)
	} else {
		marks, err = h.marksStore.GetAll()
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to load marks"})
		return
	}
	withGrades := h.gradeService.GetMarksWithGrades(marks, h.subjectStore)
	if withGrades == nil {
		withGrades = []models.MarkWithGrade{}
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: withGrades})
}

func (h *MarksHandler) upsert(w http.ResponseWriter, r *http.Request) {
	var mark models.Mark
	if err := json.NewDecoder(r.Body).Decode(&mark); err != nil {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "invalid request body"})
		return
	}

	if mark.SubjectID == "" || mark.StudentID == "" || mark.ExamType == "" {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "subjectId, studentId, and examType are required"})
		return
	}

	teacherID := r.Context().Value(middleware.UserIDKey).(string)
	mark.TeacherID = teacherID
	if mark.ID == "" {
		mark.ID = fmt.Sprintf("M%d", nextID())
	}

	if err := h.marksStore.Upsert(mark); err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to save marks"})
		return
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: mark, Message: "marks saved"})
}
