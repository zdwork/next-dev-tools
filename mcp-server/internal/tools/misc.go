package tools

import (
	"context"
	"fmt"
	"math"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode"

	"github.com/gosimple/slug"
	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
)

func RegisterMisc(s *server.MCPServer) {
	s.AddTool(mcp.NewTool("http_status_info",
		mcp.WithDescription("Get information about an HTTP status code"),
		mcp.WithNumber("code", mcp.Description("HTTP status code (e.g. 404)")),
		mcp.WithString("search", mcp.Description("Search for status codes by keyword (e.g. 'not found')")),
	), httpStatusInfoHandler)

	s.AddTool(mcp.NewTool("mime_type_lookup",
		mcp.WithDescription("Look up the MIME type for a file extension, or find extensions for a MIME type"),
		mcp.WithString("input", mcp.Required(), mcp.Description("File extension (e.g. 'pdf') or MIME type (e.g. 'application/pdf')")),
	), mimeTypeLookupHandler)

	s.AddTool(mcp.NewTool("math_evaluate",
		mcp.WithDescription("Evaluate a basic mathematical expression"),
		mcp.WithString("expression", mcp.Required(), mcp.Description("Math expression (e.g. '2 + 3 * 4', '(10 / 2) ^ 3', 'sqrt(16)')")),
	), mathEvaluateHandler)

	s.AddTool(mcp.NewTool("word_count",
		mcp.WithDescription("Count words, characters, lines, sentences, and paragraphs in text"),
		mcp.WithString("text", mcp.Required(), mcp.Description("Text to analyze")),
	), wordCountHandler)

	s.AddTool(mcp.NewTool("case_convert",
		mcp.WithDescription("Convert text between different case styles"),
		mcp.WithString("text", mcp.Required(), mcp.Description("Text to convert")),
		mcp.WithString("to", mcp.Required(),
			mcp.Description("Target case: upper | lower | title | camel | pascal | snake | kebab | constant | dot")),
	), caseConvertHandler)

	s.AddTool(mcp.NewTool("slugify",
		mcp.WithDescription("Convert text to a URL-safe slug"),
		mcp.WithString("text", mcp.Required(), mcp.Description("Text to slugify")),
		mcp.WithString("separator", mcp.Description("Word separator (default '-')")),
	), slugifyHandler)

	s.AddTool(mcp.NewTool("string_obfuscate",
		mcp.WithDescription("Partially obfuscate a string (e.g. for masking sensitive data)"),
		mcp.WithString("text", mcp.Required(), mcp.Description("String to obfuscate")),
		mcp.WithNumber("reveal_start", mcp.Description("Characters to reveal at start (default 3)")),
		mcp.WithNumber("reveal_end", mcp.Description("Characters to reveal at end (default 3)")),
		mcp.WithString("mask_char", mcp.Description("Masking character (default '*')")),
	), stringObfuscateHandler)

	s.AddTool(mcp.NewTool("eta_calculate",
		mcp.WithDescription("Calculate ETA given completed work, total work, and elapsed time"),
		mcp.WithNumber("completed", mcp.Required(), mcp.Description("Units of work completed")),
		mcp.WithNumber("total", mcp.Required(), mcp.Description("Total units of work")),
		mcp.WithNumber("elapsed_seconds", mcp.Required(), mcp.Description("Elapsed time in seconds")),
	), etaCalculateHandler)

	s.AddTool(mcp.NewTool("numeronym_generate",
		mcp.WithDescription("Generate a numeronym for a word (e.g. 'internationalization' → 'i18n')"),
		mcp.WithString("text", mcp.Required(), mcp.Description("Word or phrase")),
	), numeronymGenerateHandler)

	s.AddTool(mcp.NewTool("password_strength_analyse",
		mcp.WithDescription("Analyse the strength of a password and provide improvement suggestions"),
		mcp.WithString("password", mcp.Required(), mcp.Description("Password to analyse")),
	), passwordStrengthAnalyseHandler)
}

