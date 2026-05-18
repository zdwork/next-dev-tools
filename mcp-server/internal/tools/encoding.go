package tools

import (
	"context"
	"encoding/base64"
	"fmt"
	"html"
	"net/url"
	"strings"
	"unicode"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
)

// NATO alphabet mapping
var natoAlphabet = map[rune]string{
	'a': "Alpha", 'b': "Bravo", 'c': "Charlie", 'd': "Delta", 'e': "Echo",
	'f': "Foxtrot", 'g': "Golf", 'h': "Hotel", 'i': "India", 'j': "Juliet",
	'k': "Kilo", 'l': "Lima", 'm': "Mike", 'n': "November", 'o': "Oscar",
	'p': "Papa", 'q': "Quebec", 'r': "Romeo", 's': "Sierra", 't': "Tango",
	'u': "Uniform", 'v': "Victor", 'w': "Whiskey", 'x': "X-ray", 'y': "Yankee",
	'z': "Zulu",
	'0': "Zero", '1': "One", '2': "Two", '3': "Three", '4': "Four",
	'5': "Five", '6': "Six", '7': "Seven", '8': "Eight", '9': "Nine",
}

func RegisterEncoding(s *server.MCPServer) {
	// base64_encode
	s.AddTool(mcp.NewTool("base64_encode",
		mcp.WithDescription("Encode text or binary data to Base64"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Text to encode")),
		mcp.WithString("variant", mcp.Description("Encoding variant: 'standard' (default) or 'url-safe'")),
	), base64EncodeHandler)

	// base64_decode
	s.AddTool(mcp.NewTool("base64_decode",
		mcp.WithDescription("Decode a Base64 string back to text"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Base64 string to decode")),
		mcp.WithString("variant", mcp.Description("Encoding variant: 'standard' (default) or 'url-safe'")),
	), base64DecodeHandler)

	// url_encode
	s.AddTool(mcp.NewTool("url_encode",
		mcp.WithDescription("Percent-encode a string for use in a URL"),
		mcp.WithString("input", mcp.Required(), mcp.Description("String to URL-encode")),
	), urlEncodeHandler)

	// url_decode
	s.AddTool(mcp.NewTool("url_decode",
		mcp.WithDescription("Decode a percent-encoded URL string"),
		mcp.WithString("input", mcp.Required(), mcp.Description("URL-encoded string to decode")),
	), urlDecodeHandler)

	// html_entities_encode
	s.AddTool(mcp.NewTool("html_entities_encode",
		mcp.WithDescription("Escape special characters to HTML entities (e.g. < → &lt;)"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Text to encode")),
	), htmlEntitiesEncodeHandler)

	// html_entities_decode
	s.AddTool(mcp.NewTool("html_entities_decode",
		mcp.WithDescription("Unescape HTML entities back to plain text (e.g. &lt; → <)"),
		mcp.WithString("input", mcp.Required(), mcp.Description("HTML-encoded text to decode")),
	), htmlEntitiesDecodeHandler)

	// text_to_binary
	s.AddTool(mcp.NewTool("text_to_binary",
		mcp.WithDescription("Convert text to space-separated binary (8-bit) representation"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Text to convert")),
	), textToBinaryHandler)

	// binary_to_text
	s.AddTool(mcp.NewTool("binary_to_text",
		mcp.WithDescription("Convert space-separated binary string back to text"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Binary string (space-separated 8-bit groups)")),
	), binaryToTextHandler)

	// text_to_nato
	s.AddTool(mcp.NewTool("text_to_nato",
		mcp.WithDescription("Convert text to NATO phonetic alphabet (e.g. 'abc' → 'Alpha Bravo Charlie')"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Text to convert")),
	), textToNatoHandler)

	// text_to_unicode
	s.AddTool(mcp.NewTool("text_to_unicode",
		mcp.WithDescription("Show Unicode code points for each character in the input text"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Text to inspect")),
	), textToUnicodeHandler)
}

func base64EncodeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	variant, _ := req.GetArguments()["variant"].(string)
	var result string
	if variant == "url-safe" {
		result = base64.URLEncoding.EncodeToString([]byte(input))
	} else {
		result = base64.StdEncoding.EncodeToString([]byte(input))
	}
	return mcp.NewToolResultText(result), nil
}

func base64DecodeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	variant, _ := req.GetArguments()["variant"].(string)
	var decoded []byte
	if variant == "url-safe" {
		decoded, err = base64.URLEncoding.DecodeString(input)
	} else {
		decoded, err = base64.StdEncoding.DecodeString(strings.TrimSpace(input))
		if err != nil {
			decoded, err = base64.RawStdEncoding.DecodeString(strings.TrimSpace(input))
		}
	}
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("decode error: %v", err)), nil
	}
	return mcp.NewToolResultText(string(decoded)), nil
}

func urlEncodeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(url.QueryEscape(input)), nil
}

func urlDecodeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	decoded, err := url.QueryUnescape(input)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("decode error: %v", err)), nil
	}
	return mcp.NewToolResultText(decoded), nil
}

func htmlEntitiesEncodeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(html.EscapeString(input)), nil
}

func htmlEntitiesDecodeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(html.UnescapeString(input)), nil
}

func textToBinaryHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	parts := make([]string, 0, len(input))
	for _, b := range []byte(input) {
		parts = append(parts, fmt.Sprintf("%08b", b))
	}
	return mcp.NewToolResultText(strings.Join(parts, " ")), nil
}

func binaryToTextHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	parts := strings.Fields(input)
	var sb strings.Builder
	for _, p := range parts {
		var b byte
		if _, err := fmt.Sscanf(p, "%b", &b); err != nil {
			return mcp.NewToolResultError(fmt.Sprintf("invalid binary segment %q: %v", p, err)), nil
		}
		sb.WriteByte(b)
	}
	return mcp.NewToolResultText(sb.String()), nil
}

func textToNatoHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var parts []string
	for _, r := range input {
		if r == ' ' {
			parts = append(parts, "[Space]")
			continue
		}
		lower := unicode.ToLower(r)
		if word, ok := natoAlphabet[lower]; ok {
			parts = append(parts, word)
		} else {
			parts = append(parts, string(r))
		}
	}
	return mcp.NewToolResultText(strings.Join(parts, " ")), nil
}

func textToUnicodeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var sb strings.Builder
	for _, r := range input {
		sb.WriteString(fmt.Sprintf("U+%04X (%c)  ", r, r))
	}
	return mcp.NewToolResultText(strings.TrimSpace(sb.String())), nil
}
