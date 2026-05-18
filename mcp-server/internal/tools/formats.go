package tools

import (
	"bytes"
	"context"
	"encoding/csv"
	"encoding/json"
	"encoding/xml"
	"fmt"
	"strings"

	"github.com/BurntSushi/toml"
	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
	"github.com/sergi/go-diff/diffmatchpatch"
	"gopkg.in/yaml.v3"
)

func RegisterFormats(s *server.MCPServer) {
	s.AddTool(mcp.NewTool("json_format",
		mcp.WithDescription("Pretty-print / format JSON with indentation"),
		mcp.WithString("input", mcp.Required(), mcp.Description("JSON string to format")),
		mcp.WithNumber("indent", mcp.Description("Indent size in spaces (default 2)")),
	), jsonFormatHandler)

	s.AddTool(mcp.NewTool("json_minify",
		mcp.WithDescription("Minify / compress JSON by removing whitespace"),
		mcp.WithString("input", mcp.Required(), mcp.Description("JSON string to minify")),
	), jsonMinifyHandler)

	s.AddTool(mcp.NewTool("json_diff",
		mcp.WithDescription("Show the textual diff between two JSON strings"),
		mcp.WithString("left", mcp.Required(), mcp.Description("Left-side JSON")),
		mcp.WithString("right", mcp.Required(), mcp.Description("Right-side JSON")),
	), jsonDiffHandler)

	s.AddTool(mcp.NewTool("json_to_yaml",
		mcp.WithDescription("Convert JSON to YAML"),
		mcp.WithString("input", mcp.Required(), mcp.Description("JSON string")),
	), jsonToYamlHandler)

	s.AddTool(mcp.NewTool("yaml_to_json",
		mcp.WithDescription("Convert YAML to JSON"),
		mcp.WithString("input", mcp.Required(), mcp.Description("YAML string")),
		mcp.WithBoolean("pretty", mcp.Description("Pretty-print the JSON output (default true)")),
	), yamlToJsonHandler)

	s.AddTool(mcp.NewTool("json_to_toml",
		mcp.WithDescription("Convert JSON to TOML"),
		mcp.WithString("input", mcp.Required(), mcp.Description("JSON string")),
	), jsonToTomlHandler)

	s.AddTool(mcp.NewTool("toml_to_json",
		mcp.WithDescription("Convert TOML to JSON"),
		mcp.WithString("input", mcp.Required(), mcp.Description("TOML string")),
		mcp.WithBoolean("pretty", mcp.Description("Pretty-print the JSON output (default true)")),
	), tomlToJsonHandler)

	s.AddTool(mcp.NewTool("toml_to_yaml",
		mcp.WithDescription("Convert TOML to YAML"),
		mcp.WithString("input", mcp.Required(), mcp.Description("TOML string")),
	), tomlToYamlHandler)

	s.AddTool(mcp.NewTool("yaml_to_toml",
		mcp.WithDescription("Convert YAML to TOML"),
		mcp.WithString("input", mcp.Required(), mcp.Description("YAML string")),
	), yamlToTomlHandler)

	s.AddTool(mcp.NewTool("json_to_xml",
		mcp.WithDescription("Convert a JSON object to XML"),
		mcp.WithString("input", mcp.Required(), mcp.Description("JSON string (must be an object)")),
		mcp.WithString("root", mcp.Description("Root element name (default 'root')")),
	), jsonToXmlHandler)

	s.AddTool(mcp.NewTool("xml_to_json",
		mcp.WithDescription("Convert XML to a JSON representation"),
		mcp.WithString("input", mcp.Required(), mcp.Description("XML string")),
		mcp.WithBoolean("pretty", mcp.Description("Pretty-print the JSON output (default true)")),
	), xmlToJsonHandler)

	s.AddTool(mcp.NewTool("xml_format",
		mcp.WithDescription("Pretty-print / format an XML document"),
		mcp.WithString("input", mcp.Required(), mcp.Description("XML string to format")),
		mcp.WithNumber("indent", mcp.Description("Indent size in spaces (default 2)")),
	), xmlFormatHandler)

	s.AddTool(mcp.NewTool("json_to_csv",
		mcp.WithDescription("Convert a JSON array of objects to CSV"),
		mcp.WithString("input", mcp.Required(), mcp.Description("JSON array of objects")),
	), jsonToCsvHandler)

	s.AddTool(mcp.NewTool("yaml_view",
		mcp.WithDescription("Validate and pretty-print YAML"),
		mcp.WithString("input", mcp.Required(), mcp.Description("YAML string to validate/view")),
	), yamlViewHandler)
}

func jsonFormatHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	indent := 2
	if i, ok := req.GetArguments()["indent"].(float64); ok {
		indent = int(i)
	}
	var obj interface{}
	if err := json.Unmarshal([]byte(input), &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid JSON: %v", err)), nil
	}
	out, err := json.MarshalIndent(obj, "", strings.Repeat(" ", indent))
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(string(out)), nil
}

func jsonMinifyHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var obj interface{}
	if err := json.Unmarshal([]byte(input), &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid JSON: %v", err)), nil
	}
	out, err := json.Marshal(obj)
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(string(out)), nil
}

func jsonDiffHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	left, err := req.RequireString("left")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	right, err := req.RequireString("right")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	// Normalize both sides
	normalise := func(s string) string {
		var obj interface{}
		if err := json.Unmarshal([]byte(s), &obj); err != nil {
			return s
		}
		out, _ := json.MarshalIndent(obj, "", "  ")
		return string(out)
	}
	dmp := diffmatchpatch.New()
	diffs := dmp.DiffMain(normalise(left), normalise(right), false)
	return mcp.NewToolResultText(dmp.DiffPrettyText(diffs)), nil
}

func jsonToYamlHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var obj interface{}
	if err := json.Unmarshal([]byte(input), &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid JSON: %v", err)), nil
	}
	out, err := yaml.Marshal(obj)
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(string(out)), nil
}

func yamlToJsonHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	pretty := true
	if p, ok := req.GetArguments()["pretty"].(bool); ok {
		pretty = p
	}
	var obj interface{}
	if err := yaml.Unmarshal([]byte(input), &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid YAML: %v", err)), nil
	}
	obj = convertYAMLToJSON(obj)
	var out []byte
	if pretty {
		out, err = json.MarshalIndent(obj, "", "  ")
	} else {
		out, err = json.Marshal(obj)
	}
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(string(out)), nil
}

// convertYAMLToJSON recursively converts map[interface{}]interface{} from yaml.v3 to map[string]interface{}
func convertYAMLToJSON(v interface{}) interface{} {
	switch val := v.(type) {
	case map[string]interface{}:
		for k, vv := range val {
			val[k] = convertYAMLToJSON(vv)
		}
		return val
	case map[interface{}]interface{}:
		result := make(map[string]interface{})
		for k, vv := range val {
			result[fmt.Sprintf("%v", k)] = convertYAMLToJSON(vv)
		}
		return result
	case []interface{}:
		for i, vv := range val {
			val[i] = convertYAMLToJSON(vv)
		}
		return val
	}
	return v
}

func jsonToTomlHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var obj map[string]interface{}
	if err := json.Unmarshal([]byte(input), &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid JSON: %v", err)), nil
	}
	var buf bytes.Buffer
	if err := toml.NewEncoder(&buf).Encode(obj); err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(buf.String()), nil
}

func tomlToJsonHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	pretty := true
	if p, ok := req.GetArguments()["pretty"].(bool); ok {
		pretty = p
	}
	var obj map[string]interface{}
	if _, err := toml.Decode(input, &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid TOML: %v", err)), nil
	}
	var out []byte
	if pretty {
		out, err = json.MarshalIndent(obj, "", "  ")
	} else {
		out, err = json.Marshal(obj)
	}
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(string(out)), nil
}

func tomlToYamlHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var obj map[string]interface{}
	if _, err := toml.Decode(input, &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid TOML: %v", err)), nil
	}
	out, err := yaml.Marshal(obj)
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(string(out)), nil
}

func yamlToTomlHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var obj interface{}
	if err := yaml.Unmarshal([]byte(input), &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid YAML: %v", err)), nil
	}
	obj = convertYAMLToJSON(obj)
	var buf bytes.Buffer
	if err := toml.NewEncoder(&buf).Encode(obj); err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(buf.String()), nil
}

// xmlNode is used for simple XML → JSON conversion
type xmlNode struct {
	XMLName  xml.Name
	Attrs    []xml.Attr `xml:",any,attr"`
	Content  string     `xml:",chardata"`
	Children []xmlNode  `xml:",any"`
}

func jsonToXmlHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	root, _ := req.GetArguments()["root"].(string)
	if root == "" {
		root = "root"
	}
	var obj interface{}
	if err := json.Unmarshal([]byte(input), &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid JSON: %v", err)), nil
	}
	var sb strings.Builder
	sb.WriteString(xml.Header)
	jsonToXMLWriter(&sb, root, obj, 0)
	return mcp.NewToolResultText(sb.String()), nil
}

func jsonToXMLWriter(sb *strings.Builder, tag string, v interface{}, depth int) {
	indent := strings.Repeat("  ", depth)
	switch val := v.(type) {
	case map[string]interface{}:
		sb.WriteString(indent + "<" + tag + ">\n")
		for k, vv := range val {
			jsonToXMLWriter(sb, k, vv, depth+1)
		}
		sb.WriteString(indent + "</" + tag + ">\n")
	case []interface{}:
		for _, item := range val {
			jsonToXMLWriter(sb, tag, item, depth)
		}
	case nil:
		sb.WriteString(indent + "<" + tag + "/>\n")
	default:
		sb.WriteString(fmt.Sprintf("%s<%s>%v</%s>\n", indent, tag, val, tag))
	}
}

func xmlToJsonHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	pretty := true
	if p, ok := req.GetArguments()["pretty"].(bool); ok {
		pretty = p
	}
	var node xmlNode
	if err := xml.Unmarshal([]byte(input), &node); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid XML: %v", err)), nil
	}
	obj := xmlNodeToMap(node)
	var out []byte
	if pretty {
		out, err = json.MarshalIndent(obj, "", "  ")
	} else {
		out, err = json.Marshal(obj)
	}
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(string(out)), nil
}

func xmlNodeToMap(node xmlNode) map[string]interface{} {
	result := make(map[string]interface{})
	for _, attr := range node.Attrs {
		result["@"+attr.Name.Local] = attr.Value
	}
	if len(node.Children) == 0 {
		content := strings.TrimSpace(node.Content)
		if len(node.Attrs) == 0 {
			return map[string]interface{}{node.XMLName.Local: content}
		}
		result["#text"] = content
		return map[string]interface{}{node.XMLName.Local: result}
	}
	children := make(map[string]interface{})
	for _, child := range node.Children {
		childMap := xmlNodeToMap(child)
		key := child.XMLName.Local
		if existing, ok := children[key]; ok {
			switch ex := existing.(type) {
			case []interface{}:
				children[key] = append(ex, childMap[key])
			default:
				children[key] = []interface{}{ex, childMap[key]}
			}
		} else {
			children[key] = childMap[key]
		}
	}
	for k, v := range children {
		result[k] = v
	}
	return map[string]interface{}{node.XMLName.Local: result}
}

func xmlFormatHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	indent := 2
	if i, ok := req.GetArguments()["indent"].(float64); ok {
		indent = int(i)
	}
	var node xmlNode
	if err := xml.Unmarshal([]byte(input), &node); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid XML: %v", err)), nil
	}
	var buf bytes.Buffer
	buf.WriteString(xml.Header)
	enc := xml.NewEncoder(&buf)
	enc.Indent("", strings.Repeat(" ", indent))
	if err := enc.Encode(node); err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(buf.String()), nil
}

func jsonToCsvHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var rows []map[string]interface{}
	if err := json.Unmarshal([]byte(input), &rows); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid JSON array: %v", err)), nil
	}
	if len(rows) == 0 {
		return mcp.NewToolResultText(""), nil
	}

	// Collect headers maintaining insertion order
	headerSet := make(map[string]bool)
	var headers []string
	for _, row := range rows {
		for k := range row {
			if !headerSet[k] {
				headerSet[k] = true
				headers = append(headers, k)
			}
		}
	}

	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	_ = w.Write(headers)
	for _, row := range rows {
		record := make([]string, len(headers))
		for i, h := range headers {
			if v, ok := row[h]; ok {
				record[i] = fmt.Sprintf("%v", v)
			}
		}
		_ = w.Write(record)
	}
	w.Flush()
	return mcp.NewToolResultText(buf.String()), nil
}

func yamlViewHandler(_ context.Context, req mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	input, err := req.RequireString("input")
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	var obj interface{}
	if err := yaml.Unmarshal([]byte(input), &obj); err != nil {
		return mcp.NewToolResultError(fmt.Sprintf("invalid YAML: %v", err)), nil
	}
	out, err := yaml.Marshal(obj)
	if err != nil {
		return mcp.NewToolResultError(err.Error()), nil
	}
	return mcp.NewToolResultText(string(out)), nil
}
