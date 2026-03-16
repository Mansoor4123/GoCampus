package models

import "fmt"

// AppError is a custom error type with HTTP status codes.
type AppError struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
	Err     error  `json:"-"`
}

func (e *AppError) Error() string {
	if e.Err != nil {
		return fmt.Sprintf("[%d] %s: %v", e.Code, e.Message, e.Err)
	}
	return fmt.Sprintf("[%d] %s", e.Code, e.Message)
}

func (e *AppError) Unwrap() error {
	return e.Err
}

// Error constructors for common scenarios.

func NewNotFoundError(resource string) *AppError {
	return &AppError{Code: 404, Message: fmt.Sprintf("%s not found", resource)}
}

func NewBadRequestError(msg string) *AppError {
	return &AppError{Code: 400, Message: msg}
}

func NewUnauthorizedError(msg string) *AppError {
	return &AppError{Code: 401, Message: msg}
}

func NewInternalError(msg string, err error) *AppError {
	return &AppError{Code: 500, Message: msg, Err: err}
}

func NewConflictError(msg string) *AppError {
	return &AppError{Code: 409, Message: msg}
}
