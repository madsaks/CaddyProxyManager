package api

import (
	"context"
	"log/slog"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"github.com/Pacerino/CaddyProxyManager/internal/audit"
	"github.com/Pacerino/CaddyProxyManager/internal/generated"
	"github.com/deepmap/oapi-codegen/v2/pkg/chi-middleware"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

type ServerConfig struct {
	Logger       *slog.Logger
	AuditStore   *audit.Store
	FrontendDir  string
	OpenWebUIURL string
}

type Server struct {
	config  ServerConfig
	router  chi.Router
	handler *Handler
}

func NewServer(config ServerConfig) *Server {
	if config.Logger == nil {
		config.Logger = slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo}))
	}

	handler := NewHandler(config)
	router := chi.NewRouter()

	router.Use(middleware.RequestID)
	router.Use(middleware.RealIP)
	router.Use(middleware.Recoverer)
	router.Use(middleware.Timeout(30 * time.Second))
	router.Use(RequestLogger(config.Logger))
	router.Use(AuditLogger(config.AuditStore))
	router.Use(AuthMiddleware)
	router.Use(RBACMiddleware())

	swagger, _ := generated.GetSwagger()
	router.Use(chi_middleware.OapiRequestValidator(swagger))

	router.Route("/api", func(r chi.Router) {
		generated.HandlerFromMux(handler, r)
	})

	frontendDir := config.FrontendDir
	if frontendDir == "" {
		frontendDir = filepath.Join("..", "frontend", "dist")
	}

	router.Get("/*", func(w http.ResponseWriter, r *http.Request) {
		if _, err := os.Stat(frontendDir); err != nil {
			w.WriteHeader(http.StatusNotFound)
			return
		}
		path := filepath.Join(frontendDir, r.URL.Path)
		if info, err := os.Stat(path); err == nil && !info.IsDir() {
			http.ServeFile(w, r, path)
			return
		}
		http.ServeFile(w, r, filepath.Join(frontendDir, "index.html"))
	})

	return &Server{config: config, router: router, handler: handler}
}

func (s *Server) Router() chi.Router {
	return s.router
}

func WithUser(ctx context.Context, user User) context.Context {
	return context.WithValue(ctx, userContextKey{}, user)
}

func UserFromContext(ctx context.Context) User {
	user, ok := ctx.Value(userContextKey{}).(User)
	if !ok {
		return User{Username: "anonymous", Role: RoleViewer}
	}
	return user
}