var httpStatusCodes = map[int]struct {
	name        string
	description string
}{
	100: {"Continue", "The server has received the request headers and the client should proceed to send the body."},
	101: {"Switching Protocols", "The requester has asked the server to switch protocols."},
	102: {"Processing", "The server has received and is processing the request, but no response is available yet."},
	200: {"OK", "The request was successful."},
	201: {"Created", "The request was successful and a resource was created."},
	202: {"Accepted", "The request was accepted for processing, but the processing has not been completed."},
	204: {"No Content", "The request was successful but there is no content to send."},
	206: {"Partial Content", "The server is delivering only part of the resource due to a Range header."},
	301: {"Moved Permanently", "The resource has been permanently moved to a new URL."},
	302: {"Found", "The resource has been temporarily moved to a different URL."},
	304: {"Not Modified", "The client's cached version is up to date."},
	307: {"Temporary Redirect", "The request should be repeated with another URI; future requests can still use the original URI."},
	308: {"Permanent Redirect", "The request and all future requests should be repeated using another URI."},
	400: {"Bad Request", "The server could not understand the request due to invalid syntax."},
	401: {"Unauthorized", "Authentication is required and has failed or not been provided."},
	403: {"Forbidden", "The client does not have access rights to the content."},
	404: {"Not Found", "The server can not find the requested resource."},
	405: {"Method Not Allowed", "The request method is not supported for the requested resource."},
	408: {"Request Timeout", "The server timed out waiting for the request."},
	409: {"Conflict", "The request conflicts with the current state of the server."},
	410: {"Gone", "The content has been permanently deleted from the server."},
	422: {"Unprocessable Entity", "The request was well-formed but had semantic errors."},
	429: {"Too Many Requests", "The user has sent too many requests in a given amount of time."},
	500: {"Internal Server Error", "The server has encountered a situation it does not know how to handle."},
	501: {"Not Implemented", "The request method is not supported by the server."},
	502: {"Bad Gateway", "The server received an invalid response from an upstream server."},
	503: {"Service Unavailable", "The server is not ready to handle the request."},
	504: {"Gateway Timeout", "The server is acting as a gateway and did not get a response in time."},
}

func httpStatusInfoHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	if codeF, ok := req.GetArguments()["code"].(float64); ok {
		code := int(codeF)
		if info, found := httpStatusCodes[code]; found {
			return mcp.NewToolResultText(fmt.Sprintf(
				"Code:        %d\nName:        %s\nDescription: %s",
				code, info.name, info.description,
			)), nil
		}
		return mcp.NewToolResultText(fmt.Sprintf("Unknown status code: %d", code)), nil
	}
	if search, ok := req.GetArguments()["search"].(string); ok && search != "" {
		query := strings.ToLower(search)
		var results []string
		for code, info := range httpStatusCodes {
			if strings.Contains(strings.ToLower(info.name), query) ||
				strings.Contains(strings.ToLower(info.description), query) {
				results = append(results, fmt.Sprintf("%d %s: %s", code, info.name, info.description))
			}
		}
		if len(results) == 0 {
			return mcp.NewToolResultText(fmt.Sprintf("No status codes found matching %q", search)), nil
		}
		return mcp.NewToolResultText(strings.Join(results, "\n")), nil
	}
	// List all if no params given
	var sb strings.Builder
	for _, code := range []int{100, 101, 102, 200, 201, 202, 204, 206, 301, 302, 304, 307, 308, 400, 401, 403, 404, 405, 408, 409, 410, 422, 429, 500, 501, 502, 503, 504} {
		if info, ok := httpStatusCodes[code]; ok {
			sb.WriteString(fmt.Sprintf("%d %s\n", code, info.name))
		}
	}
	return mcp.NewToolResultText(strings.TrimRight(sb.String(), "\n")), nil
}

