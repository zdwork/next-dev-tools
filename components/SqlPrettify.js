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
import { format } from 'sql-formatter';

const DIALECTS = [
  { value: 'sql', label: 'SQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'sqlite', label: 'SQLite' },
];

const INDENT_OPTIONS = [
  { value: 2, label: '2 spaces' },
  { value: 4, label: '4 spaces' },
  { value: 0, label: 'Tab' },
];

const SqlPrettify = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [input, setInput] = useState('');
  const [dialect, setDialect] = useState('sql');
  const [indentSize, setIndentSize] = useState(2);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(() => {
    if (!input.trim()) return { output: '', error: null };
    try {
      const tabWidth = indentSize === 0 ? undefined : indentSize;
      const useTabs = indentSize === 0;
      const output = format(input, {
        language: dialect,
        tabWidth: tabWidth || 2,
        useTabs,
        keywordCase: 'upper',
      });
      return { output, error: null };
    } catch (e) {
      return { output: '', error: e.message };
    }
  }, [input, dialect, indentSize]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '1100px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('sqlPrettify.title')}
      </Typography>

      {/* Options */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2 }}>
        <Stack direction={isMobile ? 'column' : 'row'} spacing={2}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t('sqlPrettify.dialect')}</InputLabel>
            <Select value={dialect} label={t('sqlPrettify.dialect')} onChange={e => setDialect(e.target.value)}>
              {DIALECTS.map(d => (
                <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t('sqlPrettify.indent')}</InputLabel>
            <Select value={indentSize} label={t('sqlPrettify.indent')} onChange={e => setIndentSize(e.target.value)}>
              {INDENT_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2 }}>
        {/* Input */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">{t('sqlPrettify.input')}</Typography>
            <Button size="small" color="inherit" onClick={() => setInput('')}>{t('common.clear')}</Button>
          </Box>
          <TextField
            multiline
            minRows={16}
            maxRows={30}
            fullWidth
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="SELECT * FROM users WHERE id = 1"
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
          />
        </Paper>

        {/* Output */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">{t('sqlPrettify.output')}</Typography>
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
            placeholder={t('sqlPrettify.outputPlaceholder')}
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

export default SqlPrettify;
