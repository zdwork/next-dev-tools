package tools

import "github.com/mark3labs/mcp-go/server"

// RegisterAll registers every tool category with the MCP server.
func RegisterAll(s *server.MCPServer) {
	RegisterEncoding(s)
	RegisterHashing(s)
	RegisterGenerators(s)
	RegisterFormats(s)
	RegisterConverters(s)
	RegisterParsers(s)
	RegisterNetwork(s)
	RegisterDevTools(s)
	RegisterMisc(s)
}
