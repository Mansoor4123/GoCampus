package storage

import (
	"crypto/sha256"
	"fmt"
	"time"

	"go-campus/internal/models"
)

// HashPassword creates a SHA-256 hash of the password string.
func HashPassword(password string) string {
	h := sha256.Sum256([]byte(password))
	return fmt.Sprintf("%x", h)
}

// ─── UserStore ──────────────────────────────────────────────────────────────────

type UserStore struct {
	store *FileStore
}

func NewUserStore(store *FileStore) *UserStore {
	return &UserStore{store: store}
}

func (us *UserStore) GetAll() ([]models.User, error) {
	var users []models.User
	if err := us.store.Load("users", &users); err != nil {
		return nil, err
	}
	return users, nil
}

func (us *UserStore) GetByID(id string) (*models.User, error) {
	users, err := us.GetAll()
	if err != nil {
		return nil, err
	}
	for _, u := range users {
		if u.ID == id {
			return &u, nil
		}
	}
	return nil, models.NewNotFoundError("user")
}

func (us *UserStore) GetByEmail(email string) (*models.User, error) {
	users, err := us.GetAll()
	if err != nil {
		return nil, err
	}
	for _, u := range users {
		if u.Email == email {
			return &u, nil
		}
	}
	return nil, models.NewNotFoundError("user")
}

func (us *UserStore) GetStudents() ([]models.User, error) {
	users, err := us.GetAll()
	if err != nil {
		return nil, err
	}
	var students []models.User
	for _, u := range users {
		if u.Role == models.RoleStudent {
			students = append(students, u)
		}
	}
	return students, nil
}

func (us *UserStore) Save(users []models.User) error {
	return us.store.Save("users", users)
}

// ─── SubjectStore ───────────────────────────────────────────────────────────────

type SubjectStore struct {
	store *FileStore
}

func NewSubjectStore(store *FileStore) *SubjectStore {
	return &SubjectStore{store: store}
}

func (ss *SubjectStore) GetAll() ([]models.Subject, error) {
	var subjects []models.Subject
	if err := ss.store.Load("subjects", &subjects); err != nil {
		return nil, err
	}
	return subjects, nil
}

func (ss *SubjectStore) GetByID(id string) (*models.Subject, error) {
	subjects, err := ss.GetAll()
	if err != nil {
		return nil, err
	}
	for _, s := range subjects {
		if s.ID == id {
			return &s, nil
		}
	}
	return nil, models.NewNotFoundError("subject")
}

func (ss *SubjectStore) Create(subject models.Subject) error {
	subjects, err := ss.GetAll()
	if err != nil {
		return err
	}
	subjects = append(subjects, subject)
	return ss.store.Save("subjects", subjects)
}

func (ss *SubjectStore) Delete(id string) error {
	subjects, err := ss.GetAll()
	if err != nil {
		return err
	}
	var updated []models.Subject
	for _, s := range subjects {
		if s.ID != id {
			updated = append(updated, s)
		}
	}
	return ss.store.Save("subjects", updated)
}

// ─── AttendanceStore ────────────────────────────────────────────────────────────

type AttendanceStore struct {
	store *FileStore
}

func NewAttendanceStore(store *FileStore) *AttendanceStore {
	return &AttendanceStore{store: store}
}

func (as *AttendanceStore) GetAll() ([]models.AttendanceRecord, error) {
	var records []models.AttendanceRecord
	if err := as.store.Load("attendance", &records); err != nil {
		return nil, err
	}
	return records, nil
}

func (as *AttendanceStore) GetByStudent(studentID string) ([]models.AttendanceRecord, error) {
	all, err := as.GetAll()
	if err != nil {
		return nil, err
	}
	var filtered []models.AttendanceRecord
	for _, r := range all {
		if r.StudentID == studentID {
			filtered = append(filtered, r)
		}
	}
	return filtered, nil
}

func (as *AttendanceStore) GetBySubject(subjectID string) ([]models.AttendanceRecord, error) {
	all, err := as.GetAll()
	if err != nil {
		return nil, err
	}
	var filtered []models.AttendanceRecord
	for _, r := range all {
		if r.SubjectID == subjectID {
			filtered = append(filtered, r)
		}
	}
	return filtered, nil
}

