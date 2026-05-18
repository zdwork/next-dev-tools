'use client';
import React, { useState, useMemo } from 'react';
import {
  Container, Box, Typography, TextField, IconButton, Snackbar,
  Paper, FormControlLabel, Checkbox, Select, MenuItem, FormControl,
  InputLabel, Stack, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const SEPARATORS = [
  { label: 'Newline', value: '\n' },
  { label: 'Comma', value: ', ' },
  { label: 'Semicolon', value: '; ' },
  { label: 'Pipe', value: ' | ' },
  { label: 'Space', value: ' ' },
];

const ListConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const [trimWs, setTrimWs] = useState(true);
  const [removeDupes, setRemoveDupes] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [sortAlpha, setSortAlpha] = useState(false);
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [separator, setSeparator] = useState('\n');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const { output, count } = useMemo(() => {
    if (!input.trim()) return { output: '', count: 0 };

    let items = input.split('\n');

    if (trimWs) items = items.map(i => i.trim()).filter(i => i.length > 0);
    else items = items.filter(i => i.length > 0);

    if (removeDupes) items = [...new Set(items)];
    if (sortAlpha) items = [...items].sort((a, b) => a.localeCompare(b));
    if (reverse) items = [...items].reverse();
    if (prefix || suffix) items = items.map(i => `${prefix}${i}${suffix}`);

    return { output: items.join(separator), count: items.length };
  }, [input, trimWs, removeDupes, reverse, sortAlpha, prefix, suffix, separator]);

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('listConverter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          {t('listConverter.options', 'Options')}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
          <FormControlLabel
            control={<Checkbox size="small" checked={trimWs} onChange={e => setTrimWs(e.target.checked)} />}
            label={<Typography variant="body2">{t('listConverter.trimWhitespace', 'Trim whitespace')}</Typography>}
          />
          <FormControlLabel
            control={<Checkbox size="small" checked={removeDupes} onChange={e => setRemoveDupes(e.target.checked)} />}
            label={<Typography variant="body2">{t('listConverter.removeDuplicates', 'Remove duplicates')}</Typography>}
          />
          <FormControlLabel
            control={<Checkbox size="small" checked={reverse} onChange={e => setReverse(e.target.checked)} />}
            label={<Typography variant="body2">{t('listConverter.reverseOrder', 'Reverse order')}</Typography>}
          />
          <FormControlLabel
            control={<Checkbox size="small" checked={sortAlpha} onChange={e => setSortAlpha(e.target.checked)} />}
            label={<Typography variant="body2">{t('listConverter.sortAlphabetically', 'Sort alphabetically')}</Typography>}
          />
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
          <TextField
            size="small"
            label={t('listConverter.prefix', 'Add prefix')}
            value={prefix}
            onChange={e => setPrefix(e.target.value)}
            sx={{ flex: 1 }}
          />
          <TextField
            size="small"
            label={t('listConverter.suffix', 'Add suffix')}
            value={suffix}
            onChange={e => setSuffix(e.target.value)}
            sx={{ flex: 1 }}
          />
          <FormControl size="small" sx={{ flex: 1, minWidth: 140 }}>
            <InputLabel>{t('listConverter.outputSeparator', 'Output separator')}</InputLabel>
            <Select
              value={separator}
              label={t('listConverter.outputSeparator', 'Output separator')}
              onChange={e => setSeparator(e.target.value)}
            >
              {SEPARATORS.map(s => (
                <MenuItem key={s.label} value={s.value}>{s.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            {t('listConverter.input', 'Input')}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={isMobile ? 8 : 14}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('listConverter.inputPlaceholder', 'Enter one item per line...')}
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="subtitle1">
                {t('listConverter.output', 'Output')}
              </Typography>
              {count > 0 && (
                <Chip label={`${count} ${t('listConverter.items', 'items')}`} size="small" color="primary" variant="outlined" />
              )}
            </Box>
            <IconButton size="small" onClick={handleCopy} disabled={!output}>
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Box>
          <TextField
            fullWidth
            multiline
            rows={isMobile ? 8 : 14}
            value={output}
            InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
            placeholder={t('listConverter.outputPlaceholder', 'Processed output will appear here...')}
          />
        </Box>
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

export default ListConverter;
