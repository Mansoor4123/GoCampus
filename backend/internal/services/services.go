package services

import (
	"go-campus/internal/models"
	"go-campus/internal/storage"
)

// GradeService computes letter grades from percentage scores.
type GradeService struct{}

func NewGradeService() *GradeService {
	return &GradeService{}
}

func (gs *GradeService) CalculateGrade(percentage float64) string {
	switch {
	case percentage >= 90:
		return "A+"
	case percentage >= 85:
		return "A"
	case percentage >= 80:
		return "A-"
	case percentage >= 75:
		return "B+"
	case percentage >= 70:
		return "B"
	case percentage >= 65:
		return "B-"
	case percentage >= 60:
		return "C+"
	case percentage >= 55:
		return "C"
	case percentage >= 50:
		return "D"
	default:
		return "F"
	}
}

func (gs *GradeService) GetMarksWithGrades(marks []models.Mark, subjectStore *storage.SubjectStore) []models.MarkWithGrade {
	var result []models.MarkWithGrade
	for _, m := range marks {
		pct := 0.0
		if m.MaxScore > 0 {
			pct = (m.Score / m.MaxScore) * 100
		}
		subjectName := m.SubjectID
		if sub, err := subjectStore.GetByID(m.SubjectID); err == nil {
			subjectName = sub.Name
		}
		result = append(result, models.MarkWithGrade{
			Mark:        m,
			SubjectName: subjectName,
			Grade:       gs.CalculateGrade(pct),
			Percentage:  pct,
		})
	}
	return result
}

// AttendanceService computes attendance summaries.
type AttendanceService struct{}

func NewAttendanceService() *AttendanceService {
	return &AttendanceService{}
}

func (as *AttendanceService) GetSummary(records []models.AttendanceRecord, subjectStore *storage.SubjectStore) []models.AttendanceSummary {
	type counter struct {
		total   int
		present int
	}
	subjectMap := make(map[string]*counter)
	for _, r := range records {
		if _, ok := subjectMap[r.SubjectID]; !ok {
			subjectMap[r.SubjectID] = &counter{}
		}
		subjectMap[r.SubjectID].total++
		if r.Status == "present" {
			subjectMap[r.SubjectID].present++
		}
	}

	var summaries []models.AttendanceSummary
	for subID, c := range subjectMap {
		pct := 0.0
		if c.total > 0 {
			pct = float64(c.present) / float64(c.total) * 100
		}
		subjectName := subID
		if sub, err := subjectStore.GetByID(subID); err == nil {
			subjectName = sub.Name
		}
		summaries = append(summaries, models.AttendanceSummary{
			SubjectID:   subID,
			SubjectName: subjectName,
			Total:       c.total,
			Present:     c.present,
			Absent:      c.total - c.present,
			Percentage:  pct,
		})
	}
	return summaries
}

// StatsService computes aggregate class statistics.
type StatsService struct{}

func NewStatsService() *StatsService {
	return &StatsService{}
}

func (ss *StatsService) GetClassStats(
	userStore *storage.UserStore,
	subjectStore *storage.SubjectStore,
	attendanceStore *storage.AttendanceStore,
	marksStore *storage.MarksStore,
	announcementStore *storage.AnnouncementStore,
	notesStore *storage.NotesStore,
) models.ClassStats {
	students, _ := userStore.GetStudents()
	subjects, _ := subjectStore.GetAll()
	allAttendance, _ := attendanceStore.GetAll()
	allMarks, _ := marksStore.GetAll()
	announcements, _ := announcementStore.GetAll()
	notes, _ := notesStore.GetAll()

	avgAttendance := 0.0
	if len(allAttendance) > 0 {
		present := 0
		for _, a := range allAttendance {
			if a.Status == "present" {
				present++
			}
		}
		avgAttendance = float64(present) / float64(len(allAttendance)) * 100
	}

	avgMarks := 0.0
	if len(allMarks) > 0 {
		total := 0.0
		for _, m := range allMarks {
			if m.MaxScore > 0 {
				total += (m.Score / m.MaxScore) * 100
			}
		}
		avgMarks = total / float64(len(allMarks))
	}

	return models.ClassStats{
		TotalStudents: len(students),
		TotalSubjects: len(subjects),
		AvgAttendance: avgAttendance,
		AvgMarks:      avgMarks,
		Announcements: len(announcements),
		TotalNotes:    len(notes),
	}
}
