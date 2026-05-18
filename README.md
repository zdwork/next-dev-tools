# Next Dev Tools

78+ developer utilities as a Next.js web app, with an MCP server for Cursor, Claude Desktop, and other AI clients.

**English** · [中文](README.zh-CN.md)

## Screenshots

**Home** — browse 78+ tools, search, and switch language.

![Next Dev Tools home](docs/images/home.png)

**MCP setup** — connect Cursor and other clients via stdio or SSE (`/mcp`).

![MCP setup guide](docs/images/mcp.png)

## Requirements

- **Docker Compose**: Docker Engine 24+ and Docker Compose v2
- **From source**: Node.js 20+, Go 1.24+

## Deploy

### Docker Compose (recommended)

Runs web + MCP together:

```bash
docker compose up -d --build
```

| Service | URL |
|---------|-----|
| Web | http://localhost:3000 |
| MCP (SSE) | http://localhost:8080/sse |

For public deployment, set the MCP base URL (must match the `url` in client config):

```bash
# .env next to docker-compose.yml
MCP_BASE_URL=https://mcp.example.com
```

```bash
docker compose logs -f    # logs
docker compose down       # stop
```

### Web only (npm)

```bash
npm install
npm run dev          # dev → http://localhost:3000
npm run build && npm run start   # production (port 3000)
```

### MCP only

```bash
cd mcp-server
make build           # → next-dev-tools-mcp
```

**HTTP/SSE:**

```bash
./next-dev-tools-mcp --http --addr :8080
# Public: --base-url https://mcp.example.com  (or MCP_BASE_URL)
```

**stdio** (local Cursor):

```bash
./next-dev-tools-mcp
```

Pre-built binaries: [GitHub Releases](https://github.com/<OWNER>/next-dev-tools/releases) (`linux-amd64`, `linux-arm64`, `darwin-arm64`).

## Usage

### Web

Open http://localhost:3000. UI supports English and 中文; switch language in the app. MCP setup guide: **/mcp**.

### MCP in Cursor

**stdio** — `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "next-dev-tools": {
      "command": "/absolute/path/to/next-dev-tools-mcp",
      "args": []
    }
  }
}
```

**SSE** — local or remote:

```json
{
  "mcpServers": {
    "next-dev-tools": {
      "url": "http://localhost:8080/sse"
    }
  }
}
```

Public instance: use `https://your-domain/sse` and set `MCP_BASE_URL` (or `--base-url`) on the server to the same origin.

Restart the AI client after editing config. Tool list: [`mcp-server/README.md`](mcp-server/README.md).
