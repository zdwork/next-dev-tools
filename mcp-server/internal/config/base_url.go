package config

import (
	"fmt"
	"os"
	"strings"
)

func normalizeBaseURL(v string) string {
	v = strings.TrimSpace(v)
	v = strings.TrimSuffix(v, "/")
	if strings.HasSuffix(v, "/sse") {
		v = strings.TrimSuffix(v, "/sse")
		v = strings.TrimSuffix(v, "/")
	}
	return v
}

// ResolveBaseURL returns the public SSE origin: --base-url, then MCP_BASE_URL, then http://localhost<addr>.
func ResolveBaseURL(flagValue, listenAddr string) string {
	if v := normalizeBaseURL(flagValue); v != "" {
		return v
	}
	if v := normalizeBaseURL(os.Getenv("MCP_BASE_URL")); v != "" {
		return v
	}
	return normalizeBaseURL(fmt.Sprintf("http://localhost%s", listenAddr))
}
