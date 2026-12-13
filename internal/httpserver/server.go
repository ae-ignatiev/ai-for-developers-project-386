// Package httpserver serves the health API and frontend on the same origin.
package httpserver

import (
	"io"
	"io/fs"
	"net/http"
	"strings"
)

// New builds the application handler with the supplied static frontend.
func New(frontend fs.FS) http.Handler {
	mux := http.NewServeMux()
	api := http.NewServeMux()
	api.HandleFunc("GET /api/healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = io.WriteString(w, "{\"status\":\"ok\"}\n")
	})
	// Unknown API paths must not be handled by the frontend.
	mux.Handle("/api/", api)

	static := http.FileServer(http.FS(frontend))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		// Avoid caching the entry document across frontend deployments.
		if r.URL.Path == "/" || strings.HasSuffix(r.URL.Path, ".html") {
			w.Header().Set("Cache-Control", "no-cache")
		}
		static.ServeHTTP(w, r)
	})
	return mux
}
