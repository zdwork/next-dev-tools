'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, Alert, FormControl, InputLabel, Select, MenuItem, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { XMLParser } from 'fast-xml-parser';

const INDENT_OPTIONS = [
  { value: '  ', label: '2 spaces' },
  { value: '    ', label: '4 spaces' },
  { value: '\t', label: 'Tab' },
];

function formatXml(xml, indent) {
  // Parse to validate
  const parser = new XMLParser({ ignoreAttributes: false, parseAttributeValue: false });
  parser.parse(xml); // throws if invalid

  // Pretty print using DOM-style regex approach
  let formatted = '';
  let depth = 0;
  const reg = /(<\/?[^>]+>|[^<]+)/g;
  const matches = xml.match(reg) || [];

  for (let i = 0; i < matches.length; i++) {
    const node = matches[i].trim();
    if (!node) continue;

    if (node.startsWith('</')) {
      // closing tag
      depth--;
      formatted += indent.repeat(Math.max(0, depth)) + node + '\n';
    } else if (node.startsWith('<?') || node.startsWith('<!')) {
      // declaration / doctype
      formatted += indent.repeat(depth) + node + '\n';
    } else if (node.startsWith('<') && !node.endsWith('/>') && !node.includes('</')) {
      // opening tag - check if next is text content (not a tag)
      const nextNode = matches[i + 1] ? matches[i + 1].trim() : '';
      if (nextNode && !nextNode.startsWith('<')) {
        // inline content
        const textContent = nextNode;
        const closeTag = matches[i + 2] ? matches[i + 2].trim() : '';
        formatted += indent.repeat(depth) + node + textContent + closeTag + '\n';
        i += 2;
      } else {
        formatted += indent.repeat(depth) + node + '\n';
        depth++;
      }
    } else {
      // self-closing or text
      formatted += indent.repeat(depth) + node + '\n';
    }
  }
  return formatted.trimEnd();
}

const XmlFormatter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState('  ');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(() => {
    if (!input.trim()) return { output: '', error: null };
    try {
      const output = formatXml(input, indent);
      return { output, error: null };
    } catch (e) {
      return { output: '', error: e.message };
    }
  }, [input, indent]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '1100px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('xmlFormatter.title')}
      </Typography>

      {/* Options */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>{t('xmlFormatter.indent')}</InputLabel>
          <Select value={indent} label={t('xmlFormatter.indent')} onChange={e => setIndent(e.target.value)}>
            {INDENT_OPTIONS.map(o => (
              <MenuItem key={o.label} value={o.value}>{o.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2 }}>
        {/* Input */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">{t('xmlFormatter.input')}</Typography>
            <Button size="small" color="inherit" onClick={() => setInput('')}>{t('common.clear')}</Button>
          </Box>
          <TextField
            multiline
            minRows={16}
            maxRows={30}
            fullWidth
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder='<root><child id="1">value</child></root>'
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
          />
        </Paper>

        {/* Output */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">{t('xmlFormatter.output')}</Typography>
            <Tooltip title={t('common.copy')}>
              <span>
                <IconButton size="small" onClick={() => handleCopy(result.output)} disabled={!result.output}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
          {result.error && <Alert severity="error" sx={{ mb: 1, fontSize: 12 }}>{result.error}</Alert>}
          <TextField
            multiline
            minRows={16}
            maxRows={30}
            fullWidth
            value={result.output}
            InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
            placeholder={t('xmlFormatter.outputPlaceholder')}
          />
        </Paper>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Container>
  );
};

export default XmlFormatter;
