package tools

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/hmac"
	"crypto/md5"  //nolint:gosec
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha1"  //nolint:gosec
	"crypto/sha256"
	"crypto/sha512"
	"crypto/x509"
	"encoding/base64"
	"encoding/hex"
	"encoding/pem"
	"fmt"
	"io"
	"strings"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
	"golang.org/x/crypto/bcrypt"
	"golang.org/x/crypto/sha3"
)

func RegisterHashing(s *server.MCPServer) {
	// hash_text
	s.AddTool(mcp.NewTool("hash_text",
		mcp.WithDescription("Hash text using a chosen algorithm. Returns the hex digest."),
		mcp.WithString("input", mcp.Required(), mcp.Description("Text to hash")),
		mcp.WithString("algorithm", mcp.Required(),
			mcp.Description("Algorithm: md5 | sha1 | sha256 | sha512 | sha3-256 | sha3-512")),
	), hashTextHandler)

	// hmac_generate
	s.AddTool(mcp.NewTool("hmac_generate",
		mcp.WithDescription("Generate an HMAC for the given message and secret key"),
		mcp.WithString("message", mcp.Required(), mcp.Description("Message to authenticate")),
		mcp.WithString("secret", mcp.Required(), mcp.Description("Secret key")),
		mcp.WithString("algorithm", mcp.Required(),
			mcp.Description("Hash algorithm: sha256 | sha512 | sha1 | md5")),
	), hmacGenerateHandler)

	// bcrypt_hash
	s.AddTool(mcp.NewTool("bcrypt_hash",
		mcp.WithDescription("Hash a password using bcrypt"),
		mcp.WithString("password", mcp.Required(), mcp.Description("Password to hash")),
		mcp.WithNumber("cost", mcp.Description("bcrypt cost factor (4-31, default 12)")),
	), bcryptHashHandler)

	// bcrypt_verify
	s.AddTool(mcp.NewTool("bcrypt_verify",
		mcp.WithDescription("Verify a plain-text password against a bcrypt hash"),
		mcp.WithString("password", mcp.Required(), mcp.Description("Plain-text password")),
		mcp.WithString("hash", mcp.Required(), mcp.Description("bcrypt hash to verify against")),
	), bcryptVerifyHandler)

	// encrypt_text
	s.AddTool(mcp.NewTool("encrypt_text",
		mcp.WithDescription("Encrypt text using AES-256-GCM. Returns base64-encoded ciphertext (nonce prepended)."),
		mcp.WithString("plaintext", mcp.Required(), mcp.Description("Text to encrypt")),
		mcp.WithString("key", mcp.Required(), mcp.Description("32-character (256-bit) secret key")),
	), encryptTextHandler)

	// decrypt_text
	s.AddTool(mcp.NewTool("decrypt_text",
		mcp.WithDescription("Decrypt an AES-256-GCM ciphertext (base64, nonce-prepended)"),
		mcp.WithString("ciphertext", mcp.Required(), mcp.Description("Base64-encoded ciphertext")),
		mcp.WithString("key", mcp.Required(), mcp.Description("32-character (256-bit) secret key")),
	), decryptTextHandler)

	// rsa_key_pair_generate
	s.AddTool(mcp.NewTool("rsa_key_pair_generate",
		mcp.WithDescription("Generate an RSA key pair and return PEM-encoded public and private keys"),
		mcp.WithNumber("bits", mcp.Description("Key size in bits: 1024 | 2048 | 4096 (default 2048)")),
	), rsaKeyPairGenerateHandler)
}

func hashTextHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	algo, err := req.RequireString("algorithm")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	data := []byte(input)
	var result string
	switch strings.ToLower(algo) {
	case "md5":
		h := md5.Sum(data) //nolint:gosec
		result = hex.EncodeToString(h[:])
	case "sha1":
		h := sha1.Sum(data) //nolint:gosec
		result = hex.EncodeToString(h[:])
	case "sha256":
		h := sha256.Sum256(data)
		result = hex.EncodeToString(h[:])
	case "sha512":
		h := sha512.Sum512(data)
		result = hex.EncodeToString(h[:])
	case "sha3-256":
		h := sha3.Sum256(data)
		result = hex.EncodeToString(h[:])
	case "sha3-512":
		h := sha3.Sum512(data)
		result = hex.EncodeToString(h[:])
	default:
		return mcp.NewToolResultError(fmt.Sprintf("unsupported algorithm: %s", algo)), nil
	}
	return mcp.NewToolResultText(result), nil
}

func hmacGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	message, err := req.RequireString("message")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	secret, err := req.RequireString("secret")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	algo, err := req.RequireString("algorithm")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	key := []byte(secret)
	var mac []byte
	switch strings.ToLower(algo) {
	case "sha256":
		h := hmac.New(sha256.New, key)
		h.Write([]byte(message))
		mac = h.Sum(nil)
	case "sha512":
		h := hmac.New(sha512.New, key)
		h.Write([]byte(message))
		mac = h.Sum(nil)
	case "sha1":
		h := hmac.New(sha1.New, key) //nolint:gosec
		h.Write([]byte(message))
		mac = h.Sum(nil)
	case "md5":
		h := hmac.New(md5.New, key) //nolint:gosec
		h.Write([]byte(message))
		mac = h.Sum(nil)
	default:
		return mcp.NewToolResultError(fmt.Sprintf("unsupported algorithm: %s", algo)), nil
	}
	return mcp.NewToolResultText(hex.EncodeToString(mac)), nil
}

func bcryptHashHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	password, err := req.RequireString("password")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	cost := 12
	if c, ok := req.GetArguments()["cost"].(float64); ok {
		cost = int(c)
		if cost < 4 || cost > 31 {
			return mcp.NewToolResultError("cost must be between 4 and 31"), nil
		}
	}
	hashed, err := bcrypt.GenerateFromPassword([]byte(password), cost)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("bcrypt error: %v", err)), nil
	}
	return mcp.NewToolResultText(string(hashed)), nil
}

func bcryptVerifyHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	password, err := req.RequireString("password")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	hash, err := req.RequireString("hash")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	err = bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	if err != nil {
		return mcp.NewToolResultText("false — password does not match"), nil
	}
	return mcp.NewToolResultText("true — password matches"), nil
}

func encryptTextHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	plaintext, err := req.RequireString("plaintext")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	keyStr, err := req.RequireString("key")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	key := []byte(keyStr)
	if len(key) != 32 {
		key = sha256.New().Sum(key)[:32]
	}
	block, err := aes.NewCipher(key)
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	ciphertext := gcm.Seal(nonce, nonce, []byte(plaintext), nil)
	return mcp.NewToolResultText(base64.StdEncoding.EncodeToString(ciphertext)), nil
}

func decryptTextHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	ciphertextB64, err := req.RequireString("ciphertext")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	keyStr, err := req.RequireString("key")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	key := []byte(keyStr)
	if len(key) != 32 {
		key = sha256.New().Sum(key)[:32]
	}
	data, err := base64.StdEncoding.DecodeString(strings.TrimSpace(ciphertextB64))
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("base64 decode error: %v", err)), nil
	}
	block, err := aes.NewCipher(key)
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	nonceSize := gcm.NonceSize()
	if len(data) < nonceSize {
		return mcp.NewToolResultError("ciphertext too short"), nil
	}
	nonce, ciphertext := data[:nonceSize], data[nonceSize:]
	plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("decryption failed: %v", err)), nil
	}
	return mcp.NewToolResultText(string(plaintext)), nil
}

func rsaKeyPairGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	bits := 2048
	if b, ok := req.GetArguments()["bits"].(float64); ok {
		bits = int(b)
	}
	if bits != 1024 && bits != 2048 && bits != 4096 {
		return mcp.NewToolResultError("bits must be 1024, 2048, or 4096"), nil
	}
	privateKey, err := rsa.GenerateKey(rand.Reader, bits)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("key generation error: %v", err)), nil
	}
	privDER := x509.MarshalPKCS1PrivateKey(privateKey)
	privPEM := pem.EncodeToMemory(&pem.Block{Type: "RSA PRIVATE KEY", Bytes: privDER})

	pubDER, err := x509.MarshalPKIXPublicKey(&privateKey.PublicKey)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("public key marshal error: %v", err)), nil
	}
	pubPEM := pem.EncodeToMemory(&pem.Block{Type: "PUBLIC KEY", Bytes: pubDER})

	result := fmt.Sprintf("=== PUBLIC KEY ===\n%s\n=== PRIVATE KEY ===\n%s", string(pubPEM), string(privPEM))
	return mcp.NewToolResultText(result), nil
}
