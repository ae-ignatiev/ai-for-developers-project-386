// Package httpserver serves the health API and frontend on the same origin.
package httpserver

import (
	"io"
	"io/fs"
	"net/http"
	"path"
	"strconv"
	"strings"
)

// New builds the application handler with the supplied static frontend.
func New(frontend fs.FS) http.Handler {
	static := http.FileServer(http.FS(frontend))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/api" || strings.HasPrefix(r.URL.Path, "/api/") {
			w.Header().Set("Content-Type", "application/json")
			if r.URL.Path != "/api/healthz" {
				apiError(w, r, http.StatusNotFound, "not_found", "Not found")
				return
			}
			if r.Method != http.MethodGet && r.Method != http.MethodHead {
				w.Header().Set("Allow", "GET, HEAD")
				apiError(w, r, http.StatusMethodNotAllowed, "method_not_allowed", "Method not allowed")
				return
			}
			if r.Method == http.MethodGet {
				_, _ = io.WriteString(w, "{\"status\":\"ok\"}\n")
			}
			return
		}

		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			notFound(w, r)
			return
		}
		name := strings.TrimPrefix(r.URL.Path, "/")
		if r.URL.Path == "/" {
			name = "index.html"
		}
		if entry, err := fs.Stat(frontend, name); err == nil && !entry.IsDir() {
			if name == "index.html" {
				w.Header().Set("Cache-Control", "no-cache")
			}
			static.ServeHTTP(w, r)
			return
		}
		if path.Ext(r.URL.Path) != "" {
			notFound(w, r)
			return
		}
		index, err := fs.ReadFile(frontend, "index.html")
		if err != nil {
			notFound(w, r)
			return
		}
		w.Header().Set("Cache-Control", "no-cache")
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Content-Length", strconv.Itoa(len(index)))
		if r.Method == http.MethodGet {
			_, _ = w.Write(index)
		}
	})
}

func notFound(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodHead {
		w.WriteHeader(http.StatusNotFound)
		return
	}
	http.NotFound(w, r)
}

func apiError(w http.ResponseWriter, r *http.Request, status int, code, message string) {
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	if r.Method != http.MethodHead {
		_, _ = io.WriteString(w, `{"error":{"code":"`+code+`","message":"`+message+`"}}`)
	}
}
