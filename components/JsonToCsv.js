'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, Alert, FormControl, InputLabel, Select, MenuItem,
  FormControlLabel, Checkbox, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const SEPARATORS = [
  { label: 'Comma (,)', value: ',' },
  { label: 'Tab (\\t)', value: '\t' },
  { label: 'Semicolon (;)', value: ';' },
  { label: 'Pipe (|)', value: '|' },
];

function jsonToCsv(data, separator, includeHeader) {
  if (!Array.isArray(data) || data.length === 0) throw new Error('Input must be a non-empty JSON array');
  const keys = [...new Set(data.flatMap(row => Object.keys(row)))];
  const escape = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(separator) || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  };
  const rows = data.map(row => keys.map(k => escape(row[k])).join(separator));
  if (includeHeader) rows.unshift(keys.map(k => escape(k)).join(separator));
  return rows.join('\n');
}

const JsonToCsv = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [input, setInput] = useState('');
  const [separator, setSeparator] = useState(',');
  const [includeHeader, setIncludeHeader] = useState(true);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(() => {
    if (!input.trim()) return { output: '', error: null };
    try {
      const parsed = JSON.parse(input);
      const output = jsonToCsv(parsed, separator, includeHeader);
      return { output, error: null };
    } catch (e) {
      return { output: '', error: e.message };
    }
  }, [input, separator, includeHeader]);

  const handleDownload = () => {
    if (!result.output) return;
    const blob = new Blob([result.output], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'output.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('jsonToCsv.title')}
      </Typography>

      {/* Options */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2 }}>
        <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems={isMobile ? 'flex-start' : 'center'}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>{t('jsonToCsv.separator')}</InputLabel>
            <Select value={separator} label={t('jsonToCsv.separator')} onChange={e => setSeparator(e.target.value)}>
              {SEPARATORS.map(s => (
                <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControlLabel
            control={<Checkbox checked={includeHeader} onChange={e => setIncludeHeader(e.target.checked)} />}
            label={t('jsonToCsv.includeHeader')}
          />
        </Stack>
      </Paper>

      <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2 }}>
        {/* Input */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Typography variant="subtitle2" gutterBottom color="text.secondary">{t('jsonToCsv.input')}</Typography>
          <TextField
            multiline
            minRows={12}
            maxRows={20}
            fullWidth
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder='[{"name":"Alice","age":30},{"name":"Bob","age":25}]'
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
          />
        </Paper>

        {/* Output */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">{t('jsonToCsv.output')}</Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Tooltip title={t('common.copy')}>
                <span>
                  <IconButton size="small" onClick={() => handleCopy(result.output)} disabled={!result.output}>
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title={t('jsonToCsv.download')}>
                <span>
                  <IconButton size="small" onClick={handleDownload} disabled={!result.output}>
                    <DownloadIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          </Box>

          {result.error && <Alert severity="error" sx={{ mb: 1, fontSize: 12 }}>{result.error}</Alert>}

          <TextField
            multiline
            minRows={12}
            maxRows={20}
            fullWidth
            value={result.output}
            InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
            placeholder={t('jsonToCsv.outputPlaceholder')}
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

export default JsonToCsv;
