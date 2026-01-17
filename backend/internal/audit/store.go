package audit

import (
	"context"
	"database/sql"
	"log/slog"
	"time"

	_ "modernc.org/sqlite"
)

type Store struct {
	db     *sql.DB
	logger *slog.Logger
}

type Entry struct {
	Timestamp time.Time
	Method    string
	Path      string
	Status    int
	User      string
	Role      string
	RemoteIP  string
}

func NewStore(dsn string, logger *slog.Logger) (*Store, error) {
	db, err := sql.Open("sqlite", dsn)
	if err != nil {
		return nil, err
	}

	store := &Store{db: db, logger: logger}
	if err := store.ensureSchema(context.Background()); err != nil {
		_ = db.Close()
		return nil, err
	}
	return store, nil
}

func (s *Store) ensureSchema(ctx context.Context) error {
	_, err := s.db.ExecContext(ctx, `
		CREATE TABLE IF NOT EXISTS audit_logs (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			timestamp TEXT NOT NULL,
			method TEXT NOT NULL,
			path TEXT NOT NULL,
			status INTEGER NOT NULL,
			user TEXT NOT NULL,
			role TEXT NOT NULL,
			remote_ip TEXT NOT NULL
		);
	`)
	return err
}

func (s *Store) Close() error {
	return s.db.Close()
}

func (s *Store) Write(ctx context.Context, entry Entry) {
	_, err := s.db.ExecContext(ctx, `
		INSERT INTO audit_logs (timestamp, method, path, status, user, role, remote_ip)
		VALUES (?, ?, ?, ?, ?, ?, ?);
	`, entry.Timestamp.Format(time.RFC3339Nano), entry.Method, entry.Path, entry.Status, entry.User, entry.Role, entry.RemoteIP)
	if err != nil {
		s.logger.Error("failed to write audit log", "error", err)
	}
}
