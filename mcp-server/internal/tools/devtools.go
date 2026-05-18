package tools

import (
	"context"
	"encoding/base64"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
	"github.com/sergi/go-diff/diffmatchpatch"
	qrcode "github.com/skip2/go-qrcode"
)

func RegisterDevTools(s *server.MCPServer) {
	s.AddTool(mcp.NewTool("regex_test",
		mcp.WithDescription("Test a regular expression against text and return all matches"),
		mcp.WithString("pattern", mcp.Required(), mcp.Description("Regular expression pattern")),
		mcp.WithString("text", mcp.Required(), mcp.Description("Text to test against")),
		mcp.WithBoolean("case_insensitive", mcp.Description("Case-insensitive matching (default false)")),
		mcp.WithBoolean("multiline", mcp.Description("Multi-line mode where ^ and $ match line boundaries (default false)")),
		mcp.WithBoolean("global", mcp.Description("Find all matches (default true)")),
	), regexTestHandler)

	s.AddTool(mcp.NewTool("crontab_generate",
		mcp.WithDescription("Generate a crontab expression from a human description, or describe an existing cron expression"),
		mcp.WithString("expression", mcp.Description("Existing cron expression to describe (e.g. '0 9 * * 1-5')")),
		mcp.WithString("description", mcp.Description("Human description to generate a cron expression from (e.g. 'every day at 9am on weekdays')")),
	), crontabHandler)

	s.AddTool(mcp.NewTool("chmod_calculate",
		mcp.WithDescription("Convert between chmod numeric and symbolic permission representations"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Octal number (e.g. '755') or symbolic string (e.g. 'rwxr-xr-x')")),
	), chmodCalculateHandler)

	s.AddTool(mcp.NewTool("docker_run_to_compose",
		mcp.WithDescription("Convert a docker run command to a Docker Compose service definition"),
		mcp.WithString("command", mcp.Required(), mcp.Description("docker run command (e.g. 'docker run -d -p 80:80 --name web nginx')")),
	), dockerRunToComposeHandler)

	s.AddTool(mcp.NewTool("text_diff",
		mcp.WithDescription("Show a line-by-line diff between two text strings"),
		mcp.WithString("left", mcp.Required(), mcp.Description("Left (original) text")),
		mcp.WithString("right", mcp.Required(), mcp.Description("Right (modified) text")),
	), textDiffHandler)

	s.AddTool(mcp.NewTool("qr_code_generate",
		mcp.WithDescription("Generate a QR code for text or a URL and return it as a base64-encoded PNG"),
		mcp.WithString("content", mcp.Required(), mcp.Description("Content to encode in the QR code")),
		mcp.WithNumber("size", mcp.Description("Image size in pixels (64-1024, default 256)")),
	), qrCodeGenerateHandler)

	s.AddTool(mcp.NewTool("crontab_next_runs",
		mcp.WithDescription("Show the next N scheduled times for a cron expression"),
		mcp.WithString("expression", mcp.Required(), mcp.Description("5-field cron expression")),
		mcp.WithNumber("count", mcp.Description("Number of next runs to show (1-20, default 5)")),
	), crontabNextRunsHandler)
}

func regexTestHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	pattern, err := req.RequireString("pattern")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	text, err := req.RequireString("text")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	caseInsensitive, _ := req.GetArguments()["case_insensitive"].(bool)
	multiline, _ := req.GetArguments()["multiline"].(bool)

	flags := ""
	if caseInsensitive {
		flags += "i"
	}
	if multiline {
		flags += "m"
	}
	if flags != "" {
		pattern = "(?" + flags + ")" + pattern
	}

	re, err := regexp.Compile(pattern)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid regex: %v", err)), nil
	}

	global := true
	if g, ok := req.GetArguments()["global"].(bool); ok {
		global = g
	}

	var matches []string
	if global {
		all := re.FindAllString(text, -1)
		matches = all
	} else {
		m := re.FindString(text)
		if m != "" {
			matches = []string{m}
		}
	}

	if len(matches) == 0 {
		return mcp.NewToolResultText("No matches found"), nil
	}
	var sb strings.Builder
	sb.WriteString(fmt.Sprintf("Found %d match(es):\n", len(matches)))
	for i, m := range matches {
		sb.WriteString(fmt.Sprintf("[%d] %q\n", i+1, m))
	}
	// Named groups
	names := re.SubexpNames()
	hasNamed := false
	for _, n := range names {
		if n != "" {
			hasNamed = true
			break
		}
	}
	if hasNamed {
		sb.WriteString("\nNamed groups from first match:\n")
		m := re.FindStringSubmatch(text)
		if m != nil {
			for i, name := range names {
				if name != "" && i < len(m) {
					sb.WriteString(fmt.Sprintf("  %s: %q\n", name, m[i]))
				}
			}
		}
	}
	return mcp.NewToolResultText(strings.TrimRight(sb.String(), "\n")), nil
}

