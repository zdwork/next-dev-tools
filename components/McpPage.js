import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Tabs,
  Tab,
  Divider,
  Alert,
  Tooltip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import CodeIcon from '@mui/icons-material/Code';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import { useTranslation } from 'next-i18next/pages';

const MCP_URL = 'https://mcp.error.cn';
const LOCAL_SSE_URL = 'http://localhost:8080/sse';
const STDIO_COMMAND = '/absolute/path/to/next-dev-tools-mcp';

const TOOL_CATEGORIES = [
  {
    key: 'encoding',
    tools: ['base64_encode/decode', 'url_encode/decode', 'html_entities_encode/decode', 'text_to_binary', 'binary_to_text', 'text_to_nato', 'text_to_unicode'],
  },
  {
    key: 'hashing',
    tools: ['hash_text', 'hmac_generate', 'bcrypt_hash', 'bcrypt_verify', 'encrypt_text', 'decrypt_text', 'rsa_key_pair_generate'],
  },
  {
    key: 'generators',
    tools: ['uuid_generate', 'ulid_generate', 'password_generate', 'token_generate', 'lorem_ipsum', 'otp_generate', 'bip39_generate', 'mac_address_generate', 'random_port', 'basic_auth_generate'],
  },
  {
    key: 'formats',
    tools: ['json_format', 'json_minify', 'json_diff', 'json_to_yaml', 'json_to_xml', 'json_to_csv', 'json_to_toml', 'yaml_to_json', 'yaml_to_toml', 'toml_to_json', 'toml_to_yaml', 'xml_to_json', 'xml_format', 'yaml_view'],
  },
  {
    key: 'converters',
    tools: ['timestamp_convert', 'datetime_convert', 'temperature_convert', 'byte_unit_convert', 'integer_base_convert', 'color_convert', 'roman_numeral_convert', 'percentage_calculate'],
  },
  {
    key: 'parsers',
    tools: ['jwt_parse', 'url_parse', 'user_agent_parse', 'phone_parse', 'iban_validate', 'email_normalize'],
  },
  {
    key: 'network',
    tools: ['ipv4_subnet', 'ipv4_range_expand', 'ipv4_address_convert', 'ipv6_ula_generate', 'mac_address_lookup'],
  },
  {
    key: 'devtools',
    tools: ['regex_test', 'crontab_generate', 'crontab_next_runs', 'chmod_calculate', 'docker_run_to_compose', 'text_diff', 'qr_code_generate'],
  },
  {
    key: 'misc',
    tools: ['http_status_info', 'mime_type_lookup', 'math_evaluate', 'word_count', 'case_convert', 'slugify', 'string_obfuscate', 'eta_calculate', 'numeronym_generate', 'password_strength_analyse'],
  },
];

const CATEGORY_COLORS = {
  encoding: '#6c47ff',
  hashing: '#e91e63',
  generators: '#ff9800',
  formats: '#2196f3',
  converters: '#00bcd4',
  parsers: '#4caf50',
  network: '#3f51b5',
  devtools: '#f44336',
  misc: '#9c27b0',
};

function CopyButton({ text, size = 'small' }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).catch(() => {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    });
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <Tooltip title={copied ? 'Copied!' : 'Copy'}>
      <Box
        onClick={handleCopy}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          cursor: 'pointer',
          color: copied ? 'success.main' : 'text.secondary',
          transition: 'color 0.2s',
          '&:hover': { color: copied ? 'success.main' : 'primary.main' },
        }}
      >
        {copied ? <CheckIcon sx={{ fontSize: size === 'small' ? 16 : 20 }} /> : <ContentCopyIcon sx={{ fontSize: size === 'small' ? 16 : 20 }} />}
      </Box>
    </Tooltip>
  );
}

function CodeBlock({ code, language = 'json' }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 2,
        overflow: 'hidden',
        border: `1px solid ${theme.palette.divider}`,
        mt: 1,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 0.75,
          background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography sx={{ fontSize: '12px', color: 'text.secondary', fontFamily: 'monospace' }}>
          {language}
        </Typography>
        <CopyButton text={code} />
      </Box>
      <Box
        component="pre"
        sx={{
          m: 0,
          p: 2,
          overflowX: 'auto',
          background: isDark ? '#161b22' : '#f6f8fa',
          fontFamily: '"JetBrains Mono", "Fira Code", "Consolas", monospace',
          fontSize: '13px',
          lineHeight: 1.6,
          color: isDark ? '#e6edf3' : '#24292f',
          '&::-webkit-scrollbar': { height: '6px' },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': { background: theme.palette.divider, borderRadius: 3 },
        }}
      >
        {code}
      </Box>
    </Box>
  );
}

