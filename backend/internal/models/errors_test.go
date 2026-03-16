package models

import (
	"encoding/json"
	"errors"
	"fmt"
	"testing"
)

// ─── AppError.Error() ───────────────────────────────────────────────────────────

func TestAppError_ErrorWithWrapped(t *testing.T) {
	inner := fmt.Errorf("disk full")
	appErr := &AppError{
		Code:    500,
		Message: "failed to save",
		Err:     inner,
	}

	got := appErr.Error()
	expected := "[500] failed to save: disk full"
	if got != expected {
		t.Errorf("Error() = %q, want %q", got, expected)
	}
}

func TestAppError_ErrorWithoutWrapped(t *testing.T) {
	appErr := &AppError{
		Code:    404,
		Message: "user not found",
	}

	got := appErr.Error()
	expected := "[404] user not found"
	if got != expected {
		t.Errorf("Error() = %q, want %q", got, expected)
	}
}

// ─── AppError.Unwrap() ─────────────────────────────────────────────────────────

func TestAppError_Unwrap(t *testing.T) {
	inner := fmt.Errorf("connection refused")
	appErr := &AppError{
		Code:    500,
		Message: "database error",
		Err:     inner,
	}

	unwrapped := appErr.Unwrap()
	if unwrapped == nil {
		t.Fatal("Unwrap returned nil, expected inner error")
	}
	if unwrapped.Error() != "connection refused" {
		t.Errorf("Unwrap() = %q, want %q", unwrapped.Error(), "connection refused")
	}
}

func TestAppError_UnwrapNil(t *testing.T) {
	appErr := &AppError{
		Code:    400,
		Message: "bad request",
	}

	if appErr.Unwrap() != nil {
		t.Error("Unwrap should return nil when no wrapped error")
	}
}

// ─── errors.Is / errors.As compatibility ────────────────────────────────────────

func TestAppError_ErrorsAs(t *testing.T) {
	inner := fmt.Errorf("timeout")
	appErr := &AppError{Code: 500, Message: "internal", Err: inner}

	var target *AppError
	if !errors.As(appErr, &target) {
		t.Error("errors.As should match *AppError")
	}
	if target.Code != 500 {
		t.Errorf("Expected code 500, got %d", target.Code)
	}
}

func TestAppError_ErrorsUnwrapChain(t *testing.T) {
	root := fmt.Errorf("root cause")
	appErr := &AppError{Code: 500, Message: "wrapper", Err: root}

	// errors.Unwrap should return the inner error
	unwrapped := errors.Unwrap(appErr)
	if unwrapped == nil {
		t.Fatal("errors.Unwrap returned nil")
	}
	if unwrapped.Error() != "root cause" {
		t.Errorf("Expected 'root cause', got %q", unwrapped.Error())
	}
}

// ─── Error Constructors ─────────────────────────────────────────────────────────

func TestNewNotFoundError(t *testing.T) {
	err := NewNotFoundError("subject")

	if err.Code != 404 {
		t.Errorf("Expected code 404, got %d", err.Code)
	}
	if err.Message != "subject not found" {
		t.Errorf("Expected 'subject not found', got %s", err.Message)
	}
	if err.Err != nil {
		t.Error("Expected nil wrapped error for NotFound")
	}
}

func TestNewNotFoundError_DifferentResources(t *testing.T) {
	tests := []struct {
		resource string
		expected string
	}{
		{"user", "user not found"},
		{"subject", "subject not found"},
		{"mark", "mark not found"},
		{"attendance", "attendance not found"},
	}

	for _, tt := range tests {
		t.Run(tt.resource, func(t *testing.T) {
			err := NewNotFoundError(tt.resource)
			if err.Message != tt.expected {
				t.Errorf("Expected %q, got %q", tt.expected, err.Message)
			}
			if err.Code != 404 {
				t.Errorf("Expected code 404, got %d", err.Code)
			}
		})
	}
}

func TestNewBadRequestError(t *testing.T) {
	err := NewBadRequestError("missing required field")

	if err.Code != 400 {
		t.Errorf("Expected code 400, got %d", err.Code)
	}
	if err.Message != "missing required field" {
		t.Errorf("Expected 'missing required field', got %s", err.Message)
	}
	if err.Err != nil {
		t.Error("Expected nil wrapped error for BadRequest")
	}
}

