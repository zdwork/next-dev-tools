package tools

import (
	"context"
	"fmt"
	"math"
	"math/big"
	"strings"
	"time"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
)

func RegisterConverters(s *server.MCPServer) {
	s.AddTool(mcp.NewTool("timestamp_convert",
		mcp.WithDescription("Convert a Unix timestamp to human-readable date/time or vice versa"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Unix timestamp (seconds or ms) OR ISO 8601 date string")),
		mcp.WithString("timezone", mcp.Description("IANA timezone (e.g. 'America/New_York', default UTC)")),
	), timestampConvertHandler)

	s.AddTool(mcp.NewTool("datetime_convert",
		mcp.WithDescription("Convert a date/time between multiple formats and timezones"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Date/time string in any common format")),
		mcp.WithString("from_tz", mcp.Description("Source IANA timezone (default UTC)")),
		mcp.WithString("to_tz", mcp.Description("Target IANA timezone (default UTC)")),
	), datetimeConvertHandler)

	s.AddTool(mcp.NewTool("temperature_convert",
		mcp.WithDescription("Convert temperature between Celsius, Fahrenheit, and Kelvin"),
		mcp.WithNumber("value", mcp.Required(), mcp.Description("Temperature value")),
		mcp.WithString("from", mcp.Required(), mcp.Description("Source unit: celsius | fahrenheit | kelvin")),
	), temperatureConvertHandler)

	s.AddTool(mcp.NewTool("byte_unit_convert",
		mcp.WithDescription("Convert between byte units (B, KB, MB, GB, TB, PB)"),
		mcp.WithNumber("value", mcp.Required(), mcp.Description("Numeric value")),
		mcp.WithString("from", mcp.Required(), mcp.Description("Source unit: B | KB | MB | GB | TB | PB")),
	), byteUnitConvertHandler)

	s.AddTool(mcp.NewTool("integer_base_convert",
		mcp.WithDescription("Convert an integer between bases (binary, octal, decimal, hex)"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Integer string")),
		mcp.WithNumber("from_base", mcp.Required(), mcp.Description("Source base (2-36)")),
		mcp.WithNumber("to_base", mcp.Required(), mcp.Description("Target base (2-36)")),
	), integerBaseConvertHandler)

	s.AddTool(mcp.NewTool("color_convert",
		mcp.WithDescription("Convert a color between HEX, RGB, and HSL formats"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Color value (e.g. '#ff5733', 'rgb(255,87,51)', 'hsl(11,100%,60%)')")),
	), colorConvertHandler)

	s.AddTool(mcp.NewTool("roman_numeral_convert",
		mcp.WithDescription("Convert between Arabic numbers and Roman numerals"),
		mcp.WithString("input", mcp.Required(), mcp.Description("Arabic number (e.g. '42') or Roman numeral (e.g. 'XLII')")),
	), romanNumeralConvertHandler)

	s.AddTool(mcp.NewTool("percentage_calculate",
		mcp.WithDescription("Calculate percentages: percent-of, percent-change, or what-percent"),
		mcp.WithString("operation", mcp.Required(),
			mcp.Description("Operation: 'percent_of' (X% of Y), 'percent_change' (change from X to Y), 'what_percent' (X is what % of Y)")),
		mcp.WithNumber("x", mcp.Required(), mcp.Description("First operand")),
		mcp.WithNumber("y", mcp.Required(), mcp.Description("Second operand")),
	), percentageCalculateHandler)
}

func timestampConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	tzStr, _ := req.GetArguments()["timezone"].(string)
	if tzStr == "" {
		tzStr = "UTC"
	}
	loc, err := time.LoadLocation(tzStr)
	if err != nil {
		loc = time.UTC
	}

	// Try as numeric timestamp
	var ts int64
	if _, scanErr := fmt.Sscanf(input, "%d", &ts); scanErr == nil {
		var t time.Time
		if ts > 1e10 { // milliseconds
			t = time.UnixMilli(ts).In(loc)
		} else {
			t = time.Unix(ts, 0).In(loc)
		}
		return mcp.NewToolResultText(fmt.Sprintf(
			"ISO 8601: %s\nRFC 1123: %s\nUnix (s): %d\nUnix (ms): %d\nTimezone: %s",
			t.Format(time.RFC3339), t.Format(time.RFC1123), t.Unix(), t.UnixMilli(), tzStr,
		)), nil
	}

	// Try as date string
	formats := []string{
		time.RFC3339, time.RFC3339Nano, time.RFC1123, time.RFC1123Z,
		"2006-01-02T15:04:05", "2006-01-02 15:04:05", "2006-01-02",
		"01/02/2006", "02-Jan-2006",
	}
	for _, f := range formats {
		if t, parseErr := time.ParseInLocation(f, input, loc); parseErr == nil {
			return mcp.NewToolResultText(fmt.Sprintf(
				"ISO 8601: %s\nRFC 1123: %s\nUnix (s): %d\nUnix (ms): %d",
				t.Format(time.RFC3339), t.Format(time.RFC1123), t.Unix(), t.UnixMilli(),
			)), nil
		}
	}
	return mcp.NewToolResultError(fmt.Sprintf("cannot parse %q as timestamp or date", input)), nil
}

func datetimeConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	fromTZ, _ := req.GetArguments()["from_tz"].(string)
	toTZ, _ := req.GetArguments()["to_tz"].(string)
	if fromTZ == "" {
		fromTZ = "UTC"
	}
	if toTZ == "" {
		toTZ = "UTC"
	}
	fromLoc, err := time.LoadLocation(fromTZ)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid from_tz: %v", err)), nil
	}
	toLoc, err := time.LoadLocation(toTZ)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid to_tz: %v", err)), nil
	}
	formats := []string{
		time.RFC3339, time.RFC3339Nano, time.RFC1123, time.RFC1123Z,
		"2006-01-02T15:04:05", "2006-01-02 15:04:05", "2006-01-02",
		"01/02/2006", "02-Jan-2006",
	}
	var t time.Time
	parsed := false
	for _, f := range formats {
		if pt, parseErr := time.ParseInLocation(f, input, fromLoc); parseErr == nil {
			t = pt
			parsed = true
			break
		}
	}
	if !parsed {
		return mcp.NewToolResultError(fmt.Sprintf("cannot parse date: %q", input)), nil
	}
	converted := t.In(toLoc)
	return mcp.NewToolResultText(fmt.Sprintf(
		"Input:    %s (%s)\nConverted: %s (%s)\nISO 8601: %s\nUnix (s): %d",
		t.Format("2006-01-02 15:04:05"), fromTZ,
		converted.Format("2006-01-02 15:04:05"), toTZ,
		converted.Format(time.RFC3339), converted.Unix(),
	)), nil
}

func temperatureConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	val, ok := req.GetArguments()["value"].(float64)
	if !ok {
		return mcp.NewToolResultError("value must be a number"), nil
	}
	from, err := req.RequireString("from")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}

	var celsius float64
	switch strings.ToLower(from) {
	case "celsius", "c":
		celsius = val
	case "fahrenheit", "f":
		celsius = (val - 32) * 5 / 9
	case "kelvin", "k":
		celsius = val - 273.15
	default:
		return mcp.NewToolResultError(fmt.Sprintf("unknown unit: %s", from)), nil
	}

	fahrenheit := celsius*9/5 + 32
	kelvin := celsius + 273.15
	return mcp.NewToolResultText(fmt.Sprintf(
		"Celsius:    %.4f °C\nFahrenheit: %.4f °F\nKelvin:     %.4f K",
		celsius, fahrenheit, kelvin,
	)), nil
}

var byteUnitFactors = map[string]float64{
	"B": 1, "KB": 1024, "MB": 1024 * 1024, "GB": 1024 * 1024 * 1024,
	"TB": 1024 * 1024 * 1024 * 1024, "PB": 1024 * 1024 * 1024 * 1024 * 1024,
}

func byteUnitConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	val, ok := req.GetArguments()["value"].(float64)
	if !ok {
		return mcp.NewToolResultError("value must be a number"), nil
	}
	from, err := req.RequireString("from")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	fromFactor, ok := byteUnitFactors[strings.ToUpper(from)]
	if !ok {
		return mcp.NewToolResultError(fmt.Sprintf("unknown unit: %s", from)), nil
	}
	bytes := val * fromFactor
	var sb strings.Builder
	for _, unit := range []string{"B", "KB", "MB", "GB", "TB", "PB"} {
		factor := byteUnitFactors[unit]
		sb.WriteString(fmt.Sprintf("%-4s %g\n", unit+":", bytes/factor))
	}
	return mcp.NewToolResultText(strings.TrimSpace(sb.String())), nil
}

func integerBaseConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	fromBaseF, ok := req.GetArguments()["from_base"].(float64)
	if !ok {
		return mcp.NewToolResultError("from_base must be a number"), nil
	}
	toBaseF, ok := req.GetArguments()["to_base"].(float64)
	if !ok {
		return mcp.NewToolResultError("to_base must be a number"), nil
	}
	fromBase := int(fromBaseF)
	toBase := int(toBaseF)
	if fromBase < 2 || fromBase > 36 || toBase < 2 || toBase > 36 {
		return mcp.NewToolResultError("bases must be between 2 and 36"), nil
	}
	n := new(big.Int)
	if _, success := n.SetString(strings.TrimSpace(input), fromBase); !success {
		return mcp.NewToolResultError(fmt.Sprintf("cannot parse %q in base %d", input, fromBase)), nil
	}
	return mcp.NewToolResultText(n.Text(toBase)), nil
}

func colorConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	input = strings.TrimSpace(input)

	var r, g, b float64

	if strings.HasPrefix(input, "#") {
		hex := strings.TrimPrefix(input, "#")
		if len(hex) == 3 {
			hex = string([]byte{hex[0], hex[0], hex[1], hex[1], hex[2], hex[2]})
		}
		if len(hex) != 6 {
			return mcp.NewToolResultError("invalid hex color"), nil
		}
		var ri, gi, bi int
		if _, err := fmt.Sscanf(hex, "%02x%02x%02x", &ri, &gi, &bi); err != nil {
			return mcp.NewToolResultError(fmt.Sprintf("invalid hex: %v", err)), nil
		}
		r, g, b = float64(ri), float64(gi), float64(bi)
	} else if strings.HasPrefix(strings.ToLower(input), "rgb") {
		var ri, gi, bi int
		clean := strings.NewReplacer("rgb(", "", ")", "", " ", "").Replace(input)
		if _, err := fmt.Sscanf(clean, "%d,%d,%d", &ri, &gi, &bi); err != nil {
			return mcp.NewToolResultError(fmt.Sprintf("invalid rgb: %v", err)), nil
		}
		r, g, b = float64(ri), float64(gi), float64(bi)
	} else if strings.HasPrefix(strings.ToLower(input), "hsl") {
		var h, s, l float64
		clean := strings.NewReplacer("hsl(", "", ")", "", "%", "", " ", "").Replace(input)
		if _, err := fmt.Sscanf(clean, "%f,%f,%f", &h, &s, &l); err != nil {
			return mcp.NewToolResultError(fmt.Sprintf("invalid hsl: %v", err)), nil
		}
		r, g, b = hslToRgb(h, s/100, l/100)
	} else {
		return mcp.NewToolResultError("unsupported color format; use #rrggbb, rgb(r,g,b), or hsl(h,s%,l%)"), nil
	}

	hex := fmt.Sprintf("#%02x%02x%02x", int(r), int(g), int(b))
	h, s, l := rgbToHsl(r, g, b)

	return mcp.NewToolResultText(fmt.Sprintf(
		"HEX: %s\nRGB: rgb(%d, %d, %d)\nHSL: hsl(%.1f, %.1f%%, %.1f%%)",
		hex, int(r), int(g), int(b), h, s*100, l*100,
	)), nil
}

func rgbToHsl(r, g, b float64) (h, s, l float64) {
	r, g, b = r/255, g/255, b/255
	max := math.Max(math.Max(r, g), b)
	min := math.Min(math.Min(r, g), b)
	l = (max + min) / 2
	if max == min {
		return 0, 0, l
	}
	d := max - min
	if l > 0.5 {
		s = d / (2 - max - min)
	} else {
		s = d / (max + min)
	}
	switch max {
	case r:
		h = (g - b) / d
		if g < b {
			h += 6
		}
	case g:
		h = (b-r)/d + 2
	case b:
		h = (r-g)/d + 4
	}
	h *= 60
	return h, s, l
}

