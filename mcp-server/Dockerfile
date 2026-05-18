# Multi-stage build: compile Go binary; final image contains only the runtime
FROM golang:1.26.3-alpine AS builder

# Faster module downloads in CN; matches local `go env -w GOPROXY`
ENV GO111MODULE=on \
    GOPROXY=https://goproxy.cn,direct

WORKDIR /src

# Copy module manifests first for better layer cache on source-only changes
COPY go.mod go.sum ./
RUN go mod download

COPY . .

# Static binary, strip debug symbols
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /next-dev-tools-mcp .

# Minimal runtime image
FROM alpine:3.21

RUN addgroup -S app && adduser -S app -G app

COPY --from=builder /next-dev-tools-mcp /usr/local/bin/next-dev-tools-mcp

USER app
EXPOSE 8080

# HTTP mode on port 8080
ENTRYPOINT ["/usr/local/bin/next-dev-tools-mcp", "--http", "--addr", ":8080"]
