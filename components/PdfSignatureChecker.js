'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper,
  Snackbar, Button, Alert, Stack, Chip, LinearProgress
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

function checkPdfSignatures(buffer) {
  const bytes = new Uint8Array(buffer);
  const text = new TextDecoder('latin1').decode(bytes);

  const sigPatterns = [
    { pattern: '/Sig', name: '/Sig' },
    { pattern: '/ByteRange', name: '/ByteRange' },
    { pattern: '/Contents', name: '/Contents (sig)' },
    { pattern: '/SubFilter', name: '/SubFilter' },
    { pattern: '/adbe.pkcs7', name: 'adbe.pkcs7' },
    { pattern: '/ETSI.CAdES', name: 'ETSI.CAdES' },
  ];

  const found = [];
  for (const { pattern, name } of sigPatterns) {
    if (text.includes(pattern)) {
      found.push(name);
    }
  }

  const sigCount = (text.match(/\/Sig\b/g) || []).length;

  return {
    hasSig: found.length > 0,
    sigCount,
    foundPatterns: found,
  };
}

const PdfSignatureChecker = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const processFile = useCallback((file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setSnackbar({ open: true, message: t('pdfSignatureChecker.notPdf') });
      return;
    }
    setLoading(true);
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target.result;
        const sigInfo = checkPdfSignatures(buffer);
        setResult({
          fileName: file.name,
          fileSize: file.size,
          ...sigInfo,
        });
      } catch (err) {
        setSnackbar({ open: true, message: t('pdfSignatureChecker.readError') });
      } finally {
        setLoading(false);
      }
    };
    reader.onerror = () => {
      setSnackbar({ open: true, message: t('pdfSignatureChecker.readError') });
      setLoading(false);
    };
    reader.readAsArrayBuffer(file);
  }, [t]);

  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  }, [processFile]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('pdfSignatureChecker.title')}
      </Typography>

      <Paper
        elevation={2}
        sx={{
          p: isMobile ? 2 : 4,
          mb: 3,
          border: `2px dashed ${dragOver ? theme.palette.primary.main : theme.palette.divider}`,
          borderRadius: 2,
          bgcolor: dragOver ? (theme.palette.mode === 'dark' ? 'rgba(25,118,210,0.08)' : 'rgba(25,118,210,0.04)') : 'transparent',
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('pdf-upload-input').click()}
      >
        <input
          id="pdf-upload-input"
          type="file"
          accept=".pdf,application/pdf"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <Stack alignItems="center" spacing={1.5}>
          <UploadFileIcon sx={{ fontSize: 48, color: theme.palette.text.secondary }} />
          <Typography variant="body1" color="text.secondary" align="center">
            {t('pdfSignatureChecker.dropHere')}
          </Typography>
          <Button variant="outlined" component="span" onClick={e => e.stopPropagation()} sx={{ pointerEvents: 'none' }}>
            {t('pdfSignatureChecker.selectFile')}
          </Button>
        </Stack>
      </Paper>

      {loading && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

      {result && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.secondary">{t('pdfSignatureChecker.fileName')}</Typography>
                <Typography variant="body1" fontWeight={500} sx={{ wordBreak: 'break-all' }}>{result.fileName}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">{t('pdfSignatureChecker.fileSize')}</Typography>
                <Typography variant="body1" fontWeight={500}>{formatBytes(result.fileSize)}</Typography>
              </Box>
            </Box>

            <Alert
              severity={result.hasSig ? 'success' : 'warning'}
              icon={result.hasSig ? <CheckCircleIcon /> : <CancelIcon />}
            >
              {result.hasSig
                ? t('pdfSignatureChecker.hasSignature', { count: result.sigCount })
                : t('pdfSignatureChecker.noSignature')}
            </Alert>

            {result.hasSig && result.foundPatterns.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                  {t('pdfSignatureChecker.foundPatterns')}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
                  {result.foundPatterns.map(p => (
                    <Chip key={p} label={p} size="small" variant="outlined" color="primary" />
                  ))}
                </Box>
              </Box>
            )}
          </Stack>
        </Paper>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Container>
  );
};

export default PdfSignatureChecker;