func TestNewUnauthorizedError(t *testing.T) {
	err := NewUnauthorizedError("invalid credentials")

	if err.Code != 401 {
		t.Errorf("Expected code 401, got %d", err.Code)
	}
	if err.Message != "invalid credentials" {
		t.Errorf("Expected 'invalid credentials', got %s", err.Message)
	}
	if err.Err != nil {
		t.Error("Expected nil wrapped error for Unauthorized")
	}
}

func TestNewInternalError(t *testing.T) {
	cause := fmt.Errorf("file system error")
	err := NewInternalError("failed to save data", cause)

	if err.Code != 500 {
		t.Errorf("Expected code 500, got %d", err.Code)
	}
	if err.Message != "failed to save data" {
		t.Errorf("Expected 'failed to save data', got %s", err.Message)
	}
	if err.Err != cause {
		t.Error("Expected wrapped error to be the cause")
	}
	// Verify the full error string includes the cause
	errStr := err.Error()
	if errStr != "[500] failed to save data: file system error" {
		t.Errorf("Unexpected error string: %s", errStr)
	}
}

func TestNewConflictError(t *testing.T) {
	err := NewConflictError("email already exists")

	if err.Code != 409 {
		t.Errorf("Expected code 409, got %d", err.Code)
	}
	if err.Message != "email already exists" {
		t.Errorf("Expected 'email already exists', got %s", err.Message)
	}
	if err.Err != nil {
		t.Error("Expected nil wrapped error for Conflict")
	}
}

// ─── AppError implements error interface ────────────────────────────────────────

func TestAppError_ImplementsErrorInterface(t *testing.T) {
	var err error = &AppError{Code: 400, Message: "test"}
	if err == nil {
		t.Error("AppError should implement error interface")
	}
	if err.Error() != "[400] test" {
		t.Errorf("Unexpected error string: %s", err.Error())
	}
}

// ─── AppError JSON Marshal / Unmarshal ──────────────────────────────────────────

func TestAppError_MarshalJSON(t *testing.T) {
	appErr := &AppError{
		Code:    404,
		Message: "not found",
		Err:     fmt.Errorf("inner"),
	}

	data, err := json.Marshal(appErr)
	if err != nil {
		t.Fatalf("Marshal failed: %v", err)
	}

	var raw map[string]interface{}
	json.Unmarshal(data, &raw)

	// Code should be present
	if raw["code"] != float64(404) {
		t.Errorf("Expected code 404, got %v", raw["code"])
	}
	// Message should be present
	if raw["message"] != "not found" {
		t.Errorf("Expected message 'not found', got %v", raw["message"])
	}
	// Err field has json:"-" tag, so it should NOT be serialized
	if _, exists := raw["Err"]; exists {
		t.Error("Err field should not be serialized (json:\"-\" tag)")
	}
}

func TestAppError_UnmarshalJSON(t *testing.T) {
	jsonStr := `{"code":401,"message":"unauthorized"}`

	var appErr AppError
	if err := json.Unmarshal([]byte(jsonStr), &appErr); err != nil {
		t.Fatalf("Unmarshal failed: %v", err)
	}

	if appErr.Code != 401 {
		t.Errorf("Expected Code 401, got %d", appErr.Code)
	}
	if appErr.Message != "unauthorized" {
		t.Errorf("Expected Message 'unauthorized', got %s", appErr.Message)
	}
	if appErr.Err != nil {
		t.Error("Err should be nil after unmarshal (json:\"-\" tag)")
	}
}

// ─── Error edge cases ───────────────────────────────────────────────────────────

func TestAppError_EmptyMessage(t *testing.T) {
	err := &AppError{Code: 500, Message: ""}
	got := err.Error()
	expected := "[500] "
	if got != expected {
		t.Errorf("Error() = %q, want %q", got, expected)
	}
}

func TestAppError_ZeroCode(t *testing.T) {
	err := &AppError{Code: 0, Message: "unknown"}
	got := err.Error()
	expected := "[0] unknown"
	if got != expected {
		t.Errorf("Error() = %q, want %q", got, expected)
	}
}

func TestNewInternalError_NilCause(t *testing.T) {
	err := NewInternalError("something failed", nil)
	if err.Code != 500 {
		t.Errorf("Expected code 500, got %d", err.Code)
	}
	if err.Err != nil {
		t.Error("Expected nil wrapped error")
	}
	// Without wrapped error, format should omit the cause
	expected := "[500] something failed"
	if err.Error() != expected {
		t.Errorf("Error() = %q, want %q", err.Error(), expected)
	}
}
