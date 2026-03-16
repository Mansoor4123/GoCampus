package main

import (
	"fmt"
	"log"
	"net/http"

	"go-campus/internal/handlers"
	"go-campus/internal/middleware"
	"go-campus/internal/storage"
)

func main() {
	fmt.Println("Go Campus v1.0.0 - Campus Management System API")
	fmt.Println("================================================")

	// Initialize file-based storage and seed default data
	dataPath := "./data"
	storage.SeedData(dataPath)

	fileStore := storage.NewFileStore(dataPath)
	userStore := storage.NewUserStore(fileStore)
	subjectStore := storage.NewSubjectStore(fileStore)
	attendanceStore := storage.NewAttendanceStore(fileStore)
	notesStore := storage.NewNotesStore(fileStore)
	marksStore := storage.NewMarksStore(fileStore)
	announcementStore := storage.NewAnnouncementStore(fileStore)

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(userStore)
	subjectHandler := handlers.NewSubjectHandler(subjectStore)
	attendanceHandler := handlers.NewAttendanceHandler(attendanceStore, subjectStore, userStore)
	notesHandler := handlers.NewNotesHandler(notesStore, subjectStore)
	marksHandler := handlers.NewMarksHandler(marksStore, subjectStore)
	announcementHandler := handlers.NewAnnouncementHandler(announcementStore, userStore)
	statsHandler := handlers.NewStatsHandler(userStore, subjectStore, attendanceStore, marksStore, announcementStore, notesStore)

	// Setup routes
	mux := http.NewServeMux()

	// Public routes
	mux.HandleFunc("/api/login", authHandler.Login)
	mux.HandleFunc("/api/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"status":"ok","service":"go-campus"}`))
	})

	// Protected routes (any authenticated user)
	mux.Handle("/api/profile", middleware.AuthMiddleware(http.HandlerFunc(authHandler.GetProfile)))
	mux.Handle("/api/subjects", middleware.AuthMiddleware(http.HandlerFunc(subjectHandler.HandleSubjects)))
	mux.Handle("/api/subjects/", middleware.AuthMiddleware(http.HandlerFunc(subjectHandler.HandleSubjects)))
	mux.Handle("/api/notes", middleware.AuthMiddleware(http.HandlerFunc(notesHandler.HandleNotes)))
	mux.Handle("/api/announcements", middleware.AuthMiddleware(http.HandlerFunc(announcementHandler.HandleAnnouncements)))
	mux.Handle("/api/marks", middleware.AuthMiddleware(http.HandlerFunc(marksHandler.HandleMarks)))

	// Teacher-only routes
	mux.Handle("/api/attendance", middleware.AuthMiddleware(
		middleware.RoleMiddleware("teacher", http.HandlerFunc(attendanceHandler.HandleAttendance)),
	))
	mux.Handle("/api/students", middleware.AuthMiddleware(
		middleware.RoleMiddleware("teacher", http.HandlerFunc(attendanceHandler.HandleStudents)),
	))
	mux.Handle("/api/stats", middleware.AuthMiddleware(
		middleware.RoleMiddleware("teacher", http.HandlerFunc(statsHandler.HandleStats)),
	))

	// Student-only routes
	mux.Handle("/api/my/attendance", middleware.AuthMiddleware(
		middleware.RoleMiddleware("student", http.HandlerFunc(attendanceHandler.HandleStudentAttendance)),
	))
	mux.Handle("/api/my/marks", middleware.AuthMiddleware(
		middleware.RoleMiddleware("student", http.HandlerFunc(marksHandler.HandleStudentMarks)),
	))

	// Serve Static Uploads
	fs := http.FileServer(http.Dir("./uploads"))
	mux.Handle("/uploads/", http.StripPrefix("/uploads/", fs))

	// Apply global middleware
	handler := middleware.CORSMiddleware(middleware.LoggingMiddleware(mux))

	// Start server
	port := ":8080"
	fmt.Printf("\nServer running on http://localhost%s\n\n", port)

	if err := http.ListenAndServe(port, handler); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
