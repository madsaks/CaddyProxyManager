package api

import (
	"net/http"
	"strings"
	"time"

	"github.com/Pacerino/CaddyProxyManager/internal/audit"
)

type Role string

const (
	RoleViewer   Role = "Viewer"
	RoleOperator Role = "Operator"
	RoleAdmin    Role = "Admin"
)

type User struct {
	Username string
	Role     Role
}

type userContextKey struct{}

type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (r *statusRecorder) WriteHeader(status int) {
	r.status = status
	r.ResponseWriter.WriteHeader(status)
}

func RequestLogger(logger interface{ Info(string, ...any) }) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			start := time.Now()
			next.ServeHTTP(w, r)
			logger.Info("request complete", "method", r.Method, "path", r.URL.Path, "duration", time.Since(start))
		})
	}
}

func AuditLogger(store *audit.Store) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			recorder := &statusRecorder{ResponseWriter: w, status: http.StatusOK}
			next.ServeHTTP(recorder, r)
			if store == nil {
				return
			}
			user := UserFromContext(r.Context())
			store.Write(r.Context(), audit.Entry{
				Timestamp: time.Now().UTC(),
				Method:    r.Method,
				Path:      r.URL.Path,
				Status:    recorder.status,
				User:      user.Username,
				Role:      string(user.Role),
				RemoteIP:  r.RemoteAddr,
			})
		})
	}
}

func AuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		auth := r.Header.Get("Authorization")
		user := User{Username: "anonymous", Role: RoleViewer}
		if strings.HasPrefix(auth, "Bearer ") {
			token := strings.TrimPrefix(auth, "Bearer ")
			parts := strings.SplitN(token, ":", 2)
			if len(parts) == 2 {
				user.Role = Role(parts[0])
				user.Username = parts[1]
			}
		}
		ctx := WithUser(r.Context(), user)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func RBACMiddleware() func(http.Handler) http.Handler {
	rules := map[string]Role{
		"GET /api/status":            RoleViewer,
		"GET /api/sites":             RoleViewer,
		"GET /api/routes":            RoleViewer,
		"GET /api/certs":             RoleViewer,
		"POST /api/config/validate":  RoleOperator,
		"POST /api/config/apply":     RoleAdmin,
		"GET /api/logs":              RoleViewer,
		"GET /api/logs/stream":       RoleViewer,
		"GET /api/proxmox/inventory": RoleOperator,
		"POST /api/instances/import": RoleOperator,
		"POST /api/assistant/chat":   RoleViewer,
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			required, ok := rules[r.Method+" "+r.URL.Path]
			if ok {
				user := UserFromContext(r.Context())
				if !roleAllowed(user.Role, required) {
					http.Error(w, "forbidden", http.StatusForbidden)
					return
				}
			}
			next.ServeHTTP(w, r)
		})
	}
}

func RequireRole(min Role) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			user := UserFromContext(r.Context())
			if !roleAllowed(user.Role, min) {
				http.Error(w, "forbidden", http.StatusForbidden)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

func roleAllowed(user Role, min Role) bool {
	weights := map[Role]int{RoleViewer: 1, RoleOperator: 2, RoleAdmin: 3}
	return weights[user] >= weights[min]
}