var mimeDB = map[string]string{
	"html":  "text/html",
	"htm":   "text/html",
	"css":   "text/css",
	"js":    "application/javascript",
	"ts":    "application/typescript",
	"json":  "application/json",
	"xml":   "application/xml",
	"yaml":  "application/x-yaml",
	"yml":   "application/x-yaml",
	"toml":  "application/toml",
	"txt":   "text/plain",
	"md":    "text/markdown",
	"csv":   "text/csv",
	"png":   "image/png",
	"jpg":   "image/jpeg",
	"jpeg":  "image/jpeg",
	"gif":   "image/gif",
	"svg":   "image/svg+xml",
	"webp":  "image/webp",
	"ico":   "image/x-icon",
	"pdf":   "application/pdf",
	"zip":   "application/zip",
	"tar":   "application/x-tar",
	"gz":    "application/gzip",
	"mp3":   "audio/mpeg",
	"mp4":   "video/mp4",
	"wav":   "audio/wav",
	"ogg":   "audio/ogg",
	"webm":  "video/webm",
	"woff":  "font/woff",
	"woff2": "font/woff2",
	"ttf":   "font/ttf",
	"otf":   "font/otf",
	"exe":   "application/octet-stream",
	"bin":   "application/octet-stream",
	"go":    "text/x-go",
	"py":    "text/x-python",
	"rs":    "text/x-rust",
	"java":  "text/x-java",
	"c":     "text/x-c",
	"cpp":   "text/x-c++",
	"sh":    "application/x-sh",
	"sql":   "application/sql",
}

func mimeTypeLookupHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	input = strings.TrimSpace(strings.ToLower(input))
	input = strings.TrimPrefix(input, ".")

	// Check if it looks like a MIME type
	if strings.Contains(input, "/") {
		var exts []string
		for ext, mime := range mimeDB {
			if mime == input {
				exts = append(exts, "."+ext)
			}
		}
		if len(exts) == 0 {
			return mcp.NewToolResultText(fmt.Sprintf("No extensions found for MIME type: %s", input)), nil
		}
		return mcp.NewToolResultText(fmt.Sprintf("MIME type: %s\nExtensions: %s", input, strings.Join(exts, ", "))), nil
	}

	if mime, ok := mimeDB[input]; ok {
		return mcp.NewToolResultText(fmt.Sprintf("Extension: .%s\nMIME type: %s", input, mime)), nil
	}
	return mcp.NewToolResultText(fmt.Sprintf("Unknown extension: .%s", input)), nil
}

// mathEvaluate implements a basic recursive-descent parser for arithmetic
func mathEvaluateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	expr, err := req.RequireString("expression")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	result, calcErr := evalExpression(strings.TrimSpace(expr))
	if calcErr != nil {
		return mcp.NewToolResultError(fmt.Sprintf("evaluation error: %v", calcErr)), nil
	}
	if result == math.Trunc(result) && math.Abs(result) < 1e15 {
		return mcp.NewToolResultText(fmt.Sprintf("%g", result)), nil
	}
	return mcp.NewToolResultText(strconv.FormatFloat(result, 'f', 10, 64)), nil
}

type mathParser struct {
	expr string
	pos  int
}

func evalExpression(expr string) (float64, error) {
	expr = strings.ReplaceAll(expr, " ", "")
	p := &mathParser{expr: expr}
	result, err := p.parseExpr()
	if err != nil {
		return 0, err
	}
	if p.pos != len(p.expr) {
		return 0, fmt.Errorf("unexpected character at position %d: %c", p.pos, p.expr[p.pos])
	}
	return result, nil
}

func (p *mathParser) peek() byte {
	if p.pos >= len(p.expr) {
		return 0
	}
	return p.expr[p.pos]
}

func (p *mathParser) parseExpr() (float64, error) {
	return p.parseAddSub()
}

func (p *mathParser) parseAddSub() (float64, error) {
	left, err := p.parseMulDiv()
	if err != nil {
		return 0, err
	}
	for p.peek() == '+' || p.peek() == '-' {
		op := p.peek()
		p.pos++
		right, err := p.parseMulDiv()
		if err != nil {
			return 0, err
		}
		if op == '+' {
			left += right
		} else {
			left -= right
		}
	}
	return left, nil
}

func (p *mathParser) parseMulDiv() (float64, error) {
	left, err := p.parsePow()
	if err != nil {
		return 0, err
	}
	for p.peek() == '*' || p.peek() == '/' || p.peek() == '%' {
		op := p.peek()
		p.pos++
		right, err := p.parsePow()
		if err != nil {
			return 0, err
		}
		switch op {
		case '*':
			left *= right
		case '/':
			if right == 0 {
				return 0, fmt.Errorf("division by zero")
			}
			left /= right
		case '%':
			left = math.Mod(left, right)
		}
	}
	return left, nil
}

