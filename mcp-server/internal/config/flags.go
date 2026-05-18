package config

import "flag"

// Options holds CLI flags for the MCP server.
type Options struct {
	HTTP    bool
	Addr    string
	BaseURL string
}

// ParseFlags registers and parses command-line flags.
func ParseFlags() Options {
	httpMode := flag.Bool("http", false, "start HTTP/SSE server instead of stdio")
	addr := flag.String("addr", ":8080", "HTTP/SSE listen address")
	baseURL := flag.String("base-url", "", "public SSE base URL (e.g. https://mcp.error.cn); falls back to MCP_BASE_URL, then http://localhost<addr>")
	flag.Parse()
	return Options{
		HTTP:    *httpMode,
		Addr:    *addr,
		BaseURL: *baseURL,
	}
}
