package handlers

import (
	"net/http"

	"go-campus/internal/models"
	"go-campus/internal/services"
	"go-campus/internal/storage"
)

// StatsHandler provides aggregate class statistics.
type StatsHandler struct {
	service           *services.StatsService
	userStore         *storage.UserStore
	subjectStore      *storage.SubjectStore
	attendanceStore   *storage.AttendanceStore
	marksStore        *storage.MarksStore
	announcementStore *storage.AnnouncementStore
	notesStore        *storage.NotesStore
}

func NewStatsHandler(
	userStore *storage.UserStore,
	subjectStore *storage.SubjectStore,
	attendanceStore *storage.AttendanceStore,
	marksStore *storage.MarksStore,
	announcementStore *storage.AnnouncementStore,
	notesStore *storage.NotesStore,
) *StatsHandler {
	return &StatsHandler{
		service:           services.NewStatsService(),
		userStore:         userStore,
		subjectStore:      subjectStore,
		attendanceStore:   attendanceStore,
		marksStore:        marksStore,
		announcementStore: announcementStore,
		notesStore:        notesStore,
	}
}

func (h *StatsHandler) HandleStats(w http.ResponseWriter, r *http.Request) {
	stats := h.service.GetClassStats(
		h.userStore,
		h.subjectStore,
		h.attendanceStore,
		h.marksStore,
		h.announcementStore,
		h.notesStore,
	)
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: stats})
}
