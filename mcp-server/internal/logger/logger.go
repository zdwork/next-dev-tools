package logger

import (
	"log"
	"os"
	"time"
)

var out = log.New(os.Stderr, "", log.LstdFlags)

// Fatal logs err and exits.
func Fatal(err error) {
	out.Fatal(err)
}

// StartHTTP logs HTTP/SSE server startup.
func StartHTTP(addr, baseURL string) {
	out.Printf("[START] next-dev-tools MCP server listening on %s (SSE/HTTP), baseURL=%s", addr, baseURL)
}

// StartStdio logs stdio server startup.
func StartStdio() {
	out.Printf("[START] next-dev-tools MCP server (stdio)")
}

// Call logs a tool invocation.
func Call(tool string, argsJSON []byte) {
	out.Printf("[CALL] tool=%s args=%s", tool, argsJSON)
}

// Connect logs a new client session.
func Connect(sessionID string) {
	out.Printf("[CONNECT] session=%s", sessionID)
}

// Disconnect logs a client session teardown.
func Disconnect(sessionID string) {
	out.Printf("[DISCONNECT] session=%s", sessionID)
}

// Done logs tool completion with status and duration.
func Done(tool, status string, elapsed time.Duration) {
	out.Printf("[DONE] tool=%s status=%s elapsed=%s", tool, status, elapsed.Round(time.Millisecond))
}
