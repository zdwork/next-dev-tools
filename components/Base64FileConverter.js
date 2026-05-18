'use client';
import React, { useState, useCallback, useRef } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Stack, Alert, Divider, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const Base64FileConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  // File → Base64
  const [fileInfo, setFileInfo] = useState(null);
  const [dataUrl, setDataUrl] = useState('');
  const [base64Only, setBase64Only] = useState('');
  const fileInputRef = useRef(null);

  // Base64 → File
  const [b64Input, setB64Input] = useState('');
  const [b64Filename, setB64Filename] = useState('output');
  const [b64Error, setB64Error] = useState('');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileInfo({ name: file.name, size: file.size, type: file.type || 'application/octet-stream' });
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target.result;
      setDataUrl(result);
      // Extract base64 part after the comma
      const commaIdx = result.indexOf(',');
      setBase64Only(commaIdx !== -1 ? result.slice(commaIdx + 1) : result);
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    setB64Error('');
    let raw = b64Input.trim();
    if (!raw) return;

    let mime = 'application/octet-stream';
    let b64 = raw;

    if (raw.startsWith('data:')) {
      const match = raw.match(/^data:([^;]+);base64,(.+)$/s);
      if (!match) {
        setB64Error(t('base64FileConverter.invalidBase64'));
        return;
      }
      mime = match[1];
      b64 = match[2];
    }

    try {
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = b64Filename || 'output';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setB64Error(t('base64FileConverter.decodeError'));
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('base64FileConverter.title')}
      </Typography>

      {/* File → Base64 */}
      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('base64FileConverter.fileToBase64')}
        </Typography>

        <input
          ref={fileInputRef}
          type="file"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <Box
          sx={{
            border: '2px dashed',
            borderColor: 'primary.light',
            borderRadius: 2,
            p: 3,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'border-color 0.2s',
            '&:hover': { borderColor: 'primary.main' },
          }}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) {
              // Simulate file input change
              const dt = new DataTransfer();
              dt.items.add(file);
              fileInputRef.current.files = dt.files;
              handleFileChange({ target: { files: dt.files } });
            }
          }}
        >
          <UploadFileIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
          <Typography variant="body1" color="text.secondary">
            {t('base64FileConverter.dropOrClick')}
          </Typography>
        </Box>

        {fileInfo && (
          <Box sx={{ mt: 2 }}>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
              <Chip label={fileInfo.name} size="small" />
              <Chip label={fileInfo.type} size="small" variant="outlined" />
              <Chip label={formatSize(fileInfo.size)} size="small" variant="outlined" />
            </Stack>

            <Box sx={{ position: 'relative' }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                {t('base64FileConverter.dataUrl')}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={dataUrl}
                InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: '0.75rem' } }}
                size="small"
              />
              <Tooltip title={t('common.copy')}>
                <IconButton
                  size="small"
                  sx={{ position: 'absolute', top: 28, right: 8 }}
                  onClick={() => handleCopy(dataUrl)}
                >
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>

            <Box sx={{ position: 'relative', mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                {t('base64FileConverter.base64Only')}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={base64Only}
                InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: '0.75rem' } }}
                size="small"
              />
              <Tooltip title={t('common.copy')}>
                <IconButton
                  size="small"
                  sx={{ position: 'absolute', top: 28, right: 8 }}
                  onClick={() => handleCopy(base64Only)}
                >
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        )}
      </Paper>

      {/* Base64 → File */}
      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('base64FileConverter.base64ToFile')}
        </Typography>

        <Stack spacing={2}>
          <TextField
            fullWidth
            multiline
            rows={5}
            label={t('base64FileConverter.base64Input')}
            placeholder="data:image/png;base64,iVBORw0K... or raw base64"
            value={b64Input}
            onChange={(e) => { setB64Input(e.target.value); setB64Error(''); }}
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: '0.75rem' } }}
          />

          <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems={isMobile ? 'stretch' : 'flex-end'}>
            <TextField
              label={t('base64FileConverter.filename')}
              value={b64Filename}
              onChange={(e) => setB64Filename(e.target.value)}
              size="medium"
              sx={{ flex: 1 }}
            />
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={handleDownload}
              disabled={!b64Input.trim()}
              sx={{ minWidth: 140, height: 56 }}
            >
              {t('base64FileConverter.download')}
            </Button>
          </Stack>

          {b64Error && <Alert severity="error">{b64Error}</Alert>}
        </Stack>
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

export default Base64FileConverter;