var cronDescriptions = map[string]string{
	"* * * * *":     "Every minute",
	"0 * * * *":     "Every hour",
	"0 0 * * *":     "Every day at midnight",
	"0 9 * * *":     "Every day at 9:00 AM",
	"0 0 * * 0":     "Every Sunday at midnight",
	"0 0 1 * *":     "First day of every month at midnight",
	"0 0 1 1 *":     "Once a year on January 1st at midnight",
	"*/5 * * * *":   "Every 5 minutes",
	"*/15 * * * *":  "Every 15 minutes",
	"*/30 * * * *":  "Every 30 minutes",
	"0 9-17 * * *":  "Every hour from 9 AM to 5 PM",
	"0 9 * * 1-5":   "Every weekday at 9:00 AM",
	"0 0 * * 1":     "Every Monday at midnight",
	"0 12 * * *":    "Every day at noon",
	"0 0 */2 * *":   "Every 2 days at midnight",
	"@hourly":       "0 * * * *",
	"@daily":        "0 0 * * *",
	"@weekly":       "0 0 * * 0",
	"@monthly":      "0 0 1 * *",
	"@yearly":       "0 0 1 1 *",
	"@annually":     "0 0 1 1 *",
	"@midnight":     "0 0 * * *",
	"@reboot":       "Run at startup",
}

func crontabHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	expression, _ := req.GetArguments()["expression"].(string)
	description, _ := req.GetArguments()["description"].(string)

	if expression == "" && description == "" {
		return mcp.NewToolResultError("provide either 'expression' or 'description'"), nil
	}

	if expression != "" {
		// Describe expression
		if desc, ok := cronDescriptions[strings.TrimSpace(expression)]; ok {
			return mcp.NewToolResultText(fmt.Sprintf("Expression: %s\nMeaning: %s", expression, desc)), nil
		}
		return mcp.NewToolResultText(describeCronExpression(strings.TrimSpace(expression))), nil
	}

	// Generate expression from description keyword matching
	desc := strings.ToLower(description)
	switch {
	case strings.Contains(desc, "every minute"):
		return mcp.NewToolResultText("* * * * *"), nil
	case strings.Contains(desc, "every hour"):
		return mcp.NewToolResultText("0 * * * *"), nil
	case strings.Contains(desc, "every day") && strings.Contains(desc, "midnight"):
		return mcp.NewToolResultText("0 0 * * *"), nil
	case strings.Contains(desc, "every day") && strings.Contains(desc, "noon"):
		return mcp.NewToolResultText("0 12 * * *"), nil
	case strings.Contains(desc, "every weekday"):
		return mcp.NewToolResultText("0 0 * * 1-5"), nil
	case strings.Contains(desc, "every monday"):
		return mcp.NewToolResultText("0 0 * * 1"), nil
	case strings.Contains(desc, "every sunday"):
		return mcp.NewToolResultText("0 0 * * 0"), nil
	case strings.Contains(desc, "every week"):
		return mcp.NewToolResultText("0 0 * * 0"), nil
	case strings.Contains(desc, "every month"):
		return mcp.NewToolResultText("0 0 1 * *"), nil
	case strings.Contains(desc, "every year") || strings.Contains(desc, "annually"):
		return mcp.NewToolResultText("0 0 1 1 *"), nil
	default:
		return mcp.NewToolResultText(fmt.Sprintf(
			"Could not auto-generate cron expression for: %q\n\nCommon examples:\n"+
				"  Every minute:         * * * * *\n"+
				"  Every hour:           0 * * * *\n"+
				"  Every day midnight:   0 0 * * *\n"+
				"  Every weekday 9 AM:   0 9 * * 1-5\n"+
				"  Every Sunday:         0 0 * * 0\n"+
				"  Every 1st of month:   0 0 1 * *",
			description)), nil
	}
}