func (p *mathParser) parsePow() (float64, error) {
	base, err := p.parseUnary()
	if err != nil {
		return 0, err
	}
	if p.peek() == '^' {
		p.pos++
		exp, err := p.parsePow() // right-associative
		if err != nil {
			return 0, err
		}
		return math.Pow(base, exp), nil
	}
	return base, nil
}

func (p *mathParser) parseUnary() (float64, error) {
	if p.peek() == '-' {
		p.pos++
		v, err := p.parseAtom()
		return -v, err
	}
	if p.peek() == '+' {
		p.pos++
	}
	return p.parseAtom()
}

var funcNames = map[string]func(float64) float64{
	"sqrt": math.Sqrt, "abs": math.Abs, "floor": math.Floor, "ceil": math.Ceil,
	"round": math.Round, "log": math.Log, "log2": math.Log2, "log10": math.Log10,
	"sin": math.Sin, "cos": math.Cos, "tan": math.Tan,
}

func (p *mathParser) parseAtom() (float64, error) {
	if p.peek() == '(' {
		p.pos++
		v, err := p.parseExpr()
		if err != nil {
			return 0, err
		}
		if p.peek() != ')' {
			return 0, fmt.Errorf("missing closing parenthesis")
		}
		p.pos++
		return v, nil
	}

	// Check for function names
	for name, fn := range funcNames {
		if strings.HasPrefix(p.expr[p.pos:], name+"(") {
			p.pos += len(name) + 1
			arg, err := p.parseExpr()
			if err != nil {
				return 0, err
			}
			if p.peek() != ')' {
				return 0, fmt.Errorf("missing closing parenthesis after %s", name)
			}
			p.pos++
			return fn(arg), nil
		}
	}

	// Constants
	if strings.HasPrefix(p.expr[p.pos:], "pi") {
		p.pos += 2
		return math.Pi, nil
	}
	if strings.HasPrefix(p.expr[p.pos:], "e") && (p.pos+1 >= len(p.expr) || !isDigit(p.expr[p.pos+1])) {
		p.pos++
		return math.E, nil
	}

	// Number
	start := p.pos
	if p.peek() == '.' || isDigit(p.peek()) {
		for p.pos < len(p.expr) && (isDigit(p.peek()) || p.peek() == '.') {
			p.pos++
		}
		// Scientific notation
		if p.pos < len(p.expr) && (p.expr[p.pos] == 'e' || p.expr[p.pos] == 'E') {
			p.pos++
			if p.pos < len(p.expr) && (p.expr[p.pos] == '+' || p.expr[p.pos] == '-') {
				p.pos++
			}
			for p.pos < len(p.expr) && isDigit(p.peek()) {
				p.pos++
			}
		}
		return strconv.ParseFloat(p.expr[start:p.pos], 64)
	}
	return 0, fmt.Errorf("unexpected character: %c", p.peek())
}

func isDigit(c byte) bool { return c >= '0' && c <= '9' }

func wordCountHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	text, err := req.RequireString("text")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	words := len(strings.Fields(text))
	chars := len(text)
	charsNoSpace := len(strings.ReplaceAll(text, " ", ""))
	charsNoSpace = len(regexp.MustCompile(`\s`).ReplaceAllString(text, ""))
	lines := len(strings.Split(text, "\n"))
	sentences := len(regexp.MustCompile(`[.!?]+`).FindAllString(text, -1))
	paragraphs := len(regexp.MustCompile(`\n\s*\n`).FindAllString(text, -1)) + 1
	if strings.TrimSpace(text) == "" {
		paragraphs = 0
	}

	return mcp.NewToolResultText(fmt.Sprintf(
		"Words:              %d\nCharacters:         %d\nChars (no spaces):  %d\nLines:              %d\nSentences:          ~%d\nParagraphs:         ~%d",
		words, chars, charsNoSpace, lines, sentences, paragraphs,
	)), nil
}

func caseConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	text, err := req.RequireString("text")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	to, err := req.RequireString("to")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}

	words := splitIntoWords(text)

	switch strings.ToLower(to) {
	case "upper":
		return mcp.NewToolResultText(strings.ToUpper(text)), nil
	case "lower":
		return mcp.NewToolResultText(strings.ToLower(text)), nil
	case "title":
		return mcp.NewToolResultText(strings.Title(strings.ToLower(text))), nil //nolint:staticcheck
	case "camel":
		result := ""
		for i, w := range words {
			if i == 0 {
				result += strings.ToLower(w)
			} else {
				result += capitalize(w)
			}
		}
		return mcp.NewToolResultText(result), nil
	case "pascal":
		result := ""
		for _, w := range words {
			result += capitalize(w)
		}
		return mcp.NewToolResultText(result), nil
	case "snake":
		result := strings.Join(lowerWords(words), "_")
		return mcp.NewToolResultText(result), nil
	case "kebab":
		result := strings.Join(lowerWords(words), "-")
		return mcp.NewToolResultText(result), nil
	case "constant":
		result := strings.Join(upperWords(words), "_")
		return mcp.NewToolResultText(result), nil
	case "dot":
		result := strings.Join(lowerWords(words), ".")
		return mcp.NewToolResultText(result), nil
	default:
		return mcp.NewToolResultError("unknown case: use upper|lower|title|camel|pascal|snake|kebab|constant|dot"), nil
	}
}

func splitIntoWords(text string) []string {
	// Split on spaces, underscores, hyphens, and camelCase boundaries
	re := regexp.MustCompile(`[_\-\s]+`)
	parts := re.Split(text, -1)
	var words []string
	for _, p := range parts {
		if p == "" {
			continue
		}
		// Further split camelCase/PascalCase
		sub := splitCamelCase(p)
		words = append(words, sub...)
	}
	return words
}

func splitCamelCase(s string) []string {
	var words []string
	var current strings.Builder
	for i, r := range s {
		if i > 0 && unicode.IsUpper(r) && !unicode.IsUpper(rune(s[i-1])) {
			if current.Len() > 0 {
				words = append(words, current.String())
				current.Reset()
			}
		}
		current.WriteRune(r)
	}
	if current.Len() > 0 {
		words = append(words, current.String())
	}
	return words
}

func capitalize(s string) string {
	if s == "" {
		return ""
	}
	return strings.ToUpper(s[:1]) + strings.ToLower(s[1:])
}

func lowerWords(words []string) []string {
	result := make([]string, len(words))
	for i, w := range words {
		result[i] = strings.ToLower(w)
	}
	return result
}

func upperWords(words []string) []string {
	result := make([]string, len(words))
	for i, w := range words {
		result[i] = strings.ToUpper(w)
	}
	return result
}

func slugifyHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	text, err := req.RequireString("text")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	separator, _ := req.GetArguments()["separator"].(string)
	if separator == "" {
		separator = "-"
	}
	slug.CustomSub = map[string]string{}
	result := slug.Make(text)
	if separator != "-" {
		result = strings.ReplaceAll(result, "-", separator)
	}
	return mcp.NewToolResultText(result), nil
}

func stringObfuscateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	text, err := req.RequireString("text")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	revealStart := 3
	revealEnd := 3
	maskChar := "*"

	if v, ok := req.GetArguments()["reveal_start"].(float64); ok {
		revealStart = int(v)
	}
	if v, ok := req.GetArguments()["reveal_end"].(float64); ok {
		revealEnd = int(v)
	}
	if v, ok := req.GetArguments()["mask_char"].(string); ok && v != "" {
		maskChar = string([]rune(v)[:1])
	}

	runes := []rune(text)
	n := len(runes)
	if revealStart+revealEnd >= n {
		// Mask everything except first char
		if n <= 1 {
			return mcp.NewToolResultText(strings.Repeat(maskChar, n)), nil
		}
		revealStart = 1
		revealEnd = 0
	}
	maskLen := n - revealStart - revealEnd
	result := string(runes[:revealStart]) + strings.Repeat(maskChar, maskLen) + string(runes[n-revealEnd:])
	return mcp.NewToolResultText(result), nil
}

func etaCalculateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	completed, ok1 := req.GetArguments()["completed"].(float64)
	total, ok2 := req.GetArguments()["total"].(float64)
	elapsedSec, ok3 := req.GetArguments()["elapsed_seconds"].(float64)

	if !ok1 || !ok2 || !ok3 {
		return mcp.NewToolResultError("completed, total, and elapsed_seconds are required numbers"), nil
	}
	if completed <= 0 {
		return mcp.NewToolResultError("completed must be > 0"), nil
	}
	if total <= 0 || total < completed {
		return mcp.NewToolResultError("total must be >= completed and > 0"), nil
	}

	progress := completed / total * 100
	rate := completed / elapsedSec // units per second
	remaining := total - completed
	etaSec := remaining / rate

	etaDur := time.Duration(etaSec * float64(time.Second))
	elapsed := time.Duration(elapsedSec * float64(time.Second))

	return mcp.NewToolResultText(fmt.Sprintf(
		"Progress:   %.2f%%\nCompleted:  %.0f / %.0f\nElapsed:    %s\nRate:       %.2f units/s\nRemaining:  %.0f units\nETA:        %s\nFinish at:  %s",
		progress, completed, total,
		formatDuration(elapsed),
		rate, remaining,
		formatDuration(etaDur),
		time.Now().Add(etaDur).Format("2006-01-02 15:04:05"),
	)), nil
}

func formatDuration(d time.Duration) string {
	h := int(d.Hours())
	m := int(d.Minutes()) % 60
	s := int(d.Seconds()) % 60
	if h > 0 {
		return fmt.Sprintf("%dh %dm %ds", h, m, s)
	}
	if m > 0 {
		return fmt.Sprintf("%dm %ds", m, s)
	}
	return fmt.Sprintf("%ds", s)
}

func numeronymGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	text, err := req.RequireString("text")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	words := strings.Fields(text)
	var results []string
	for _, word := range words {
		runes := []rune(word)
		if len(runes) <= 2 {
			results = append(results, word)
		} else {
			numeronym := fmt.Sprintf("%c%d%c",
				runes[0], len(runes)-2, runes[len(runes)-1])
			results = append(results, numeronym)
		}
	}
	return mcp.NewToolResultText(strings.Join(results, " ")), nil
}

func passwordStrengthAnalyseHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	password, err := req.RequireString("password")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}

	length := len([]rune(password))
	hasLower := regexp.MustCompile(`[a-z]`).MatchString(password)
	hasUpper := regexp.MustCompile(`[A-Z]`).MatchString(password)
	hasDigit := regexp.MustCompile(`[0-9]`).MatchString(password)
	hasSymbol := regexp.MustCompile(`[^a-zA-Z0-9]`).MatchString(password)

	score := 0
	if length >= 8 {
		score++
	}
	if length >= 12 {
		score++
	}
	if length >= 16 {
		score++
	}
	if hasLower {
		score++
	}
	if hasUpper {
		score++
	}
	if hasDigit {
		score++
	}
	if hasSymbol {
		score++
	}

	strength := ""
	switch {
	case score <= 2:
		strength = "Very Weak"
	case score <= 3:
		strength = "Weak"
	case score <= 4:
		strength = "Fair"
	case score <= 5:
		strength = "Good"
	case score <= 6:
		strength = "Strong"
	default:
		strength = "Very Strong"
	}

	var suggestions []string
	if length < 12 {
		suggestions = append(suggestions, "Use at least 12 characters")
	}
	if !hasLower {
		suggestions = append(suggestions, "Add lowercase letters")
	}
	if !hasUpper {
		suggestions = append(suggestions, "Add uppercase letters")
	}
	if !hasDigit {
		suggestions = append(suggestions, "Add numbers")
	}
	if !hasSymbol {
		suggestions = append(suggestions, "Add special characters (!@#$...)")
	}

	result := fmt.Sprintf("Length:     %d\nStrength:   %s\nScore:      %d/7\n\nCharacter types:\n  Lowercase: %v\n  Uppercase: %v\n  Digits:    %v\n  Symbols:   %v",
		length, strength, score, hasLower, hasUpper, hasDigit, hasSymbol)
	if len(suggestions) > 0 {
		result += "\n\nSuggestions:\n  - " + strings.Join(suggestions, "\n  - ")
	}
	return mcp.NewToolResultText(result), nil
}
