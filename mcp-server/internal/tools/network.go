package tools

import (
	"context"
	"crypto/rand"
	"encoding/binary"
	"fmt"
	"math/big"
	"net"
	"strings"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
)

func RegisterNetwork(s *server.MCPServer) {
	s.AddTool(mcp.NewTool("ipv4_subnet",
		mcp.WithDescription("Calculate IPv4 subnet information from an address and CIDR or subnet mask"),
		mcp.WithString("input", mcp.Required(), mcp.Description("CIDR notation (e.g. '192.168.1.0/24') or 'address mask' (e.g. '192.168.1.0 255.255.255.0')")),
	), ipv4SubnetHandler)

	s.AddTool(mcp.NewTool("ipv4_range_expand",
		mcp.WithDescription("List all IP addresses in a CIDR range (up to 1024 addresses)"),
		mcp.WithString("cidr", mcp.Required(), mcp.Description("CIDR notation (e.g. '10.0.0.0/28')")),
	), ipv4RangeExpandHandler)

	s.AddTool(mcp.NewTool("ipv4_address_convert",
		mcp.WithDescription("Convert an IPv4 address between dotted-decimal, decimal, hex, and binary representations"),
		mcp.WithString("input", mcp.Required(), mcp.Description("IPv4 address in any form (dotted-decimal, decimal integer, or hex)")),
	), ipv4AddressConvertHandler)

	s.AddTool(mcp.NewTool("ipv6_ula_generate",
		mcp.WithDescription("Generate a random IPv6 Unique Local Address (ULA, fc00::/7)"),
		mcp.WithNumber("subnets", mcp.Description("Number of subnets to generate (1-8, default 1)")),
	), ipv6UlaGenerateHandler)

	s.AddTool(mcp.NewTool("mac_address_lookup",
		mcp.WithDescription("Look up the OUI (vendor) information from a MAC address prefix"),
		mcp.WithString("mac", mcp.Required(), mcp.Description("MAC address or OUI prefix (e.g. '00:1A:2B' or '00:1A:2B:3C:4D:5E')")),
	), macAddressLookupHandler)
}

func ipv4SubnetHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	input = strings.TrimSpace(input)

	// Normalize "address mask" → CIDR
	if strings.Contains(input, " ") {
		parts := strings.Fields(input)
		if len(parts) == 2 {
			mask := net.IPMask(net.ParseIP(parts[1]).To4())
			ones, _ := mask.Size()
			input = fmt.Sprintf("%s/%d", parts[0], ones)
		}
	}

	ip, ipNet, err := net.ParseCIDR(input)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid CIDR: %v", err)), nil
	}
	ip = ip.To4()

	ones, bits := ipNet.Mask.Size()
	hostBits := bits - ones
	numHosts := big.NewInt(0)
	if hostBits >= 2 {
		numHosts.Sub(new(big.Int).Lsh(big.NewInt(1), uint(hostBits)), big.NewInt(2))
	} else if hostBits == 1 {
		numHosts.SetInt64(0)
	} else {
		numHosts.SetInt64(1)
	}

	networkAddr := ipNet.IP
	broadcastBytes := make([]byte, 4)
	for i := 0; i < 4; i++ {
		broadcastBytes[i] = networkAddr[i] | ^ipNet.Mask[i]
	}
	broadcast := net.IP(broadcastBytes)

	firstHost := make(net.IP, 4)
	copy(firstHost, networkAddr)
	if hostBits >= 2 {
		firstHost[3]++
	}
	lastHost := make(net.IP, 4)
	copy(lastHost, broadcast)
	if hostBits >= 2 {
		lastHost[3]--
	}

	maskIP := net.IP(ipNet.Mask)
	wildcardBytes := make([]byte, 4)
	for i := 0; i < 4; i++ {
		wildcardBytes[i] = ^ipNet.Mask[i]
	}
	wildcard := net.IP(wildcardBytes)

	return mcp.NewToolResultText(fmt.Sprintf(
		"IP Address:      %s\nNetwork:         %s/%d\nSubnet Mask:     %s\nWildcard Mask:   %s\nBroadcast:       %s\nFirst Host:      %s\nLast Host:       %s\nUsable Hosts:    %s\nIP Class:        %s",
		ip, networkAddr, ones, maskIP, wildcard, broadcast, firstHost, lastHost, numHosts.String(),
		ipClass(ip),
	)), nil
}

func ipClass(ip net.IP) string {
	b := ip[0]
	switch {
	case b < 128:
		return "A"
	case b < 192:
		return "B"
	case b < 224:
		return "C"
	case b < 240:
		return "D (Multicast)"
	default:
		return "E (Reserved)"
	}
}

