package tools

import (
	"context"
	"encoding/json"
	"fmt"
	"math/big"
	"net/mail"
	"net/url"
	"regexp"
	"strings"

	"github.com/golang-jwt/jwt/v5"
	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
	"github.com/mssola/useragent"
	"github.com/nyaruka/phonenumbers"
)

func RegisterParsers(s *server.MCPServer) {
	s.AddTool(mcp.NewTool("jwt_parse",
		mcp.WithDescription("Decode and inspect a JWT (header, payload, signature info) without verifying signature"),
		mcp.WithString("token", mcp.Required(), mcp.Description("JWT string")),
	), jwtParseHandler)

	s.AddTool(mcp.NewTool("url_parse",
		mcp.WithDescription("Parse a URL into its components (scheme, host, path, query params, etc.)"),
		mcp.WithString("url", mcp.Required(), mcp.Description("URL to parse")),
	), urlParseHandler)

	s.AddTool(mcp.NewTool("user_agent_parse",
		mcp.WithDescription("Parse a User-Agent string into browser, OS, and device information"),
		mcp.WithString("user_agent", mcp.Required(), mcp.Description("User-Agent header string")),
	), userAgentParseHandler)

	s.AddTool(mcp.NewTool("phone_parse",
		mcp.WithDescription("Parse and format an international phone number"),
		mcp.WithString("number", mcp.Required(), mcp.Description("Phone number string")),
		mcp.WithString("region", mcp.Description("Default region code (e.g. 'US', 'CN') when number has no country code")),
	), phoneParseHandler)

	s.AddTool(mcp.NewTool("iban_validate",
		mcp.WithDescription("Validate an IBAN and extract bank/country information"),
		mcp.WithString("iban", mcp.Required(), mcp.Description("IBAN string")),
	), ibanValidateHandler)

	s.AddTool(mcp.NewTool("email_normalize",
		mcp.WithDescription("Parse and normalize an email address (validate syntax, extract parts)"),
		mcp.WithString("email", mcp.Required(), mcp.Description("Email address to parse")),
	), emailNormalizeHandler)
}

func jwtParseHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	tokenStr, err := req.RequireString("token")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	// Parse without validation
	parser := jwt.NewParser()
	token, _, err := parser.ParseUnverified(tokenStr, jwt.MapClaims{})
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid JWT: %v", err)), nil
	}

	headerJSON, _ := json.MarshalIndent(token.Header, "", "  ")
	claimsJSON, _ := json.MarshalIndent(token.Claims, "", "  ")

	var sb strings.Builder
	sb.WriteString("=== Header ===\n")
	sb.WriteString(string(headerJSON))
	sb.WriteString("\n\n=== Payload ===\n")
	sb.WriteString(string(claimsJSON))
	sb.WriteString("\n\n=== Signature ===\n")
	sb.WriteString("(not verified — use jwt_verify for signature validation)")

	return mcp.NewToolResultText(sb.String()), nil
}

func urlParseHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	rawURL, err := req.RequireString("url")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	u, err := url.Parse(rawURL)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid URL: %v", err)), nil
	}

	queryParams := make(map[string]interface{})
	for k, v := range u.Query() {
		if len(v) == 1 {
			queryParams[k] = v[0]
		} else {
			queryParams[k] = v
		}
	}
	queryJSON, _ := json.MarshalIndent(queryParams, "", "  ")

	var sb strings.Builder
	sb.WriteString(fmt.Sprintf("Scheme:    %s\n", u.Scheme))
	sb.WriteString(fmt.Sprintf("Host:      %s\n", u.Hostname()))
	if u.Port() != "" {
		sb.WriteString(fmt.Sprintf("Port:      %s\n", u.Port()))
	}
	sb.WriteString(fmt.Sprintf("Path:      %s\n", u.Path))
	if u.RawQuery != "" {
		sb.WriteString(fmt.Sprintf("Query:     %s\n", u.RawQuery))
		sb.WriteString(fmt.Sprintf("Params:    %s\n", string(queryJSON)))
	}
	if u.Fragment != "" {
		sb.WriteString(fmt.Sprintf("Fragment:  %s\n", u.Fragment))
	}
	if u.User != nil {
		sb.WriteString(fmt.Sprintf("Username:  %s\n", u.User.Username()))
		if p, ok := u.User.Password(); ok {
			sb.WriteString(fmt.Sprintf("Password:  %s\n", p))
		}
	}
	return mcp.NewToolResultText(strings.TrimRight(sb.String(), "\n")), nil
}

func userAgentParseHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	uaStr, err := req.RequireString("user_agent")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	ua := useragent.New(uaStr)
	browserName, browserVersion := ua.Browser()
	osInfo := ua.OS()

	return mcp.NewToolResultText(fmt.Sprintf(
		"Browser:  %s %s\nOS:       %s\nMobile:   %v\nBot:      %v\nMozilla:  %v",
		browserName, browserVersion, osInfo, ua.Mobile(), ua.Bot(), ua.Mozilla() != "",
	)), nil
}

func phoneParseHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	number, err := req.RequireString("number")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	region, _ := req.GetArguments()["region"].(string)
	if region == "" {
		region = "ZZ"
	}
	num, err := phonenumbers.Parse(number, region)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("parse error: %v", err)), nil
	}
	valid := phonenumbers.IsValidNumber(num)
	intl := phonenumbers.Format(num, phonenumbers.INTERNATIONAL)
	natl := phonenumbers.Format(num, phonenumbers.NATIONAL)
	e164 := phonenumbers.Format(num, phonenumbers.E164)
	regionCode := phonenumbers.GetRegionCodeForNumber(num)
	numType := phonenumbers.GetNumberType(num)

	typeNames := map[phonenumbers.PhoneNumberType]string{
		phonenumbers.FIXED_LINE:           "Fixed line",
		phonenumbers.MOBILE:               "Mobile",
		phonenumbers.FIXED_LINE_OR_MOBILE: "Fixed or mobile",
		phonenumbers.TOLL_FREE:            "Toll free",
		phonenumbers.PREMIUM_RATE:         "Premium rate",
		phonenumbers.VOIP:                 "VOIP",
	}
	typeName := typeNames[numType]
	if typeName == "" {
		typeName = "Unknown"
	}

	return mcp.NewToolResultText(fmt.Sprintf(
		"Valid:         %v\nE.164:         %s\nInternational: %s\nNational:      %s\nRegion:        %s\nType:          %s",
		valid, e164, intl, natl, regionCode, typeName,
	)), nil
}

// IBAN country definitions: [country_code] = [expected_length, bban_format]
var ibanCountryLengths = map[string]int{
	"AL": 28, "AD": 24, "AT": 20, "AZ": 28, "BH": 22, "BE": 16, "BA": 20,
	"BR": 29, "BG": 22, "CR": 22, "HR": 21, "CY": 28, "CZ": 24, "DK": 18,
	"DO": 28, "EE": 20, "FI": 18, "FR": 27, "GE": 22, "DE": 22, "GI": 23,
	"GR": 27, "GT": 28, "HU": 28, "IS": 26, "IE": 22, "IL": 23, "IT": 27,
	"JO": 30, "KZ": 20, "KW": 30, "LV": 21, "LB": 28, "LI": 21, "LT": 20,
	"LU": 20, "MK": 19, "MT": 31, "MR": 27, "MU": 30, "MC": 27, "MD": 24,
	"ME": 22, "NL": 18, "NO": 15, "PK": 24, "PS": 29, "PL": 28, "PT": 25,
	"QA": 29, "RO": 24, "SM": 27, "SA": 24, "RS": 22, "SK": 24, "SI": 19,
	"ES": 24, "SE": 24, "CH": 21, "TN": 24, "TR": 26, "AE": 23, "GB": 22,
	"VG": 24, "UA": 29,
}

func ibanValidateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	iban, err := req.RequireString("iban")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	// Normalize
	iban = strings.ToUpper(strings.ReplaceAll(iban, " ", ""))
	if len(iban) < 4 {
		return mcp.NewToolResultText("Invalid: too short"), nil
	}

	country := iban[:2]
	checkDigits := iban[2:4]
	bban := iban[4:]

	expectedLen, knownCountry := ibanCountryLengths[country]
	if !knownCountry {
		expectedLen = len(iban)
	}
	if len(iban) != expectedLen {
		return mcp.NewToolResultText(fmt.Sprintf(
			"Invalid: wrong length for %s (expected %d, got %d)", country, expectedLen, len(iban))), nil
	}

	// Validate checksum: move first 4 chars to end, replace letters with digits
	rearranged := iban[4:] + iban[:4]
	var numStr strings.Builder
	for _, c := range rearranged {
		if c >= 'A' && c <= 'Z' {
			numStr.WriteString(fmt.Sprintf("%d", int(c-'A'+10)))
		} else {
			numStr.WriteRune(c)
		}
	}
	n, ok := new(big.Int).SetString(numStr.String(), 10)
	if !ok {
		return mcp.NewToolResultText("Invalid: non-numeric characters"), nil
	}
	remainder := new(big.Int).Mod(n, big.NewInt(97))
	valid := remainder.Int64() == 1

	return mcp.NewToolResultText(fmt.Sprintf(
		"Valid:        %v\nCountry:      %s\nCheck digits: %s\nBBAN:         %s\nFormatted:    %s",
		valid, country, checkDigits, bban, formatIBAN(iban),
	)), nil
}

func formatIBAN(iban string) string {
	var groups []string
	for i := 0; i < len(iban); i += 4 {
		end := i + 4
		if end > len(iban) {
			end = len(iban)
		}
		groups = append(groups, iban[i:end])
	}
	return strings.Join(groups, " ")
}

var emailRegex = regexp.MustCompile(`^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$`)

func emailNormalizeHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	email, err := req.RequireString("email")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	addr, parseErr := mail.ParseAddress(email)
	if parseErr != nil {
		// Try as bare address
		email = strings.TrimSpace(email)
		if !emailRegex.MatchString(email) {
			return mcp.NewToolResultText(fmt.Sprintf("Invalid email: %v", parseErr)), nil
		}
		parts := strings.SplitN(email, "@", 2)
		return mcp.NewToolResultText(fmt.Sprintf(
			"Valid:    true\nAddress:  %s\nLocal:    %s\nDomain:   %s",
			email, parts[0], parts[1],
		)), nil
	}
	normalized := strings.ToLower(addr.Address)
	parts := strings.SplitN(normalized, "@", 2)
	result := fmt.Sprintf("Valid:    true\nAddress:  %s\nLocal:    %s\nDomain:   %s", normalized, parts[0], parts[1])
	if addr.Name != "" {
		result = fmt.Sprintf("Name:     %s\n%s", addr.Name, result)
	}
	return mcp.NewToolResultText(result), nil
}