export default function McpPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [activeTab, setActiveTab] = useState(0);
  const [connectionMode, setConnectionMode] = useState(0);

  const REMOTE_CURSOR_JSON = `{
  "mcpServers": {
    "next-dev-tools": {
      "url": "${MCP_URL}/sse"
    }
  }
}`;

  const REMOTE_CLAUDE_JSON = `{
  "mcpServers": {
    "next-dev-tools": {
      "url": "${MCP_URL}/sse",
      "transport": "sse"
    }
  }
}`;

  const STDIO_JSON = `{
  "mcpServers": {
    "next-dev-tools": {
      "command": "${STDIO_COMMAND}",
      "args": []
    }
  }
}`;

  const LOCAL_SSE_CURSOR_JSON = `{
  "mcpServers": {
    "next-dev-tools": {
      "url": "${LOCAL_SSE_URL}"
    }
  }
}`;

  const LOCAL_SSE_CLAUDE_JSON = `{
  "mcpServers": {
    "next-dev-tools": {
      "url": "${LOCAL_SSE_URL}",
      "transport": "sse"
    }
  }
}`;

  const configByMode = [
    [REMOTE_CURSOR_JSON, REMOTE_CLAUDE_JSON],
    [STDIO_JSON, STDIO_JSON],
    [LOCAL_SSE_CURSOR_JSON, LOCAL_SSE_CLAUDE_JSON],
  ];
  const activeConfig = configByMode[connectionMode][activeTab];
  const configPath = activeTab === 0 ? '~/.cursor/mcp.json' : '~/Library/Application Support/Claude/claude_desktop_config.json';

  const connectionDescKeys = ['cursorDescRemote', 'cursorDescStdio', 'cursorDescLocalSse'];
  const claudeDescKeys = ['claudeDescRemote', 'claudeDescStdio', 'claudeDescLocalSse'];
  const activeDescKey = activeTab === 0 ? connectionDescKeys[connectionMode] : claudeDescKeys[connectionMode];

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      {/* Hero */}
      <Box
        sx={{
          position: 'relative',
          borderRadius: 3,
          overflow: 'hidden',
          mb: 5,
          p: { xs: 3, md: 5 },
          background: isDark
            ? 'linear-gradient(135deg, rgba(108,71,255,0.18) 0%, rgba(0,180,216,0.12) 100%)'
            : 'linear-gradient(135deg, rgba(108,71,255,0.08) 0%, rgba(0,180,216,0.06) 100%)',
          border: `1px solid ${isDark ? 'rgba(108,71,255,0.3)' : 'rgba(108,71,255,0.15)'}`,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ fontWeight: 800, lineHeight: 1.2 }}>
            {t('mcp.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Model Context Protocol
          </Typography>
        </Box>

        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 680, mb: 3, lineHeight: 1.7 }}>
          {t('mcp.heroDescription')}
        </Typography>

        {/* MCP URL */}
        <Box sx={{ maxWidth: '100%' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.75, fontWeight: 600 }}>
            {t('mcp.remoteUrlLabel')}
          </Typography>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1,
              borderRadius: 2,
              background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
              border: `1px solid ${theme.palette.divider}`,
              flexWrap: 'wrap',
              maxWidth: '100%',
            }}
          >
            <Typography sx={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: 600, wordBreak: 'break-all' }}>
              {MCP_URL}
            </Typography>
            <CopyButton text={MCP_URL} size="medium" />
            <Tooltip title={t('mcp.openUrl')}>
              <Box
                component="a"
                href={MCP_URL}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ display: 'inline-flex', color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
              >
                <OpenInNewIcon sx={{ fontSize: 16 }} />
              </Box>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      <Alert
        severity="info"
        icon={
          <LightbulbOutlinedIcon
            sx={{ display: { xs: 'none', sm: 'block' } }}
          />
        }
        sx={{
          mb: 5,
          borderRadius: 2,
          alignItems: 'flex-start',
          '& .MuiAlert-message': { width: '100%' },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1, sm: 0 },
            alignItems: 'flex-start',
          }}
        >
          <LightbulbOutlinedIcon
            sx={{
              fontSize: 24,
              color: 'info.main',
              flexShrink: 0,
              display: { xs: 'block', sm: 'none' },
            }}
          />
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
              {t('mcp.tipsTitle')}
            </Typography>
            <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
              {t('mcp.tipsContent')}
            </Typography>
          </Box>
        </Box>
      </Alert>

      {/* Features */}
      <Grid container spacing={2} sx={{ mb: 5 }}>
        {[
          { icon: <RocketLaunchIcon sx={{ fontSize: 22, color: '#6c47ff' }} />, key: 'feature1' },
          { icon: <HomeWorkOutlinedIcon sx={{ fontSize: 22, color: '#4caf50' }} />, key: 'feature4' },
          { icon: <CodeIcon sx={{ fontSize: 22, color: '#ff9800' }} />, key: 'feature3' },
        ].map(({ icon, key }) => (
          <Grid size={{ xs: 12, sm: 4 }} key={key}>
            <Card
              variant="outlined"
              sx={{
                height: '100%',
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                transition: 'border-color 0.2s, box-shadow 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                  boxShadow: isDark ? '0 0 0 1px rgba(108,71,255,0.3)' : '0 2px 12px rgba(108,71,255,0.1)',
                },
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ mb: 1 }}>{icon}</Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {t(`mcp.${key}Title`)}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '13px', lineHeight: 1.5 }}>
                  {t(`mcp.${key}Desc`)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Start */}
      <Box sx={{ mb: 5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <RocketLaunchIcon sx={{ fontSize: 20, color: 'primary.main' }} />
          {t('mcp.quickStart')}
        </Typography>
        <Tabs
          value={connectionMode}
          onChange={(_, v) => setConnectionMode(v)}
          sx={{
            mb: 1.5,
            '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '13px', minWidth: 'auto', px: 2 },
            '& .MuiTabs-indicator': { background: 'linear-gradient(135deg, #6c47ff 0%, #00b4d8 100%)', height: 2 },
          }}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label={t('mcp.connectionRemote')} />
          <Tab label={t('mcp.connectionStdio')} />
          <Tab label={t('mcp.connectionLocalSse')} />
        </Tabs>

        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{
            mb: 2,
            '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '13px', minWidth: 'auto', px: 2 },
            '& .MuiTabs-indicator': { background: 'linear-gradient(135deg, #6c47ff 0%, #00b4d8 100%)', height: 2 },
          }}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Cursor" />
          <Tab label="Claude Desktop" />
        </Tabs>

        <Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1, lineHeight: 1.7 }}>
            {t(`mcp.${activeDescKey}`)}
          </Typography>
          {connectionMode === 1 && (
            <CodeBlock
              code={'cd mcp-server\nmake build\n./next-dev-tools-mcp'}
              language="bash"
            />
          )}
          {connectionMode === 2 && (
            <CodeBlock
              code={'cd mcp-server\nmake build\n./next-dev-tools-mcp --http --addr :8080'}
              language="bash"
            />
          )}
          <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 0.5, mt: connectionMode > 0 ? 2 : 0 }}>
            {configPath}
          </Typography>
          <CodeBlock code={activeConfig} language="json" />
          {connectionMode > 0 && (
            <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mt: 1.5, lineHeight: 1.6 }}>
              {t('mcp.restartHint')}
            </Typography>
          )}
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* Tool Categories */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <CodeIcon sx={{ fontSize: 20, color: 'primary.main' }} />
          {t('mcp.toolCategories')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          {t('mcp.toolCategoriesDesc')}
        </Typography>
        <Grid container spacing={2}>
          {TOOL_CATEGORIES.map(({ key, tools }) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={key}>
              <Card
                variant="outlined"
                sx={{
                  height: '100%',
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    px: 2,
                    py: 1.25,
                    background: `linear-gradient(135deg, ${CATEGORY_COLORS[key]}18 0%, ${CATEGORY_COLORS[key]}08 100%)`,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: CATEGORY_COLORS[key],
                      flexShrink: 0,
                    }}
                  />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: CATEGORY_COLORS[key] }}>
                    {t(`mcp.cat_${key}`)}
                  </Typography>
                </Box>
                <CardContent sx={{ p: 1.5 }}>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {tools.map(tool => (
                      <Chip
                        key={tool}
                        label={tool}
                        size="small"
                        sx={{
                          height: 22,
                          fontSize: '11px',
                          fontFamily: 'monospace',
                          background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                          color: 'text.secondary',
                          border: `1px solid ${theme.palette.divider}`,
                          '& .MuiChip-label': { px: 0.75 },
                        }}
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
}
