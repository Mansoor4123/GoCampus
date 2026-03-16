package storage

import (
	"os"
	"testing"

	"go-campus/internal/models"
)

func TestFileStore_SaveAndLoad(t *testing.T) {
	dir, err := os.MkdirTemp("", "go-campus-test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(dir)

	store := NewFileStore(dir)
	data := []models.Subject{
		{ID: "S1", Name: "Math", Code: "M101", TeacherID: "T1"},
		{ID: "S2", Name: "Science", Code: "S101", TeacherID: "T1"},
	}

	if err := store.Save("test_subjects", data); err != nil {
		t.Fatalf("Save failed: %v", err)
	}

	var loaded []models.Subject
	if err := store.Load("test_subjects", &loaded); err != nil {
		t.Fatalf("Load failed: %v", err)
	}
	if len(loaded) != 2 {
		t.Errorf("Expected 2 subjects, got %d", len(loaded))
	}
	if loaded[0].Name != "Math" {
		t.Errorf("Expected Math, got %s", loaded[0].Name)
	}
}

func TestFileStore_LoadNonExistent(t *testing.T) {
	dir, err := os.MkdirTemp("", "go-campus-test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(dir)

	store := NewFileStore(dir)
	var data []models.User
	if err := store.Load("nonexistent", &data); err != nil {
		t.Fatalf("Expected nil error for non-existent file, got %v", err)
	}
	if data != nil {
		t.Errorf("Expected nil data for non-existent file, got %v", data)
	}
}

func TestHashPassword(t *testing.T) {
	hash1 := HashPassword("test123")
	hash2 := HashPassword("test123")
	hash3 := HashPassword("different")

	if hash1 != hash2 {
		t.Error("Same password should produce same hash")
	}
	if hash1 == hash3 {
		t.Error("Different passwords should produce different hashes")
	}
	if hash1 == "test123" {
		t.Error("Hash should not equal plain text")
	}
}

func TestUserStore_GetByEmail(t *testing.T) {
	dir, err := os.MkdirTemp("", "go-campus-test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(dir)

	store := NewFileStore(dir)
	userStore := NewUserStore(store)
	users := []models.User{
		{ID: "T1", Name: "Teacher", Email: "teacher@test.com", Password: HashPassword("pass"), Role: models.RoleTeacher},
		{ID: "S1", Name: "Student", Email: "student@test.com", Password: HashPassword("pass"), Role: models.RoleStudent},
	}
	userStore.Save(users)

	user, err := userStore.GetByEmail("teacher@test.com")
	if err != nil {
		t.Fatalf("GetByEmail failed: %v", err)
	}
	if user.ID != "T1" {
		t.Errorf("Expected T1, got %s", user.ID)
	}

	_, err = userStore.GetByEmail("nobody@test.com")
	if err == nil {
		t.Error("Expected error for non-existent email")
	}
}

func TestUserStore_GetStudents(t *testing.T) {
	dir, err := os.MkdirTemp("", "go-campus-test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(dir)

	store := NewFileStore(dir)
	userStore := NewUserStore(store)
	users := []models.User{
		{ID: "T1", Name: "Teacher", Email: "t@test.com", Role: models.RoleTeacher},
		{ID: "S1", Name: "Student1", Email: "s1@test.com", Role: models.RoleStudent},
		{ID: "S2", Name: "Student2", Email: "s2@test.com", Role: models.RoleStudent},
	}
	userStore.Save(users)

	students, err := userStore.GetStudents()
	if err != nil {
		t.Fatalf("GetStudents failed: %v", err)
	}
	if len(students) != 2 {
		t.Errorf("Expected 2 students, got %d", len(students))
	}
}
