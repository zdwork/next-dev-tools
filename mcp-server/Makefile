BIN      := next-dev-tools-mcp
VERSION  ?= $(shell git describe --tags --always --dirty 2>/dev/null || echo "dev")
LDFLAGS  := -s -w -X main.version=$(VERSION)
BUILD    := CGO_ENABLED=0 go build -ldflags="$(LDFLAGS)"

.PHONY: all build linux linux-amd64 linux-arm64 darwin darwin-arm64 clean

## build: compile for the current platform
build:
	$(BUILD) -o $(BIN) .

## linux: build both Linux targets
linux: linux-amd64 linux-arm64

## linux-amd64: build for Linux x86_64
linux-amd64:
	GOOS=linux GOARCH=amd64 $(BUILD) -o $(BIN)-linux-amd64 .

## linux-arm64: build for Linux ARM64 (Graviton / Raspberry Pi)
linux-arm64:
	GOOS=linux GOARCH=arm64 $(BUILD) -o $(BIN)-linux-arm64 .

## darwin-arm64: build for macOS Apple Silicon
darwin-arm64:
	GOOS=darwin GOARCH=arm64 $(BUILD) -o $(BIN)-darwin-arm64 .

## all: build all targets
all: linux-amd64 linux-arm64 darwin-arm64

## clean: remove all build artifacts
clean:
	rm -f $(BIN) $(BIN)-linux-* $(BIN)-darwin-*

## help: show this help
help:
	@sed -n 's/^## //p' $(MAKEFILE_LIST) | column -t -s ':' | sed -e 's/^/ /'
