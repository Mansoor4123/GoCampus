package storage

import (
	"log"

	"go-campus/internal/models"
)

// SeedData populates the data directory with default users & sample data.
func SeedData(basePath string) {
	store := NewFileStore(basePath)

	// Seed Users
	userStore := NewUserStore(store)
	users, _ := userStore.GetAll()
	if len(users) == 0 {
		defaultUsers := []models.User{
			{ID: "T001", Name: "Dr. Sarah Khan", Email: "sarah@campus.edu", Password: HashPassword("teacher123"), Role: models.RoleTeacher},
			{ID: "T002", Name: "Prof. Ahmed Ali", Email: "ahmed@campus.edu", Password: HashPassword("teacher123"), Role: models.RoleTeacher},
			{ID: "S001", Name: "Mansoor Ahmad", Email: "mansoor@campus.edu", Password: HashPassword("student123"), Role: models.RoleStudent},
			{ID: "S002", Name: "Ayesha Siddiqui", Email: "ayesha@campus.edu", Password: HashPassword("student123"), Role: models.RoleStudent},
			{ID: "S003", Name: "Bilal Hassan", Email: "bilal@campus.edu", Password: HashPassword("student123"), Role: models.RoleStudent},
			{ID: "S004", Name: "Fatima Noor", Email: "fatima@campus.edu", Password: HashPassword("student123"), Role: models.RoleStudent},
			{ID: "S005", Name: "Zain Malik", Email: "zain@campus.edu", Password: HashPassword("student123"), Role: models.RoleStudent},
		}
		if err := userStore.Save(defaultUsers); err != nil {
			log.Printf("Warning: failed to seed users: %v", err)
		} else {
			log.Println("Seeded default users")
		}
	}

	// Seed Subjects
	subjectStore := NewSubjectStore(store)
	subjects, _ := subjectStore.GetAll()
	if len(subjects) == 0 {
		defaults := []models.Subject{
			{ID: "SUB001", Name: "Data Structures & Algorithms", Code: "CS201", TeacherID: "T001"},
			{ID: "SUB002", Name: "Operating Systems", Code: "CS301", TeacherID: "T001"},
			{ID: "SUB003", Name: "Database Management", Code: "CS302", TeacherID: "T002"},
			{ID: "SUB004", Name: "Software Engineering", Code: "CS401", TeacherID: "T002"},
		}
		for _, s := range defaults {
			subjectStore.Create(s)
		}
		log.Println("Seeded default subjects")
	}

	// Seed Attendance
	attendanceStore := NewAttendanceStore(store)
	attendance, _ := attendanceStore.GetAll()
	if len(attendance) == 0 {
		records := []models.AttendanceRecord{
			{ID: "ATT001", SubjectID: "SUB001", StudentID: "S001", Date: "2026-02-10", Status: "present", MarkedBy: "T001"},
			{ID: "ATT002", SubjectID: "SUB001", StudentID: "S002", Date: "2026-02-10", Status: "present", MarkedBy: "T001"},
			{ID: "ATT003", SubjectID: "SUB001", StudentID: "S003", Date: "2026-02-10", Status: "absent", MarkedBy: "T001"},
			{ID: "ATT004", SubjectID: "SUB001", StudentID: "S001", Date: "2026-02-11", Status: "present", MarkedBy: "T001"},
			{ID: "ATT005", SubjectID: "SUB001", StudentID: "S002", Date: "2026-02-11", Status: "absent", MarkedBy: "T001"},
			{ID: "ATT006", SubjectID: "SUB001", StudentID: "S003", Date: "2026-02-11", Status: "present", MarkedBy: "T001"},
			{ID: "ATT007", SubjectID: "SUB002", StudentID: "S001", Date: "2026-02-10", Status: "present", MarkedBy: "T001"},
			{ID: "ATT008", SubjectID: "SUB002", StudentID: "S002", Date: "2026-02-10", Status: "present", MarkedBy: "T001"},
			{ID: "ATT009", SubjectID: "SUB003", StudentID: "S001", Date: "2026-02-12", Status: "present", MarkedBy: "T002"},
			{ID: "ATT010", SubjectID: "SUB003", StudentID: "S002", Date: "2026-02-12", Status: "absent", MarkedBy: "T002"},
		}
		attendanceStore.MarkAttendance(records)
		log.Println("Seeded sample attendance")
	}

	// Seed Marks
	marksStore := NewMarksStore(store)
	marks, _ := marksStore.GetAll()
	if len(marks) == 0 {
		defaults := []models.Mark{
			{ID: "M001", SubjectID: "SUB001", StudentID: "S001", ExamType: "midterm", Score: 85, MaxScore: 100, TeacherID: "T001"},
			{ID: "M002", SubjectID: "SUB001", StudentID: "S002", ExamType: "midterm", Score: 72, MaxScore: 100, TeacherID: "T001"},
			{ID: "M003", SubjectID: "SUB001", StudentID: "S003", ExamType: "midterm", Score: 91, MaxScore: 100, TeacherID: "T001"},
			{ID: "M004", SubjectID: "SUB002", StudentID: "S001", ExamType: "quiz", Score: 18, MaxScore: 20, TeacherID: "T001"},
			{ID: "M005", SubjectID: "SUB003", StudentID: "S001", ExamType: "assignment", Score: 45, MaxScore: 50, TeacherID: "T002"},
			{ID: "M006", SubjectID: "SUB001", StudentID: "S001", ExamType: "final", Score: 78, MaxScore: 100, TeacherID: "T001"},
		}
		for _, m := range defaults {
			marksStore.Upsert(m)
		}
		log.Println("Seeded sample marks")
	}

	// Seed Announcements
	announcementStore := NewAnnouncementStore(store)
	announcements, _ := announcementStore.GetAll()
	if len(announcements) == 0 {
		announcementStore.Create(models.Announcement{
			ID: "ANN001", Title: "Welcome to Spring 2026",
			Content: "Classes begin on February 9th. Please check your schedules and ensure all prerequisites are met.", TeacherID: "T001", Author: "Dr. Sarah Khan",
		})
		announcementStore.Create(models.Announcement{
			ID: "ANN002", Title: "Mid-Term Schedule Released",
			Content: "Mid-term examinations will be held from March 15-20. Detailed timetable is available on the notice board.", TeacherID: "T002", Author: "Prof. Ahmed Ali",
		})
		log.Println("Seeded sample announcements")
	}
}
