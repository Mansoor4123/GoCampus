package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"

	"go-campus/internal/middleware"
	"go-campus/internal/models"
	"go-campus/internal/storage"
)

// AnnouncementHandler manages teacher announcements.
type AnnouncementHandler struct {
	announcementStore *storage.AnnouncementStore
	userStore         *storage.UserStore
}

func NewAnnouncementHandler(announcementStore *storage.AnnouncementStore, userStore *storage.UserStore) *AnnouncementHandler {
	return &AnnouncementHandler{
		announcementStore: announcementStore,
		userStore:         userStore,
	}
}

func (h *AnnouncementHandler) HandleAnnouncements(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		h.getAll(w, r)
	case http.MethodPost:
		h.create(w, r)
	default:
		writeJSON(w, http.StatusMethodNotAllowed, models.APIResponse{Success: false, Error: "method not allowed"})
	}
}

func (h *AnnouncementHandler) getAll(w http.ResponseWriter, r *http.Request) {
	announcements, err := h.announcementStore.GetAll()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to load announcements"})
		return
	}
	if announcements == nil {
		announcements = []models.Announcement{}
	}
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: announcements})
}

func (h *AnnouncementHandler) create(w http.ResponseWriter, r *http.Request) {
	var announcement models.Announcement
	if err := json.NewDecoder(r.Body).Decode(&announcement); err != nil {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "invalid request body"})
		return
	}

	if announcement.Title == "" || announcement.Content == "" {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "title and content are required"})
		return
	}

	teacherID := r.Context().Value(middleware.UserIDKey).(string)
	announcement.TeacherID = teacherID
	announcement.ID = fmt.Sprintf("ANN%d", nextID())

	if user, err := h.userStore.GetByID(teacherID); err == nil {
		announcement.Author = user.Name
	}

	if err := h.announcementStore.Create(announcement); err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to create announcement"})
		return
	}

	// Background goroutine to simulate notification dispatch
	go func(title string) {
		fmt.Printf("  [notification] New announcement: %s\n", title)
	}(announcement.Title)

	writeJSON(w, http.StatusCreated, models.APIResponse{Success: true, Data: announcement, Message: "announcement posted"})
}
