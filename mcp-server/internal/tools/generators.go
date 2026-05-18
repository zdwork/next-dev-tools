package tools

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"math/big"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
	"github.com/oklog/ulid/v2"
	"github.com/pquerna/otp"
	"github.com/pquerna/otp/totp"
)

func RegisterGenerators(s *server.MCPServer) {
	s.AddTool(mcp.NewTool("uuid_generate",
		mcp.WithDescription("Generate one or more UUIDs"),
		mcp.WithString("version", mcp.Description("UUID version: v1 | v4 (default) | v5")),
		mcp.WithString("namespace", mcp.Description("For v5: dns | url | oid | x500 (default dns)")),
		mcp.WithString("name", mcp.Description("For v5: name to hash")),
		mcp.WithNumber("count", mcp.Description("Number of UUIDs to generate (1-100, default 1)")),
	), uuidGenerateHandler)

	s.AddTool(mcp.NewTool("ulid_generate",
		mcp.WithDescription("Generate one or more ULIDs (Universally Unique Lexicographically Sortable Identifiers)"),
		mcp.WithNumber("count", mcp.Description("Number of ULIDs to generate (1-100, default 1)")),
	), ulidGenerateHandler)

	s.AddTool(mcp.NewTool("password_generate",
		mcp.WithDescription("Generate a random secure password"),
		mcp.WithNumber("length", mcp.Description("Password length (8-256, default 20)")),
		mcp.WithBoolean("uppercase", mcp.Description("Include uppercase letters (default true)")),
		mcp.WithBoolean("lowercase", mcp.Description("Include lowercase letters (default true)")),
		mcp.WithBoolean("numbers", mcp.Description("Include numbers (default true)")),
		mcp.WithBoolean("symbols", mcp.Description("Include symbols (default true)")),
		mcp.WithNumber("count", mcp.Description("Number of passwords to generate (1-20, default 1)")),
	), passwordGenerateHandler)

	s.AddTool(mcp.NewTool("token_generate",
		mcp.WithDescription("Generate a cryptographically random token"),
		mcp.WithNumber("length", mcp.Description("Token length in bytes (default 32)")),
		mcp.WithString("format", mcp.Description("Output format: hex (default) | base64 | base64url")),
	), tokenGenerateHandler)

	s.AddTool(mcp.NewTool("lorem_ipsum",
		mcp.WithDescription("Generate Lorem Ipsum placeholder text"),
		mcp.WithNumber("paragraphs", mcp.Description("Number of paragraphs (1-10, default 3)")),
		mcp.WithNumber("sentences_per_paragraph", mcp.Description("Sentences per paragraph (1-10, default 5)")),
	), loremIpsumHandler)

	s.AddTool(mcp.NewTool("otp_generate",
		mcp.WithDescription("Generate a TOTP secret and provisioning URI for authenticator apps"),
		mcp.WithString("issuer", mcp.Required(), mcp.Description("Service name (e.g. 'MyApp')")),
		mcp.WithString("account", mcp.Required(), mcp.Description("Account identifier (e.g. user@example.com)")),
	), otpGenerateHandler)

	s.AddTool(mcp.NewTool("otp_validate",
		mcp.WithDescription("Validate a TOTP code against a secret"),
		mcp.WithString("code", mcp.Required(), mcp.Description("6-digit TOTP code")),
		mcp.WithString("secret", mcp.Required(), mcp.Description("Base32-encoded TOTP secret")),
	), otpValidateHandler)

	s.AddTool(mcp.NewTool("basic_auth_generate",
		mcp.WithDescription("Generate an HTTP Basic Auth header value from username and password"),
		mcp.WithString("username", mcp.Required(), mcp.Description("Username")),
		mcp.WithString("password", mcp.Required(), mcp.Description("Password")),
	), basicAuthGenerateHandler)

	s.AddTool(mcp.NewTool("mac_address_generate",
		mcp.WithDescription("Generate random MAC address(es)"),
		mcp.WithString("separator", mcp.Description("Separator: : (default) | - | .")),
		mcp.WithNumber("count", mcp.Description("Number of MAC addresses to generate (1-20, default 1)")),
	), macAddressGenerateHandler)

	s.AddTool(mcp.NewTool("random_port",
		mcp.WithDescription("Generate random port numbers in the dynamic/private range (1024-65535)"),
		mcp.WithNumber("count", mcp.Description("Number of ports to generate (1-20, default 1)")),
	), randomPortHandler)

	s.AddTool(mcp.NewTool("bip39_generate",
		mcp.WithDescription("Generate a BIP-39 mnemonic phrase"),
		mcp.WithNumber("words", mcp.Description("Mnemonic length: 12 | 15 | 18 | 21 | 24 (default 12)")),
	), bip39GenerateHandler)
}

func uuidGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	version, _ := req.GetArguments()["version"].(string)
	if version == "" {
		version = "v4"
	}
	count := 1
	if c, ok := req.GetArguments()["count"].(float64); ok {
		count = int(c)
		if count < 1 || count > 100 {
			count = 1
		}
	}
	var results []string
	for i := 0; i < count; i++ {
		var id uuid.UUID
		var err error
		switch version {
		case "v1":
			id, err = uuid.NewUUID()
		case "v5":
			ns := uuid.NameSpaceDNS
			if nsStr, _ := req.GetArguments()["namespace"].(string); nsStr != "" {
				switch nsStr {
				case "url":
					ns = uuid.NameSpaceURL
				case "oid":
					ns = uuid.NameSpaceOID
				case "x500":
					ns = uuid.NameSpaceX500
				}
			}
			name, _ := req.GetArguments()["name"].(string)
			id = uuid.NewSHA1(ns, []byte(name))
		default:
			id, err = uuid.NewRandom()
		}
		if err != nil {
			return mcp.NewToolResultError(fmt.Sprintf("uuid error: %v", err)), nil
		}
		results = append(results, id.String())
	}
	return mcp.NewToolResultText(strings.Join(results, "\n")), nil
}

func ulidGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	count := 1
	if c, ok := req.GetArguments()["count"].(float64); ok {
		count = int(c)
		if count < 1 || count > 100 {
			count = 1
		}
	}
	var results []string
	entropy := ulid.Monotonic(rand.Reader, 0)
	for i := 0; i < count; i++ {
		id := ulid.MustNew(ulid.Timestamp(time.Now()), entropy)
		results = append(results, id.String())
	}
	return mcp.NewToolResultText(strings.Join(results, "\n")), nil
}

func passwordGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	length := 20
	if l, ok := req.GetArguments()["length"].(float64); ok {
		length = int(l)
		if length < 8 {
			length = 8
		} else if length > 256 {
			length = 256
		}
	}
	count := 1
	if c, ok := req.GetArguments()["count"].(float64); ok {
		count = int(c)
		if count < 1 || count > 20 {
			count = 1
		}
	}
	boolVal := func(key string, def bool) bool {
		if v, ok := req.GetArguments()[key].(bool); ok {
			return v
		}
		return def
	}
	var charset string
	if boolVal("lowercase", true) {
		charset += "abcdefghijklmnopqrstuvwxyz"
	}
	if boolVal("uppercase", true) {
		charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
	}
	if boolVal("numbers", true) {
		charset += "0123456789"
	}
	if boolVal("symbols", true) {
		charset += "!@#$%^&*()-_=+[]{}|;:,.<>?"
	}
	if charset == "" {
		charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	}
	var results []string
	for i := 0; i < count; i++ {
		password := make([]byte, length)
		for j := range password {
			n, _ := rand.Int(rand.Reader, big.NewInt(int64(len(charset))))
			password[j] = charset[n.Int64()]
		}
		results = append(results, string(password))
	}
	return mcp.NewToolResultText(strings.Join(results, "\n")), nil
}

func tokenGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	length := 32
	if l, ok := req.GetArguments()["length"].(float64); ok {
		length = int(l)
	}
	format, _ := req.GetArguments()["format"].(string)
	token := make([]byte, length)
	if _, err := rand.Read(token); err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	switch format {
	case "base64":
		return mcp.NewToolResultText(base64.StdEncoding.EncodeToString(token)), nil
	case "base64url":
		return mcp.NewToolResultText(base64.URLEncoding.EncodeToString(token)), nil
	default:
		return mcp.NewToolResultText(hex.EncodeToString(token)), nil
	}
}

var loremWords = []string{
	"lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
	"sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
	"magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud", "exercitation",
	"ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo", "consequat",
	"duis", "aute", "irure", "in", "reprehenderit", "voluptate", "velit", "esse",
	"cillum", "eu", "fugiat", "nulla", "pariatur", "excepteur", "sint", "occaecat",
	"cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia", "deserunt",
	"mollit", "anim", "id", "est", "laborum",
}

func loremIpsumHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	paragraphs := 3
	if p, ok := req.GetArguments()["paragraphs"].(float64); ok {
		paragraphs = int(p)
		if paragraphs < 1 {
			paragraphs = 1
		} else if paragraphs > 10 {
			paragraphs = 10
		}
	}
	spp := 5
	if s, ok := req.GetArguments()["sentences_per_paragraph"].(float64); ok {
		spp = int(s)
		if spp < 1 {
			spp = 1
		} else if spp > 10 {
			spp = 10
		}
	}
	randInt := func(max int) int {
		n, _ := rand.Int(rand.Reader, big.NewInt(int64(max)))
		return int(n.Int64())
	}
	randWord := func() string { return loremWords[randInt(len(loremWords))] }
	var paragraphList []string
	for i := 0; i < paragraphs; i++ {
		var sentences []string
		for j := 0; j < spp; j++ {
			wordCount := 8 + randInt(10)
			var words []string
			for k := 0; k < wordCount; k++ {
				words = append(words, randWord())
			}
			sentence := strings.Join(words, " ")
			sentence = strings.ToUpper(sentence[:1]) + sentence[1:] + "."
			sentences = append(sentences, sentence)
		}
		paragraphList = append(paragraphList, strings.Join(sentences, " "))
	}
	return mcp.NewToolResultText(strings.Join(paragraphList, "\n\n")), nil
}

func otpGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	issuer, err := req.RequireString("issuer")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	account, err := req.RequireString("account")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	key, err := totp.Generate(totp.GenerateOpts{
		Issuer:      issuer,
		AccountName: account,
		Period:      30,
		Digits:      otp.DigitsSix,
		Algorithm:   otp.AlgorithmSHA1,
	})
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("otp generate error: %v", err)), nil
	}
	currentCode, _ := totp.GenerateCode(key.Secret(), time.Now())
	result := fmt.Sprintf("Secret: %s\nProvisioning URI: %s\nCurrent code: %s",
		key.Secret(), key.URL(), currentCode)
	return mcp.NewToolResultText(result), nil
}

func otpValidateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	code, err := req.RequireString("code")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	secret, err := req.RequireString("secret")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	if totp.Validate(code, secret) {
		return mcp.NewToolResultText("true — code is valid"), nil
	}
	return mcp.NewToolResultText("false — code is invalid or expired"), nil
}

func basicAuthGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	username, err := req.RequireString("username")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	password, err := req.RequireString("password")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	credentials := base64.StdEncoding.EncodeToString([]byte(username + ":" + password))
	return mcp.NewToolResultText("Basic " + credentials), nil
}

func macAddressGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	separator := ":"
	if s, ok := req.GetArguments()["separator"].(string); ok && s != "" {
		separator = s
	}
	count := 1
	if c, ok := req.GetArguments()["count"].(float64); ok {
		count = int(c)
		if count < 1 || count > 20 {
			count = 1
		}
	}
	var results []string
	for i := 0; i < count; i++ {
		mac := make([]byte, 6)
		_, _ = rand.Read(mac)
		mac[0] = (mac[0] | 2) & 0xfe
		parts := make([]string, 6)
		for j, b := range mac {
			parts[j] = fmt.Sprintf("%02x", b)
		}
		results = append(results, strings.Join(parts, separator))
	}
	return mcp.NewToolResultText(strings.Join(results, "\n")), nil
}

func randomPortHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	count := 1
	if c, ok := req.GetArguments()["count"].(float64); ok {
		count = int(c)
		if count < 1 || count > 20 {
			count = 1
		}
	}
	var results []string
	for i := 0; i < count; i++ {
		n, _ := rand.Int(rand.Reader, big.NewInt(64511))
		results = append(results, fmt.Sprintf("%d", n.Int64()+1024))
	}
	return mcp.NewToolResultText(strings.Join(results, "\n")), nil
}

func bip39GenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	wordCount := 12
	if w, ok := req.GetArguments()["words"].(float64); ok {
		wordCount = int(w)
	}
	validCounts := map[int]int{12: 128, 15: 160, 18: 192, 21: 224, 24: 256}
	entropyBits, ok := validCounts[wordCount]
	if !ok {
		return mcp.NewToolResultError("words must be 12, 15, 18, 21, or 24"), nil
	}
	entropyBytes := entropyBits / 8
	entropy := make([]byte, entropyBytes)
	if _, err := rand.Read(entropy); err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}

	checksum := sha256.Sum256(entropy)
	checksumBits := entropyBits / 32

	bits := bytesToBitSlice(entropy)
	for i := 0; i < checksumBits; i++ {
		bit := (checksum[i/8] >> uint(7-i%8)) & 1
		bits = append(bits, bit)
	}

	wordList := bip39WordList()
	var words []string
	for i := 0; i < wordCount; i++ {
		idx := 0
		for j := 0; j < 11; j++ {
			idx = (idx << 1) | int(bits[i*11+j])
		}
		words = append(words, wordList[idx])
	}
	return mcp.NewToolResultText(strings.Join(words, " ")), nil
}

func bytesToBitSlice(data []byte) []byte {
	bits := make([]byte, 0, len(data)*8)
	for _, b := range data {
		for i := 7; i >= 0; i-- {
			bits = append(bits, (b>>uint(i))&1)
		}
	}
	return bits
}
