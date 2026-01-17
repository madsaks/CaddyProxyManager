package api

import (
	"bytes"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"time"

	"github.com/Pacerino/CaddyProxyManager/internal/generated"
)

type Handler struct {
	logger       *slog.Logger
	openWebUIURL string
}

func NewHandler(config ServerConfig) *Handler {
	return &Handler{
		logger:       config.Logger,
		openWebUIURL: config.OpenWebUIURL,
	}
}

func (h *Handler) GetStatus(w http.ResponseWriter, r *http.Request) {
	respondJSON(w, http.StatusOK, generated.Status{
		Uptime:  time.Since(processStart()).String(),
		Version: "1.0.0",
	})
}

func (h *Handler) GetSites(w http.ResponseWriter, r *http.Request) {
	respondJSON(w, http.StatusOK, []generated.Site{
		{Id: ptr("site-1"), Hosts: &[]string{"example.com"}, TlsEnabled: ptr(true)},
	})
}

func (h *Handler) GetRoutes(w http.ResponseWriter, r *http.Request) {
	respondJSON(w, http.StatusOK, []generated.Route{
		{Id: ptr("route-1"), Match: map[string]any{"path": "/"}},
	})
}

func (h *Handler) GetCerts(w http.ResponseWriter, r *http.Request) {
	respondJSON(w, http.StatusOK, []generated.Certificate{
		{Subject: ptr("example.com"), Expires: ptr(time.Now().Add(90 * 24 * time.Hour).Format(time.RFC3339))},
	})
}

func (h *Handler) PostConfigValidate(w http.ResponseWriter, r *http.Request) {
	var payload generated.ConfigPayload
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, "invalid payload", http.StatusBadRequest)
		return
	}
	respondJSON(w, http.StatusOK, generated.ValidateResult{Valid: ptr(true), Errors: &[]string{}})
}

func (h *Handler) PostConfigApply(w http.ResponseWriter, r *http.Request) {
	var payload generated.ConfigApplyPayload
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, "invalid payload", http.StatusBadRequest)
		return
	}
	respondJSON(w, http.StatusOK, generated.ApplyResult{Success: ptr(true), Details: ptr("config accepted")})
}

func (h *Handler) GetLogs(w http.ResponseWriter, r *http.Request, params generated.GetLogsParams) {
	_ = params
	respondJSON(w, http.StatusOK, []generated.LogEntry{
		{Timestamp: ptr(time.Now().Format(time.RFC3339)), Level: ptr("info"), Message: ptr("log query complete")},
	})
}

func (h *Handler) GetLogsStream(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")

	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "streaming unsupported", http.StatusBadRequest)
		return
	}

	ticker := time.NewTicker(2 * time.Second)
	defer ticker.Stop()

	for i := 0; i < 5; i++ {
		select {
		case <-r.Context().Done():
			return
		case <-ticker.C:
			entry := generated.LogEntry{
				Timestamp: ptr(time.Now().Format(time.RFC3339)),
				Level:     ptr("info"),
				Message:   ptr("stream event"),
			}
			data, _ := json.Marshal(entry)
			_, _ = w.Write([]byte("data: "))
			_, _ = w.Write(data)
			_, _ = w.Write([]byte("\n\n"))
			flusher.Flush()
		}
	}
}

func (h *Handler) GetProxmoxInventory(w http.ResponseWriter, r *http.Request) {
	respondJSON(w, http.StatusOK, []generated.ProxmoxItem{
		{Type: ptr("vm"), Vmid: ptr(100), Node: ptr("node-1")},
		{Type: ptr("ct"), Vmid: ptr(101), Node: ptr("node-2")},
	})
}

func (h *Handler) PostInstancesImport(w http.ResponseWriter, r *http.Request) {
	var payload generated.ProxmoxImport
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, "invalid payload", http.StatusBadRequest)
		return
	}
	added := 0
	if payload.Selections != nil {
		added = len(*payload.Selections)
	}
	respondJSON(w, http.StatusOK, generated.ImportResult{Added: ptr(added), Skipped: ptr(0)})
}

func (h *Handler) PostAssistantChat(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "invalid payload", http.StatusBadRequest)
		return
	}

	if h.openWebUIURL != "" {
		proxyReq, err := http.NewRequestWithContext(r.Context(), http.MethodPost, h.openWebUIURL, bytes.NewReader(body))
		if err != nil {
			http.Error(w, "failed to build request", http.StatusBadRequest)
			return
		}
		proxyReq.Header.Set("Content-Type", "application/json")
		resp, err := http.DefaultClient.Do(proxyReq)
		if err == nil {
			defer resp.Body.Close()
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(resp.StatusCode)
			_, _ = io.Copy(w, resp.Body)
			return
		}
		h.logger.Warn("assistant proxy failed", "error", err)
	}

	respondJSON(w, http.StatusOK, generated.AssistantResponse{Reply: ptr("assistant backend not configured")})
}

func respondJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func ptr[T any](value T) *T {
	return &value
}

var startTime = time.Now()

func processStart() time.Time {
	return startTime
}
