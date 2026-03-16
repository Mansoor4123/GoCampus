package services

import "testing"

func TestCalculateGrade(t *testing.T) {
	gs := &GradeService{}

	tests := []struct {
		name     string
		score    float64
		expected string
	}{
		{"A+ grade", 95, "A+"},
		{"A+ boundary", 90, "A+"},
		{"A grade", 87, "A"},
		{"A- grade", 82, "A-"},
		{"B+ grade", 77, "B+"},
		{"B grade", 72, "B"},
		{"B- grade", 67, "B-"},
		{"C+ grade", 62, "C+"},
		{"C grade", 57, "C"},
		{"D grade", 52, "D"},
		{"F grade", 40, "F"},
		{"Zero", 0, "F"},
		{"Perfect", 100, "A+"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := gs.CalculateGrade(tt.score)
			if got != tt.expected {
				t.Errorf("CalculateGrade(%v) = %s, want %s", tt.score, got, tt.expected)
			}
		})
	}
}
