package storage

import (
	"context"
	"io"
	"time"

	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
)

type ObjectInfo struct {
	Key        string
	Bytes      int64
	SHA256     string
	ModifiedAt time.Time
}

type Page struct {
	Objects    []ObjectInfo
	NextCursor string
}

// Store operations are consumed by jobs, workers, and reconciliation.
// Readers returned by Open are owned and closed by the caller.
type Store interface {
	Put(context.Context, string, io.Reader) (ObjectInfo, error)
	Open(context.Context, string) (io.ReadCloser, ObjectInfo, error)
	Delete(context.Context, string) error
	List(context.Context, string, string, int) (Page, error)
}

type FileStore struct {
	Root           string
	MaxObjectBytes int64
}

// NewFileStore validates a private storage root and its object size budget.
// TODO(P03): Resolve the root deliberately and create it with appropriate permissions.
// Test: invalid root, unwritable directory, and invalid maximum size.
func NewFileStore(root string, maxObjectBytes int64) (*FileStore, error) {
	return nil, scaffold.NotImplemented("storage.NewFileStore")
}

// Put streams a bounded object into a temporary file and publishes it atomically.
// TODO(P03): Compute byte count/hash, reject oversized input, clean partial files on every error.
// Test: interrupted reads, cancellation, write failure, and no partially published object.
func (s *FileStore) Put(ctx context.Context, key string, source io.Reader) (ObjectInfo, error) {
	return ObjectInfo{}, scaffold.NotImplemented("storage.FileStore.Put")
}

// Open returns a private object's bytes and metadata without accepting arbitrary paths.
// TODO(P03): Resolve safely, enforce containment, and leave closing ownership to the caller.
// Test: absent key, traversal attempts, and symlink escapes.
func (s *FileStore) Open(ctx context.Context, key string) (io.ReadCloser, ObjectInfo, error) {
	return nil, ObjectInfo{}, scaffold.NotImplemented("storage.FileStore.Open")
}

// Delete is idempotent physical deletion; access revocation happens in the job layer first.
// TODO(P06): Treat a missing object as already deleted, but report genuine IO failures.
// Test: repeated deletion, unsafe key, permission failure, and canceled context.
func (s *FileStore) Delete(ctx context.Context, key string) error {
	return scaffold.NotImplemented("storage.FileStore.Delete")
}

// List provides bounded pages for orphan reconciliation rather than loading the entire store.
// TODO(P06): Return stable continuation behavior and do not follow unsafe filesystem links.
// Test: pagination, concurrent changes, invalid prefixes, and cancellation.
func (s *FileStore) List(ctx context.Context, prefix, cursor string, limit int) (Page, error) {
	return Page{}, scaffold.NotImplemented("storage.FileStore.List")
}

// resolveKey constrains a server-generated key to this store's root.
// TODO(P03): Reject absolute paths/traversal and consider symlink containment, not just '..'.
// Test: outside-root paths, encoded/alternate separators, and symlink traversal.
func (s *FileStore) resolveKey(key string) (string, error) {
	return "", scaffold.NotImplemented("storage.FileStore.resolveKey")
}

var _ Store = (*FileStore)(nil)