func describeCronExpression(expr string) string {
	fields := strings.Fields(expr)
	if len(fields) != 5 {
		return fmt.Sprintf("Expression: %s\n(Provide exactly 5 fields: minute hour day-of-month month day-of-week)", expr)
	}
	names := []string{"Minute", "Hour", "Day-of-month", "Month", "Day-of-week"}
	var sb strings.Builder
	sb.WriteString(fmt.Sprintf("Expression: %s\n", expr))
	for i, field := range fields {
		sb.WriteString(fmt.Sprintf("  %-15s %s\n", names[i]+":", field))
	}
	return strings.TrimRight(sb.String(), "\n")
}

var chmodSymbols = []struct {
	name   string
	bits   [3]int
}{
	{"read (r)", [3]int{4, 4, 4}},
	{"write (w)", [3]int{2, 2, 2}},
	{"execute (x)", [3]int{1, 1, 1}},
}

func chmodCalculateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	input = strings.TrimSpace(input)

	var ownerBits, groupBits, otherBits int

	if len(input) == 9 || (len(input) == 10 && input[0] == '-') {
		// Symbolic: rwxr-xr-x or -rwxr-xr-x
		sym := input
		if len(sym) == 10 {
			sym = sym[1:]
		}
		parse := func(s string) int {
			v := 0
			if s[0] == 'r' {
				v += 4
			}
			if s[1] == 'w' {
				v += 2
			}
			if s[2] == 'x' || s[2] == 's' || s[2] == 't' {
				v += 1
			}
			return v
		}
		ownerBits = parse(sym[0:3])
		groupBits = parse(sym[3:6])
		otherBits = parse(sym[6:9])
	} else {
		// Numeric
		if len(input) == 4 {
			input = input[1:] // strip leading 0 or special bit
		}
		if len(input) != 3 {
			return mcp.NewToolResultError("provide a 3-digit octal (e.g. '755') or 9-char symbolic string (e.g. 'rwxr-xr-x')"), nil
		}
		digits := make([]int, 3)
		for i, c := range input {
			d, convErr := strconv.Atoi(string(c))
			if convErr != nil || d > 7 {
				return mcp.NewToolResultError(fmt.Sprintf("invalid octal digit: %c", c)), nil
			}
			digits[i] = d
		}
		ownerBits, groupBits, otherBits = digits[0], digits[1], digits[2]
	}

	toSym := func(v int) string {
		sym := ""
		if v&4 != 0 {
			sym += "r"
		} else {
			sym += "-"
		}
		if v&2 != 0 {
			sym += "w"
		} else {
			sym += "-"
		}
		if v&1 != 0 {
			sym += "x"
		} else {
			sym += "-"
		}
		return sym
	}

	octal := fmt.Sprintf("%d%d%d", ownerBits, groupBits, otherBits)
	symbolic := toSym(ownerBits) + toSym(groupBits) + toSym(otherBits)

	return mcp.NewToolResultText(fmt.Sprintf(
		"Octal:    %s\nSymbolic: %s\nOwner:    %s\nGroup:    %s\nOther:    %s",
		octal, symbolic, toSym(ownerBits), toSym(groupBits), toSym(otherBits),
	)), nil
}

func dockerRunToComposeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	command, err := req.RequireString("command")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	command = strings.TrimSpace(command)
	// Strip leading "docker run "
	for _, prefix := range []string{"docker run ", "docker container run "} {
		command = strings.TrimPrefix(command, prefix)
	}

	tokens := splitDockerArgs(command)
	service := map[string]interface{}{
		"image": "IMAGE",
	}
	serviceName := "app"
	var ports, volumes, envs, networks, labels []string
	var capAdd, devices []string
	restartPolicy := ""

	for i := 0; i < len(tokens); i++ {
		t := tokens[i]
		next := func() string {
			if i+1 < len(tokens) {
				i++
				return tokens[i]
			}
			return ""
		}
		switch t {
		case "-d", "--detach":
			// implied in compose
		case "--name":
			serviceName = next()
		case "-p", "--publish":
			ports = append(ports, next())
		case "-v", "--volume":
			volumes = append(volumes, next())
		case "-e", "--env":
			envs = append(envs, next())
		case "--env-file":
			service["env_file"] = next()
		case "--network":
			networks = append(networks, next())
		case "--restart":
			restartPolicy = next()
		case "--label", "-l":
			labels = append(labels, next())
		case "--cap-add":
			capAdd = append(capAdd, next())
		case "--device":
			devices = append(devices, next())
		case "-it", "-ti", "-t", "-i":
			service["stdin_open"] = true
			service["tty"] = true
		case "--rm":
			// not directly mappable
		default:
			if strings.HasPrefix(t, "-") {
				next() // consume value for unknown flags
			} else {
				service["image"] = t
			}
		}
	}

	var sb strings.Builder
	sb.WriteString("version: \"3.8\"\nservices:\n")
	sb.WriteString(fmt.Sprintf("  %s:\n", serviceName))
	sb.WriteString(fmt.Sprintf("    image: %v\n", service["image"]))

	if restartPolicy != "" {
		sb.WriteString(fmt.Sprintf("    restart: %s\n", restartPolicy))
	}
	if len(ports) > 0 {
		sb.WriteString("    ports:\n")
		for _, p := range ports {
			sb.WriteString(fmt.Sprintf("      - \"%s\"\n", p))
		}
	}
	if len(volumes) > 0 {
		sb.WriteString("    volumes:\n")
		for _, v := range volumes {
			sb.WriteString(fmt.Sprintf("      - %s\n", v))
		}
	}
	if len(envs) > 0 {
		sb.WriteString("    environment:\n")
		for _, e := range envs {
			parts := strings.SplitN(e, "=", 2)
			if len(parts) == 2 {
				sb.WriteString(fmt.Sprintf("      - %s=%s\n", parts[0], parts[1]))
			} else {
				sb.WriteString(fmt.Sprintf("      - %s\n", e))
			}
		}
	}
	if ef, ok := service["env_file"]; ok {
		sb.WriteString(fmt.Sprintf("    env_file: %v\n", ef))
	}
	if len(networks) > 0 {
		sb.WriteString("    networks:\n")
		for _, n := range networks {
			sb.WriteString(fmt.Sprintf("      - %s\n", n))
		}
	}
	if len(labels) > 0 {
		sb.WriteString("    labels:\n")
		for _, l := range labels {
			sb.WriteString(fmt.Sprintf("      - \"%s\"\n", l))
		}
	}
	if len(capAdd) > 0 {
		sb.WriteString("    cap_add:\n")
		for _, c := range capAdd {
			sb.WriteString(fmt.Sprintf("      - %s\n", c))
		}
	}
	if len(devices) > 0 {
		sb.WriteString("    devices:\n")
		for _, d := range devices {
			sb.WriteString(fmt.Sprintf("      - %s\n", d))
		}
	}
	if stdin, ok := service["stdin_open"]; ok && stdin.(bool) {
		sb.WriteString("    stdin_open: true\n    tty: true\n")
	}

	if len(networks) > 0 {
		sb.WriteString("\nnetworks:\n")
		seen := make(map[string]bool)
		for _, n := range networks {
			if !seen[n] {
				sb.WriteString(fmt.Sprintf("  %s:\n", n))
				seen[n] = true
			}
		}
	}
	return mcp.NewToolResultText(sb.String()), nil
}

func splitDockerArgs(s string) []string {
	var tokens []string
	var current strings.Builder
	inQuote := false
	quoteChar := byte(0)
	for i := 0; i < len(s); i++ {
		c := s[i]
		if inQuote {
			if c == quoteChar {
				inQuote = false
			} else {
				current.WriteByte(c)
			}
		} else if c == '"' || c == '\'' {
			inQuote = true
			quoteChar = c
		} else if c == ' ' || c == '\t' {
			if current.Len() > 0 {
				tokens = append(tokens, current.String())
				current.Reset()
			}
		} else {
			current.WriteByte(c)
		}
	}
	if current.Len() > 0 {
		tokens = append(tokens, current.String())
	}
	return tokens
}

func textDiffHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	left, err := req.RequireString("left")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	right, err := req.RequireString("right")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	dmp := diffmatchpatch.New()
	diffs := dmp.DiffMain(left, right, true)
	dmp.DiffCleanupSemantic(diffs)

	// Produce a unified-diff-like output
	var sb strings.Builder
	changes := 0
	for _, d := range diffs {
		lines := strings.Split(d.Text, "\n")
		for _, line := range lines {
			if line == "" {
				continue
			}
			switch d.Type {
			case diffmatchpatch.DiffEqual:
				sb.WriteString("  " + line + "\n")
			case diffmatchpatch.DiffInsert:
				sb.WriteString("+ " + line + "\n")
				changes++
			case diffmatchpatch.DiffDelete:
				sb.WriteString("- " + line + "\n")
				changes++
			}
		}
	}
	if changes == 0 {
		return mcp.NewToolResultText("No differences found — texts are identical"), nil
	}
	return mcp.NewToolResultText(sb.String()), nil
}

func qrCodeGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	content, err := req.RequireString("content")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	size := 256
	if s, ok := req.GetArguments()["size"].(float64); ok {
		size = int(s)
		if size < 64 {
			size = 64
		} else if size > 1024 {
			size = 1024
		}
	}
	png, err := qrcode.Encode(content, qrcode.Medium, size)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("qr code error: %v", err)), nil
	}
	dataURL := "data:image/png;base64," + base64.StdEncoding.EncodeToString(png)
	return mcp.NewToolResultText(fmt.Sprintf("QR Code (base64 PNG data URL, %dx%d):\n%s", size, size, dataURL)), nil
}

// crontabNextRunsHandler provides next scheduled times for a cron expression.
// Uses a simple manual implementation to avoid heavy dependencies.
func crontabNextRunsHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	expression, err := req.RequireString("expression")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	count := 5
	if c, ok := req.GetArguments()["count"].(float64); ok {
		count = int(c)
		if count < 1 || count > 20 {
			count = 5
		}
	}
	fields := strings.Fields(expression)
	if len(fields) != 5 {
		return mcp.NewToolResultError("expression must have exactly 5 fields: minute hour day month weekday"), nil
	}
	minuteSet, err := parseCronField(fields[0], 0, 59)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("minute field: %v", err)), nil
	}
	hourSet, err := parseCronField(fields[1], 0, 23)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("hour field: %v", err)), nil
	}
	daySet, err := parseCronField(fields[2], 1, 31)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("day field: %v", err)), nil
	}
	monthSet, err := parseCronField(fields[3], 1, 12)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("month field: %v", err)), nil
	}
	weekdaySet, err := parseCronField(fields[4], 0, 6)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("weekday field: %v", err)), nil
	}

	var results []string
	now := time.Now().UTC()
	t := now.Truncate(time.Minute).Add(time.Minute)

	for len(results) < count {
		if t.Sub(now) > 366*24*time.Hour {
			break
		}
		m := t.Minute()
		h := t.Hour()
		d := t.Day()
		mo := int(t.Month())
		wd := int(t.Weekday())

		if minuteSet[m] && hourSet[h] && daySet[d] && monthSet[mo] && weekdaySet[wd] {
			results = append(results, t.Format("2006-01-02 15:04 MST"))
		}
		t = t.Add(time.Minute)
	}

	if len(results) == 0 {
		return mcp.NewToolResultText("No scheduled times found in the next year"), nil
	}
	return mcp.NewToolResultText(strings.Join(results, "\n")), nil
}

func parseCronField(field string, min, max int) (map[int]bool, error) {
	result := make(map[int]bool)
	if field == "*" {
		for i := min; i <= max; i++ {
			result[i] = true
		}
		return result, nil
	}
	parts := strings.Split(field, ",")
	for _, part := range parts {
		if strings.Contains(part, "/") {
			rangeParts := strings.SplitN(part, "/", 2)
			step, err := strconv.Atoi(rangeParts[1])
			if err != nil || step < 1 {
				return nil, fmt.Errorf("invalid step: %s", rangeParts[1])
			}
			start, end := min, max
			if rangeParts[0] != "*" {
				rangeBounds := strings.SplitN(rangeParts[0], "-", 2)
				start, err = strconv.Atoi(rangeBounds[0])
				if err != nil {
					return nil, err
				}
				if len(rangeBounds) == 2 {
					end, err = strconv.Atoi(rangeBounds[1])
					if err != nil {
						return nil, err
					}
				}
			}
			for i := start; i <= end; i += step {
				result[i] = true
			}
		} else if strings.Contains(part, "-") {
			bounds := strings.SplitN(part, "-", 2)
			start, err1 := strconv.Atoi(bounds[0])
			end, err2 := strconv.Atoi(bounds[1])
			if err1 != nil || err2 != nil {
				return nil, fmt.Errorf("invalid range: %s", part)
			}
			for i := start; i <= end; i++ {
				result[i] = true
			}
		} else {
			n, err := strconv.Atoi(part)
			if err != nil {
				return nil, fmt.Errorf("invalid value: %s", part)
			}
			result[n] = true
		}
	}
	return result, nil
}

