package main

import (
	"next-dev-tools-mcp/internal/app"
	"next-dev-tools-mcp/internal/config"
	"next-dev-tools-mcp/internal/logger"
)

func main() {
	if err := app.Run(config.ParseFlags()); err != nil {
		logger.Fatal(err)
	}
}
