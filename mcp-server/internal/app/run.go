// Package app wires the MCP server and starts the chosen transport.
package app

import (
	"fmt"

	"next-dev-tools-mcp/internal/config"
	"next-dev-tools-mcp/internal/hooks"
	"next-dev-tools-mcp/internal/logger"
	"next-dev-tools-mcp/internal/tools"

	"github.com/mark3labs/mcp-go/server"
)

// Run builds the MCP server, registers tools, then listens on HTTP/SSE or stdio.
func Run(opts config.Options) error {
	s := newMCPServer()
	tools.RegisterAll(s)

	if opts.HTTP {
		return runHTTP(s, opts)
	}
	return runStdio(s)
}

func newMCPServer() *server.MCPServer {
	return server.NewMCPServer(
		"next-dev-tools",
		"1.0.0",
		server.WithToolCapabilities(true),
		server.WithHooks(hooks.New()),
	)
}

// runHTTP serves MCP over SSE (used by Cursor remote URL and docker-compose mcp service).
func runHTTP(s *server.MCPServer, opts config.Options) error {
	// Public origin must match the client mcp.json URL (see config.ResolveBaseURL).
	baseURL := config.ResolveBaseURL(opts.BaseURL, opts.Addr)

	sse := server.NewSSEServer(s, server.WithBaseURL(baseURL))
	logger.StartHTTP(opts.Addr, baseURL)

	if err := sse.Start(opts.Addr); err != nil {
		return fmt.Errorf("SSE server: %w", err)
	}
	return nil
}

// runStdio speaks MCP on stdin/stdout (default for local Cursor / Claude Desktop).
func runStdio(s *server.MCPServer) error {
	logger.StartStdio()

	if err := server.ServeStdio(s); err != nil {
		return fmt.Errorf("stdio server: %w", err)
	}
	return nil
}