func hslToRgb(h, s, l float64) (r, g, b float64) {
	if s == 0 {
		v := l * 255
		return v, v, v
	}
	hue2rgb := func(p, q, t float64) float64 {
		if t < 0 {
			t++
		}
		if t > 1 {
			t--
		}
		if t < 1.0/6 {
			return p + (q-p)*6*t
		}
		if t < 0.5 {
			return q
		}
		if t < 2.0/3 {
			return p + (q-p)*(2.0/3-t)*6
		}
		return p
	}
	var q float64
	if l < 0.5 {
		q = l * (1 + s)
	} else {
		q = l + s - l*s
	}
	p := 2*l - q
	h /= 360
	r = hue2rgb(p, q, h+1.0/3) * 255
	g = hue2rgb(p, q, h) * 255
	b = hue2rgb(p, q, h-1.0/3) * 255
	return r, g, b
}

var romanNumerals = []struct {
	val  int
	sym  string
}{
	{1000, "M"}, {900, "CM"}, {500, "D"}, {400, "CD"},
	{100, "C"}, {90, "XC"}, {50, "L"}, {40, "XL"},
	{10, "X"}, {9, "IX"}, {5, "V"}, {4, "IV"}, {1, "I"},
}

func romanNumeralConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	input = strings.TrimSpace(input)

	// Try Arabic → Roman
	var n int
	if _, scanErr := fmt.Sscanf(input, "%d", &n); scanErr == nil {
		if n < 1 || n > 3999 {
			return mcp.NewToolResultError("number must be between 1 and 3999"), nil
		}
		var result strings.Builder
		for _, entry := range romanNumerals {
			for n >= entry.val {
				result.WriteString(entry.sym)
				n -= entry.val
			}
		}
		return mcp.NewToolResultText(result.String()), nil
	}

	// Roman → Arabic
	romanMap := map[byte]int{
		'I': 1, 'V': 5, 'X': 10, 'L': 50,
		'C': 100, 'D': 500, 'M': 1000,
	}
	upper := strings.ToUpper(input)
	total := 0
	for i := 0; i < len(upper); i++ {
		curr, ok := romanMap[upper[i]]
		if !ok {
			return mcp.NewToolResultError(fmt.Sprintf("invalid Roman numeral character: %c", upper[i])), nil
		}
		if i+1 < len(upper) {
			if next, ok2 := romanMap[upper[i+1]]; ok2 && next > curr {
				total += next - curr
				i++
				continue
			}
		}
		total += curr
	}
	return mcp.NewToolResultText(fmt.Sprintf("%d", total)), nil
}

func percentageCalculateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	operation, err := req.RequireString("operation")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	x, ok1 := req.GetArguments()["x"].(float64)
	y, ok2 := req.GetArguments()["y"].(float64)
	if !ok1 || !ok2 {
		return mcp.NewToolResultError("x and y must be numbers"), nil
	}

	switch strings.ToLower(operation) {
	case "percent_of":
		result := x / 100 * y
		return mcp.NewToolResultText(fmt.Sprintf("%.4f%% of %.4f = %.4f", x, y, result)), nil
	case "percent_change":
		if x == 0 {
			return mcp.NewToolResultError("x (original value) cannot be zero"), nil
		}
		change := (y - x) / x * 100
		return mcp.NewToolResultText(fmt.Sprintf("Change from %.4f to %.4f = %.4f%%", x, y, change)), nil
	case "what_percent":
		if y == 0 {
			return mcp.NewToolResultError("y (total) cannot be zero"), nil
		}
		pct := x / y * 100
		return mcp.NewToolResultText(fmt.Sprintf("%.4f is %.4f%% of %.4f", x, pct, y)), nil
	default:
		return mcp.NewToolResultError("operation must be: percent_of | percent_change | what_percent"), nil
	}
}
