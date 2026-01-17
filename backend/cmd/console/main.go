package main

import (
	"context"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/Pacerino/CaddyProxyManager/internal/api"
	"github.com/Pacerino/CaddyProxyManager/internal/audit"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo}))

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	auditStore, err := audit.NewStore("file:audit.db?_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)", logger)
	if err != nil {
		logger.Error("failed to initialize audit store", "error", err)
		os.Exit(1)
	}
	defer auditStore.Close()

	server := api.NewServer(api.ServerConfig{
		Logger:       logger,
		AuditStore:   auditStore,
		FrontendDir:  os.Getenv("FRONTEND_DIR"),
		OpenWebUIURL: os.Getenv("OPEN_WEBUI_URL"),
	})

	httpServer := &http.Server{
		Addr:              ":8080",
		Handler:           server.Router(),
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		logger.Info("starting server", "addr", httpServer.Addr)
		if err := httpServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Error("http server error", "error", err)
			cancel()
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)

	select {
	case <-stop:
		logger.Info("shutdown signal received")
	case <-ctx.Done():
		logger.Info("context cancelled")
	}

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer shutdownCancel()
	if err := httpServer.Shutdown(shutdownCtx); err != nil {
		logger.Error("failed to shutdown server", "error", err)
	}
}
