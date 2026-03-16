package handlers

import (
	"encoding/json"
	"net/http"
	"sync/atomic"
)

// writeJSON sends a JSON response with the given status code.
func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

// idCounter is a simple atomic counter for generating unique IDs.
var idCounter int64 = 1000

func nextID() int64 {
	return atomic.AddInt64(&idCounter, 1)
}
