# Next Dev Tools

基于 Next.js 的开发者工具集（**78+ 工具**），并提供 MCP 服务，可接入 Cursor、Claude Desktop 等 AI 客户端。

[English](README.md) · **中文**

## 效果预览

**首页** — 浏览 78+ 工具、搜索与切换语言。

![Next Dev Tools 首页](docs/images/home.png)

**MCP 接入** — 通过 stdio 或 SSE 连接 Cursor 等客户端（`/mcp` 页面）。

![MCP 接入说明](docs/images/mcp.png)

## 环境要求

- **Docker Compose**：Docker Engine 24+、Docker Compose v2
- **源码编译**：Node.js 20+、Go 1.24+

## 部署

### Docker Compose（推荐）

同时启动 Web 与 MCP：

```bash
docker compose up -d --build
```

| 服务 | 地址 |
|------|------|
| Web | http://localhost:3000 |
| MCP（SSE） | http://localhost:8080/sse |

公网部署时设置 MCP 对外地址（需与客户端 `mcp.json` 中的域名一致）：

```bash
# 在 docker-compose.yml 同级创建 .env
MCP_BASE_URL=https://mcp.example.com
```

```bash
docker compose logs -f    # 查看日志
docker compose down       # 停止
```

### 仅 Web（npm）

```bash
npm install
npm run dev          # 开发 → http://localhost:3000
npm run build && npm run start   # 生产（端口 3000）
```

### 仅 MCP

```bash
cd mcp-server
make build           # 生成 next-dev-tools-mcp
```

**HTTP/SSE：**

```bash
./next-dev-tools-mcp --http --addr :8080
# 公网：--base-url https://mcp.example.com  或环境变量 MCP_BASE_URL
```

**stdio**（本地 Cursor）：

```bash
./next-dev-tools-mcp
```

预编译包：[GitHub Releases](https://github.com/<OWNER>/next-dev-tools/releases)（`linux-amd64`、`linux-arm64`、`darwin-arm64`）。

## 使用

### Web

浏览器打开 http://localhost:3000。界面支持中英文，可在页面内切换。MCP 接入说明见 **/mcp** 页面。

### Cursor 接入 MCP

**stdio** — 编辑 `~/.cursor/mcp.json`（Windows：`%USERPROFILE%\.cursor\mcp.json`）：

```json
{
  "mcpServers": {
    "next-dev-tools": {
      "command": "/绝对路径/next-dev-tools-mcp",
      "args": []
    }
  }
}
```

**SSE** — 本地或远程：

```json
{
  "mcpServers": {
    "next-dev-tools": {
      "url": "http://localhost:8080/sse"
    }
  }
}
```

公网实例：客户端使用 `https://你的域名/sse`，服务端需配置相同的 `MCP_BASE_URL` 或 `--base-url`，否则会出现 origin 不匹配。

修改配置后请重启 AI 客户端。工具列表见 [`mcp-server/README.md`](mcp-server/README.md)。
