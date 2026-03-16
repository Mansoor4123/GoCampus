package middleware

import (
	"testing"
)

func TestGenerateAndValidateToken(t *testing.T) {
	token, err := GenerateToken("T001", "teacher", "Dr. Sarah Khan")
	if err != nil {
		t.Fatalf("GenerateToken failed: %v", err)
	}
	if token == "" {
		t.Fatal("GenerateToken returned empty token")
	}

	claims, err := ValidateToken(token)
	if err != nil {
		t.Fatalf("ValidateToken failed: %v", err)
	}
	if claims.UserID != "T001" {
		t.Errorf("Expected userID T001, got %s", claims.UserID)
	}
	if claims.Role != "teacher" {
		t.Errorf("Expected role teacher, got %s", claims.Role)
	}
	if claims.Name != "Dr. Sarah Khan" {
		t.Errorf("Expected name Dr. Sarah Khan, got %s", claims.Name)
	}
}

func TestValidateToken_Invalid(t *testing.T) {
	_, err := ValidateToken("invalid-token")
	if err == nil {
		t.Error("Expected error for invalid token, got nil")
	}
}

func TestValidateToken_Tampered(t *testing.T) {
	token, _ := GenerateToken("T001", "teacher", "Test")
	tampered := token + "x"
	_, err := ValidateToken(tampered)
	if err == nil {
		t.Error("Expected error for tampered token, got nil")
	}
}