func ipv4RangeExpandHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	cidr, err := req.RequireString("cidr")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	_, ipNet, err := net.ParseCIDR(cidr)
	if err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid CIDR: %v", err)), nil
	}

	var ips []string
	count := 0
	for ip := ipNet.IP.Mask(ipNet.Mask); ipNet.Contains(ip); incrementIP(ip) {
		ips = append(ips, ip.String())
		count++
		if count >= 1024 {
			ips = append(ips, fmt.Sprintf("... (truncated at 1024, use a smaller prefix)"))
			break
		}
	}
	return mcp.NewToolResultText(strings.Join(ips, "\n")), nil
}

func incrementIP(ip net.IP) {
	for j := len(ip) - 1; j >= 0; j-- {
		ip[j]++
		if ip[j] != 0 {
			break
		}
	}
}

func ipv4AddressConvertHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	input = strings.TrimSpace(input)
	var ipUint32 uint32

	// Try dotted-decimal
	if ip := net.ParseIP(input); ip != nil {
		ip4 := ip.To4()
		if ip4 == nil {
			return mcp.NewToolResultError("not an IPv4 address"), nil
		}
		ipUint32 = binary.BigEndian.Uint32(ip4)
	} else if strings.HasPrefix(input, "0x") || strings.HasPrefix(input, "0X") {
		var n uint32
		if _, scanErr := fmt.Sscanf(input, "%v", &n); scanErr != nil {
			return mcp.NewToolResultError(fmt.Sprintf("invalid hex: %v", scanErr)), nil
		}
		ipUint32 = n
	} else {
		var n uint32
		if _, scanErr := fmt.Sscanf(input, "%d", &n); scanErr != nil {
			return mcp.NewToolResultError("cannot parse as IPv4, decimal, or hex"), nil
		}
		ipUint32 = n
	}

	b := make([]byte, 4)
	binary.BigEndian.PutUint32(b, ipUint32)
	dotted := net.IP(b).String()
	binParts := make([]string, 4)
	for i, byt := range b {
		binParts[i] = fmt.Sprintf("%08b", byt)
	}

	return mcp.NewToolResultText(fmt.Sprintf(
		"Dotted-decimal: %s\nDecimal:        %d\nHexadecimal:    0x%08X\nBinary:         %s",
		dotted, ipUint32, ipUint32, strings.Join(binParts, "."),
	)), nil
}

func ipv6UlaGenerateHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	count := 1
	if c, ok := req.GetArguments()["subnets"].(float64); ok {
		count = int(c)
		if count < 1 || count > 8 {
			count = 1
		}
	}
	var results []string
	for i := 0; i < count; i++ {
		// Generate 5 random bytes for global ID
		globalID := make([]byte, 5)
		if _, err := rand.Read(globalID); err != nil {
			return mcp.NewToolResultError(err.Error()), nil
		}
		// ULA prefix: fd (fc00::/7 + L=1 → fd00::/8)
		addr := fmt.Sprintf("fd%02x:%02x%02x:%02x%02x::/48",
			globalID[0], globalID[1], globalID[2], globalID[3], globalID[4])
		results = append(results, addr)
	}
	return mcp.NewToolResultText(strings.Join(results, "\n")), nil
}

// Embedded minimal OUI database (top vendors for demo; a real implementation
// would use a full IEEE OUI file). This covers the most common prefixes.
var ouiDB = map[string]string{
	"00:00:0C": "Cisco Systems",
	"00:1A:A0": "Dell",
	"00:50:56": "VMware",
	"00:0C:29": "VMware",
	"00:1B:21": "Intel",
	"00:1C:BF": "Intel",
	"3C:D9:2B": "Hewlett Packard",
	"00:26:B9": "Dell",
	"8C:EC:4B": "Apple",
	"00:03:93": "Apple",
	"00:17:F2": "Apple",
	"00:1C:B3": "Apple",
	"00:25:00": "Apple",
	"28:CF:E9": "Apple",
	"3C:15:C2": "Apple",
	"AC:DE:48": "Apple",
	"F0:18:98": "Apple",
	"00:0D:3A": "Microsoft",
	"00:1D:D8": "Microsoft",
	"28:18:78": "Microsoft",
	"70:85:C2": "Google",
	"F4:F5:E8": "Google",
	"00:1A:2B": "Example Vendor",
}

func macAddressLookupHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	mac, err := req.RequireString("mac")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	mac = strings.ToUpper(strings.TrimSpace(mac))

	// Normalize separators to ":"
	mac = strings.ReplaceAll(mac, "-", ":")
	mac = strings.ReplaceAll(mac, ".", ":")

	// Extract OUI (first 3 octets)
	parts := strings.Split(mac, ":")
	if len(parts) < 3 {
		return mcp.NewToolResultError("provide at least the first 3 octets (OUI)"), nil
	}
	oui := strings.Join(parts[:3], ":")

	vendor, found := ouiDB[oui]
	if !found {
		vendor = "Unknown (full IEEE OUI lookup requires external database)"
	}
	return mcp.NewToolResultText(fmt.Sprintf("OUI:    %s\nVendor: %s", oui, vendor)), nil
}
