package handlers

import (
	"encoding/json"
	"net/http"

	"go-campus/internal/middleware"
	"go-campus/internal/models"
	"go-campus/internal/storage"
)

// AuthHandler manages login and profile endpoints.
type AuthHandler struct {
	userStore *storage.UserStore
}

func NewAuthHandler(userStore *storage.UserStore) *AuthHandler {
	return &AuthHandler{userStore: userStore}
}

// Login authenticates a user and returns a token.
func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, models.APIResponse{Success: false, Error: "method not allowed"})
		return
	}

	var req models.LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "invalid request body"})
		return
	}

	if req.Email == "" || req.Password == "" {
		writeJSON(w, http.StatusBadRequest, models.APIResponse{Success: false, Error: "email and password are required"})
		return
	}

	user, err := h.userStore.GetByEmail(req.Email)
	if err != nil {
		writeJSON(w, http.StatusUnauthorized, models.APIResponse{Success: false, Error: "invalid email or password"})
		return
	}

	if user.Password != storage.HashPassword(req.Password) {
		writeJSON(w, http.StatusUnauthorized, models.APIResponse{Success: false, Error: "invalid email or password"})
		return
	}

	token, err := middleware.GenerateToken(user.ID, string(user.Role), user.Name)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, models.APIResponse{Success: false, Error: "failed to generate token"})
		return
	}

	safeUser := *user
	safeUser.Password = ""

	writeJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data: models.LoginResponse{
			Token: token,
			User:  safeUser,
		},
	})
}

// GetProfile returns the authenticated user's profile.
func (h *AuthHandler) GetProfile(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value(middleware.UserIDKey).(string)
	user, err := h.userStore.GetByID(userID)
	if err != nil {
		writeJSON(w, http.StatusNotFound, models.APIResponse{Success: false, Error: "user not found"})
		return
	}
	safeUser := *user
	safeUser.Password = ""
	writeJSON(w, http.StatusOK, models.APIResponse{Success: true, Data: safeUser})
}