func (as *AttendanceStore) MarkAttendance(records []models.AttendanceRecord) error {
	all, err := as.GetAll()
	if err != nil {
		return err
	}
	for _, newRec := range records {
		found := false
		for i, existing := range all {
			if existing.StudentID == newRec.StudentID &&
				existing.SubjectID == newRec.SubjectID &&
				existing.Date == newRec.Date {
				all[i] = newRec
				found = true
				break
			}
		}
		if !found {
			all = append(all, newRec)
		}
	}
	return as.store.Save("attendance", all)
}

// ─── NotesStore ─────────────────────────────────────────────────────────────────

type NotesStore struct {
	store *FileStore
}

func NewNotesStore(store *FileStore) *NotesStore {
	return &NotesStore{store: store}
}

func (ns *NotesStore) GetAll() ([]models.Note, error) {
	var notes []models.Note
	if err := ns.store.Load("notes", &notes); err != nil {
		return nil, err
	}
	return notes, nil
}

func (ns *NotesStore) GetBySubject(subjectID string) ([]models.Note, error) {
	all, err := ns.GetAll()
	if err != nil {
		return nil, err
	}
	var filtered []models.Note
	for _, n := range all {
		if n.SubjectID == subjectID {
			filtered = append(filtered, n)
		}
	}
	return filtered, nil
}

func (ns *NotesStore) Create(note models.Note) error {
	notes, err := ns.GetAll()
	if err != nil {
		return err
	}
	note.CreatedAt = time.Now()
	notes = append(notes, note)
	return ns.store.Save("notes", notes)
}

func (ns *NotesStore) Delete(id string) error {
	notes, err := ns.GetAll()
	if err != nil {
		return err
	}
	var updated []models.Note
	for _, n := range notes {
		if n.ID != id {
			updated = append(updated, n)
		}
	}
	return ns.store.Save("notes", updated)
}

// ─── MarksStore ─────────────────────────────────────────────────────────────────

type MarksStore struct {
	store *FileStore
}

func NewMarksStore(store *FileStore) *MarksStore {
	return &MarksStore{store: store}
}

func (ms *MarksStore) GetAll() ([]models.Mark, error) {
	var marks []models.Mark
	if err := ms.store.Load("marks", &marks); err != nil {
		return nil, err
	}
	return marks, nil
}

func (ms *MarksStore) GetByStudent(studentID string) ([]models.Mark, error) {
	all, err := ms.GetAll()
	if err != nil {
		return nil, err
	}
	var filtered []models.Mark
	for _, m := range all {
		if m.StudentID == studentID {
			filtered = append(filtered, m)
		}
	}
	return filtered, nil
}

func (ms *MarksStore) GetBySubject(subjectID string) ([]models.Mark, error) {
	all, err := ms.GetAll()
	if err != nil {
		return nil, err
	}
	var filtered []models.Mark
	for _, m := range all {
		if m.SubjectID == subjectID {
			filtered = append(filtered, m)
		}
	}
	return filtered, nil
}

func (ms *MarksStore) Upsert(mark models.Mark) error {
	all, err := ms.GetAll()
	if err != nil {
		return err
	}
	found := false
	for i, existing := range all {
		if existing.StudentID == mark.StudentID &&
			existing.SubjectID == mark.SubjectID &&
			existing.ExamType == mark.ExamType {
			all[i] = mark
			found = true
			break
		}
	}
	if !found {
		all = append(all, mark)
	}
	return ms.store.Save("marks", all)
}

// ─── AnnouncementStore ──────────────────────────────────────────────────────────

type AnnouncementStore struct {
	store *FileStore
}

func NewAnnouncementStore(store *FileStore) *AnnouncementStore {
	return &AnnouncementStore{store: store}
}

func (as *AnnouncementStore) GetAll() ([]models.Announcement, error) {
	var announcements []models.Announcement
	if err := as.store.Load("announcements", &announcements); err != nil {
		return nil, err
	}
	return announcements, nil
}

func (as *AnnouncementStore) Create(announcement models.Announcement) error {
	all, err := as.GetAll()
	if err != nil {
		return err
	}
	announcement.CreatedAt = time.Now()
	all = append(all, announcement)
	return as.store.Save("announcements", all)
}

func (as *AnnouncementStore) Delete(id string) error {
	all, err := as.GetAll()
	if err != nil {
		return err
	}
	var updated []models.Announcement
	for _, a := range all {
		if a.ID != id {
			updated = append(updated, a)
		}
	}
	return as.store.Save("announcements", updated)
}
