package hooks

import (
	"context"
	"encoding/json"
	"sync"
	"time"

	"next-dev-tools-mcp/internal/logger"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
)

// New builds and returns the MCP server hooks with request logging.
func New() *server.Hooks {
	h := &server.Hooks{}
	t := newCallTimer()

	h.AddBeforeCallTool(logCall)
	h.AddBeforeCallTool(t.before)
	h.AddAfterCallTool(t.after)
	h.AddOnRegisterSession(logConnect)
	h.AddOnUnregisterSession(logDisconnect)

	return h
}

// logCall prints the tool name and arguments before execution.
func logCall(_ context.Context, _ any, req *mcp.CallToolRequest) {
	argsJSON, _ := json.Marshal(req.GetArguments())
	logger.Call(req.Params.Name, argsJSON)
}

// logConnect prints a message when a new SSE session is established.
func logConnect(_ context.Context, session server.ClientSession) {
	logger.Connect(session.SessionID())
}

// logDisconnect prints a message when an SSE session ends.
func logDisconnect(_ context.Context, session server.ClientSession) {
	logger.Disconnect(session.SessionID())
}

// callTimer tracks per-call start times to compute elapsed duration.
type callTimer struct {
	mu    sync.Mutex
	start map[any]time.Time
}

func newCallTimer() *callTimer {
	return &callTimer{start: make(map[any]time.Time)}
}

func (t *callTimer) before(_ context.Context, id any, _ *mcp.CallToolRequest) {
	t.mu.Lock()
	t.start[id] = time.Now()
	t.mu.Unlock()
}

func (t *callTimer) after(_ context.Context, id any, req *mcp.CallToolRequest, result any) {
	t.mu.Lock()
	elapsed := time.Since(t.start[id])
	delete(t.start, id)
	t.mu.Unlock()

	status := "ok"
	if r, ok := result.(*mcp.CallToolResult); ok && r != nil && r.IsError {
		status = "error"
	}
	logger.Done(req.Params.Name, status, elapsed)
}
