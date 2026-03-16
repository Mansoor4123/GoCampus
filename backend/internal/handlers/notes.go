package handlers

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"go-campus/internal/middleware"
	"go-campus/internal/models"
	"go-campus/internal/storage"
)

// NotesHandler manages notes upload and retrieval.
type NotesHandler struct {
	notesStore   *storage.NotesStore
	subjectStore *storage.SubjectStore
}

func NewNotesHandler(notesStore *storage.NotesStore, subjectStore *storage.SubjectStore) *NotesHandler {
	return &NotesHandler{notesStore: notesStore, subjectStore: subjectStore}
}

func (h *NotesHandler) HandleNotes(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		h.getAll(w, r)
	case http.MethodPost:
		h.create(w, r)
	default:
		writeJSON(w, http.StatusMethodNotAllowed, models.APIResponse{Success: false, Error: "method not allowed"})
	}
}

func (h *NotesHandler) getAll(w http.ResponseWriter, r *http.Request) {
	subjectID := r.URL.Query().Get("subjectId")
	var notes []models.Note
	var err error

	if subjectID != "" {
		notes, err = h.notesStore.GetBySubject(subjectID)
	} else {
		notes, err = h.notesStore.GetAll()
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to load notes"})
		return
	}
	if notes == nil {
		notes = []models.Note{}
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: notes})
}

func (h *NotesHandler) create(w http.ResponseWriter, r *http.Request) {
	err := r.ParseMultipartForm(10 << 20) // 10 MB limit
	if err != nil {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "file size too large or invalid multipart form"})
		return
	}

	title := r.FormValue("title")
	subjectID := r.FormValue("subjectId")
	content := r.FormValue("content")

	if title == "" || subjectID == "" {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "title and subjectId are required"})
		return
	}

	note := models.Note{
		Title:     title,
		SubjectID: subjectID,
		Content:   content,
	}

	file, header, err := r.FormFile("file")
	if err == nil {
		defer file.Close()
		
		// Ensure uploads directory exists
		uploadsDir := "./uploads"
		if err := os.MkdirAll(uploadsDir, 0755); err != nil {
			writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to create uploads directory"})
			return
		}

		// Create a unique filename
		fileName := fmt.Sprintf("%d_%s", time.Now().Unix(), header.Filename)
		filePath := filepath.Join(uploadsDir, fileName)

		dst, err := os.Create(filePath)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to save file"})
			return
		}
		defer dst.Close()

		if _, err := io.Copy(dst, file); err != nil {
			writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to write file"})
			return
		}

		note.FileName = header.Filename
		note.FileURL = "/uploads/" + fileName
	} else if err != http.ErrMissingFile {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "error parsing uploaded file"})
		return
	}

	teacherID := r.Context().Value(middleware.UserIDKey).(string)
	note.TeacherID = teacherID
	note.ID = fmt.Sprintf("NOTE%d", nextID())

	if err := h.notesStore.Create(note); err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to create note"})
		return
	}
	writeJSON(w, http.StatusCreated, models.APIResponse{Success: true, Data: note, Message: "note created"})
}
