# next-dev-tools MCP Server

A Go-based MCP (Model Context Protocol) server exposing 78 developer utility tools, mirroring the functionality of the next-dev-tools web app.

## Build

```bash
cd mcp-server

# Current platform (macOS)
make build

# Linux x86_64
make linux-amd64

# Linux ARM64 (AWS Graviton / Raspberry Pi)
make linux-arm64

# All targets at once
make all
```

> All binaries are statically linked (`CGO_ENABLED=0`) with no external dependencies — copy the binary and run directly.

Build artifacts:

| Target | Output file |
|--------|-------------|
| `make build` | `next-dev-tools-mcp` |
| `make linux-amd64` | `next-dev-tools-mcp-linux-amd64` |
| `make linux-arm64` | `next-dev-tools-mcp-linux-arm64` |
| `make darwin-arm64` | `next-dev-tools-mcp-darwin-arm64` |

Or build manually:

```bash
go build -o next-dev-tools-mcp .
```

## Docker

```bash
# Build image (auto-targets Linux)
docker build -t next-dev-tools-mcp .

# Run HTTP/SSE server on port 8080
docker run -p 8080:8080 next-dev-tools-mcp
```

## Run

**stdio mode** (default, for Cursor / Claude Desktop):
```bash
./next-dev-tools-mcp
```

**HTTP/SSE mode** (for remote access):
```bash
./next-dev-tools-mcp --http --addr :8080
# SSE endpoint: http://localhost:8080/sse
```

## Cursor Integration

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "next-dev-tools": {
      "type": "stdio",
      "command": "/absolute/path/to/mcp-server/next-dev-tools-mcp",
      "args": []
    }
  }
}
```

Example (replace with your actual path):

```json
{
  "mcpServers": {
    "next-dev-tools": {
      "type": "stdio",
      "command": "/Users/you/next-dev-tools/mcp-server/next-dev-tools-mcp",
      "args": []
    }
  }
}
```

**SSE mode** (HTTP):

```json
{
  "mcpServers": {
    "next-dev-tools": {
      "url": "http://localhost:8080/sse"
    }
  }
}
```

## Tool Categories

| Category       | Tools |
|----------------|-------|
| Encoding       | base64_encode/decode, url_encode/decode, html_entities_encode/decode, text_to_binary/binary_to_text, text_to_nato, text_to_unicode |
| Hashing        | hash_text, hmac_generate, bcrypt_hash/verify, encrypt_text/decrypt_text, rsa_key_pair_generate |
| Generators     | uuid_generate, ulid_generate, password_generate, token_generate, lorem_ipsum, otp_generate/validate, bip39_generate, mac_address_generate, random_port, basic_auth_generate |
| Formats        | json_format/minify/diff, json_to_yaml/xml/csv/toml, yaml_to_json/toml, toml_to_json/yaml, xml_to_json, xml_format, yaml_view |
| Converters     | timestamp_convert, datetime_convert, temperature_convert, byte_unit_convert, integer_base_convert, color_convert, roman_numeral_convert, percentage_calculate |
| Parsers        | jwt_parse, url_parse, user_agent_parse, phone_parse, iban_validate, email_normalize |
| Network        | ipv4_subnet, ipv4_range_expand, ipv4_address_convert, ipv6_ula_generate, mac_address_lookup |
| Dev Tools      | regex_test, crontab_generate, crontab_next_runs, chmod_calculate, docker_run_to_compose, text_diff, qr_code_generate |
| Misc           | http_status_info, mime_type_lookup, math_evaluate, word_count, case_convert, slugify, string_obfuscate, eta_calculate, numeronym_generate, password_strength_analyse |
