package storage

import (
	"encoding/json"
	"fmt"
	"os"
	"sync"
)

// FileStore provides thread-safe JSON file-based persistence.
// All data is stored as JSON files in the configured base directory.
type FileStore struct {
	basePath string
	mu       sync.RWMutex
}

// NewFileStore creates a new FileStore and ensures the directory exists.
func NewFileStore(basePath string) *FileStore {
	os.MkdirAll(basePath, 0755)
	return &FileStore{basePath: basePath}
}

func (fs *FileStore) filePath(name string) string {
	return fmt.Sprintf("%s/%s.json", fs.basePath, name)
}

// Load reads a JSON file and unmarshals it into the target.
// Returns nil if the file does not exist yet.
func (fs *FileStore) Load(name string, target interface{}) error {
	fs.mu.RLock()
	defer fs.mu.RUnlock()

	path := fs.filePath(name)
	data, err := os.ReadFile(path)
	if err != nil {
		if os.IsNotExist(err) {
			return nil
		}
		return fmt.Errorf("failed to read %s: %w", path, err)
	}
	if len(data) == 0 {
		return nil
	}
	return json.Unmarshal(data, target)
}

// Save marshals the data to JSON and writes it to the named file.
func (fs *FileStore) Save(name string, data interface{}) error {
	fs.mu.Lock()
	defer fs.mu.Unlock()

	path := fs.filePath(name)
	bytes, err := json.MarshalIndent(data, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to marshal data for %s: %w", name, err)
	}
	return os.WriteFile(path, bytes, 0644)
}
