'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack,
  FormControlLabel, Switch, Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const SlugifyString = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const [separator, setSeparator] = useState('-');
  const [lowercase, setLowercase] = useState(true);
  const [strict, setStrict] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const output = useMemo(() => {
    if (!input) return '';
    try {
      const slugify = require('slugify');
      return slugify.default ? slugify.default(input, { replacement: separator, lower: lowercase, strict }) : slugify(input, { replacement: separator, lower: lowercase, strict });
    } catch {
      return input
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, separator)
        .replace(/^-+|-+$/g, '');
    }
  }, [input, separator, lowercase, strict]);

  const handleCopy = useCallback(() => {
    if (!output) return;
    navigator.clipboard.writeText(output)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [output, t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('slugifyString.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            label={t('slugifyString.input')}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('slugifyString.inputPlaceholder')}
          />

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>{t('slugifyString.separator')}</InputLabel>
              <Select value={separator} label={t('slugifyString.separator')} onChange={e => setSeparator(e.target.value)}>
                <MenuItem value="-">- (hyphen)</MenuItem>
                <MenuItem value="_">_ (underscore)</MenuItem>
                <MenuItem value=".">. (dot)</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={<Switch checked={lowercase} onChange={e => setLowercase(e.target.checked)} />}
              label={t('slugifyString.lowercase')}
            />
            <FormControlLabel
              control={<Switch checked={strict} onChange={e => setStrict(e.target.checked)} />}
              label={t('slugifyString.strict')}
            />
          </Box>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Typography variant="subtitle2" gutterBottom color="text.secondary">
          {t('slugifyString.output')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
          <TextField
            fullWidth
            value={output}
            InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 16 } }}
            placeholder={t('slugifyString.outputPlaceholder')}
          />
          <Button
            variant="contained"
            startIcon={<ContentCopyIcon />}
            onClick={handleCopy}
            disabled={!output}
            sx={{ whiteSpace: 'nowrap' }}
          >
            {t('common.copy')}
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

export default SlugifyString;
