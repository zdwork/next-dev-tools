'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Select, MenuItem, FormControl, InputLabel, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { v1, v3, v4, v5, NIL } from 'uuid';

const NAMESPACE_DNS = '6ba7b810-9dad-11d1-80b4-00c04fd430c8';

const UuidGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [version, setVersion] = useState('v4');
  const [count, setCount] = useState(5);
  const [namespace, setNamespace] = useState(NAMESPACE_DNS);
  const [name, setName] = useState('');
  const [output, setOutput] = useState('');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const generateUuid = useCallback(() => {
    const qty = Math.max(1, Math.min(100, Number(count) || 1));
    const results = [];
    for (let i = 0; i < qty; i++) {
      if (version === 'NIL') {
        results.push(NIL);
      } else if (version === 'v1') {
        results.push(v1());
      } else if (version === 'v3') {
        try {
          results.push(v3(name || 'example', namespace || NAMESPACE_DNS));
        } catch {
          results.push('Invalid namespace UUID');
        }
      } else if (version === 'v4') {
        results.push(v4());
      } else if (version === 'v5') {
        try {
          results.push(v5(name || 'example', namespace || NAMESPACE_DNS));
        } catch {
          results.push('Invalid namespace UUID');
        }
      }
    }
    setOutput(results.join('\n'));
  }, [version, count, namespace, name]);

  const needsNamespace = version === 'v3' || version === 'v5';

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('uuidGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, alignItems: { xs: 'stretch', sm: 'center' } }}>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>{t('uuidGenerator.version')}</InputLabel>
              <Select value={version} label={t('uuidGenerator.version')} onChange={e => setVersion(e.target.value)}>
                <MenuItem value="NIL">NIL</MenuItem>
                <MenuItem value="v1">v1</MenuItem>
                <MenuItem value="v3">v3</MenuItem>
                <MenuItem value="v4">v4</MenuItem>
                <MenuItem value="v5">v5</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label={t('uuidGenerator.count')}
              type="number"
              size="small"
              value={count}
              onChange={e => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
              slotProps={{ htmlInput: { min: 1, max: 100 } }}
              sx={{ width: { xs: '100%', sm: 120 } }}
            />
          </Box>

          {needsNamespace && (
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <TextField
                label={t('uuidGenerator.namespace')}
                size="small"
                value={namespace}
                onChange={e => setNamespace(e.target.value)}
                fullWidth
                placeholder={NAMESPACE_DNS}
              />
              <TextField
                label={t('uuidGenerator.name')}
                size="small"
                value={name}
                onChange={e => setName(e.target.value)}
                fullWidth
                placeholder="example.com"
              />
            </Box>
          )}
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 2 }}>
        <TextField
          multiline
          minRows={5}
          maxRows={15}
          fullWidth
          value={output}
          InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 14 } }}
          placeholder={t('uuidGenerator.outputPlaceholder')}
        />
        <Box sx={{ display: 'flex', gap: 1, mt: 1.5, justifyContent: 'flex-end' }}>
          <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={() => handleCopy(output)} disabled={!output}>
            {t('common.copy')}
          </Button>
          <Button variant="contained" startIcon={<RefreshIcon />} onClick={generateUuid}>
            {t('uuidGenerator.generate')}
          </Button>
        </Box>
      </Paper>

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

export default UuidGenerator;
