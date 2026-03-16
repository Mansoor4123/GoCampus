package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"

	"go-campus/internal/middleware"
	"go-campus/internal/models"
	"go-campus/internal/storage"
)

// SubjectHandler manages CRUD operations for subjects.
type SubjectHandler struct {
	subjectStore *storage.SubjectStore
}

func NewSubjectHandler(subjectStore *storage.SubjectStore) *SubjectHandler {
	return &SubjectHandler{subjectStore: subjectStore}
}

func (h *SubjectHandler) HandleSubjects(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		h.getAll(w, r)
	case http.MethodPost:
		h.create(w, r)
	case http.MethodDelete:
		h.delete(w, r)
	default:
		writeJSON(w, http.StatusMethodNotAllowed, models.APIResponse{Success: false, Error: "method not allowed"})
	}
}

func (h *SubjectHandler) getAll(w http.ResponseWriter, r *http.Request) {
	subjects, err := h.subjectStore.GetAll()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to load subjects"})
		return
	}
	if subjects == nil {
		subjects = []models.Subject{}
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: subjects})
}

func (h *SubjectHandler) create(w http.ResponseWriter, r *http.Request) {
	var subject models.Subject
	if err := json.NewDecoder(r.Body).Decode(&subject); err != nil {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "invalid request body"})
		return
	}
	if subject.Name == "" || subject.Code == "" {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "name and code are required"})
		return
	}
	teacherID := r.Context().Value(middleware.UserIDKey).(string)
	subject.TeacherID = teacherID
	subject.ID = fmt.Sprintf("SUB%d", nextID())

	if err := h.subjectStore.Create(subject); err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to create subject"})
		return
	}
	writeJSON(w, http.StatusCreated, models.APIResponse{Success: true, Data: subject, Message: "subject created"})
}

func (h *SubjectHandler) delete(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/api/subjects/")
	if id == "" {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "subject ID required"})
		return
	}
	if err := h.subjectStore.Delete(id); err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to delete subject"})
		return
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Message: "subject deleted"})
}
