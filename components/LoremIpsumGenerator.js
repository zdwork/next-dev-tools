'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Select, MenuItem, FormControl, InputLabel, FormControlLabel, Checkbox, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { LoremIpsum } from 'lorem-ipsum';

const lorem = new LoremIpsum({
  sentencesPerParagraph: { max: 8, min: 4 },
  wordsPerSentence: { max: 16, min: 4 },
});

const LOREM_IPSUM_START = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ';

function generateText(mode, count, startWithLorem) {
  let result = '';
  switch (mode) {
    case 'paragraphs':
      result = lorem.generateParagraphs(count);
      break;
    case 'sentences':
      result = lorem.generateSentences(count);
      break;
    case 'words':
      result = lorem.generateWords(count);
      break;
    case 'bytes': {
      let text = '';
      while (text.length < count) {
        text += lorem.generateParagraphs(1) + ' ';
      }
      result = text.slice(0, count);
      break;
    }
    default:
      result = lorem.generateParagraphs(count);
  }
  if (startWithLorem && result) {
    const firstSentenceEnd = result.indexOf('. ');
    if (firstSentenceEnd !== -1) {
      result = LOREM_IPSUM_START + result.slice(firstSentenceEnd + 2);
    } else {
      result = LOREM_IPSUM_START + result;
    }
  }
  return result;
}

const LoremIpsumGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [mode, setMode] = useState('paragraphs');
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState('');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleGenerate = useCallback(() => {
    const n = Math.max(1, parseInt(count) || 1);
    const result = generateText(mode, n, startWithLorem);
    setOutput(result);
  }, [mode, count, startWithLorem]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('loremIpsumGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems={isMobile ? 'stretch' : 'center'}>
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel>{t('loremIpsumGenerator.mode')}</InputLabel>
              <Select value={mode} label={t('loremIpsumGenerator.mode')} onChange={e => setMode(e.target.value)}>
                <MenuItem value="paragraphs">{t('loremIpsumGenerator.paragraphs')}</MenuItem>
                <MenuItem value="sentences">{t('loremIpsumGenerator.sentences')}</MenuItem>
                <MenuItem value="words">{t('loremIpsumGenerator.words')}</MenuItem>
                <MenuItem value="bytes">{t('loremIpsumGenerator.bytes')}</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label={t('loremIpsumGenerator.count')}
              type="number"
              value={count}
              onChange={e => setCount(e.target.value)}
              slotProps={{ htmlInput: { min: 1, max: mode === 'bytes' ? 100000 : 100 } }}
              sx={{ width: 120 }}
            />
            <FormControlLabel
              control={<Checkbox checked={startWithLorem} onChange={e => setStartWithLorem(e.target.checked)} />}
              label={t('loremIpsumGenerator.startWithLorem')}
            />
          </Stack>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="contained" startIcon={<RefreshIcon />} onClick={handleGenerate}>
              {t('loremIpsumGenerator.generate')}
            </Button>
          </Box>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <TextField
          multiline
          minRows={6}
          maxRows={20}
          fullWidth
          value={output}
          InputProps={{ readOnly: true, sx: { fontSize: 14, lineHeight: 1.8 } }}
          placeholder={t('loremIpsumGenerator.outputPlaceholder')}
        />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
          <Typography variant="caption" color="text.secondary">
            {output ? t('loremIpsumGenerator.charCount', { count: output.length }) : ''}
          </Typography>
          <Button
            variant="outlined"
            startIcon={<ContentCopyIcon />}
            onClick={() => handleCopy(output)}
            disabled={!output}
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

export default LoremIpsumGenerator;
