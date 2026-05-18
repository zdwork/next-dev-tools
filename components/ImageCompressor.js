import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Slider,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const ZOOM_STEP = 0.1;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 4;

// Scrollable image view; scale controlled or internal
const ZoomableImage = ({ src, alt, scale: externalScale, onScaleChange, showToolbar = true }) => {
  const theme = useTheme();
  const [internalScale, setInternalScale] = useState(1);
  const isControlled = externalScale !== undefined;
  const scale = isControlled ? externalScale : internalScale;
  const containerRef = useRef(null);

  const setScale = (updater) => {
    const next = typeof updater === 'function' ? updater(scale) : updater;
    const clamped = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, +next.toFixed(2)));
    if (isControlled) onScaleChange?.(clamped);
    else setInternalScale(clamped);
  };

  const zoomIn  = () => setScale(s => Math.min(ZOOM_MAX, +(s + ZOOM_STEP).toFixed(2)));
  const zoomOut = () => setScale(s => Math.max(ZOOM_MIN, +(s - ZOOM_STEP).toFixed(2)));
  const reset   = () => setScale(1);

  // Trackpad pinch / Ctrl+wheel zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
      setScale(s => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, +(s + delta).toFixed(2))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, isControlled]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {showToolbar && (
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          mb: 0.5,
          px: 0.5,
          py: 0.25,
          borderRadius: 1,
          background: theme.palette.action.hover,
        }}>
          <Typography variant="caption" sx={{ minWidth: 38, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
            {Math.round(scale * 100)}%
          </Typography>
          <Tooltip title="缩小">
            <span>
              <IconButton size="small" onClick={zoomOut} disabled={scale <= ZOOM_MIN}>
                <ZoomOutIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="放大">
            <span>
              <IconButton size="small" onClick={zoomIn} disabled={scale >= ZOOM_MAX}>
                <ZoomInIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="重置">
            <span>
              <IconButton size="small" onClick={reset} disabled={scale === 1}>
                <ZoomOutMapIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      )}
      <Box
        ref={containerRef}
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          display: 'flex',
          alignItems: scale <= 1 ? 'center' : 'flex-start',
          justifyContent: scale <= 1 ? 'center' : 'flex-start',
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 1,
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Box
          component="img"
          src={src}
          alt={alt}
          sx={{
            display: 'block',
            maxWidth: scale <= 1 ? '100%' : 'none',
            maxHeight: scale <= 1 ? '100%' : 'none',
            width: scale <= 1 ? '100%' : 'auto',
            height: scale <= 1 ? '100%' : 'auto',
            objectFit: 'contain',
            transform: scale !== 1 ? `scale(${scale})` : 'none',
            transformOrigin: 'top left',
            transition: 'transform 0.15s ease',
          }}
        />
      </Box>
    </Box>
  );
};

const MIN_CROP_PCT = 5;
const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
const HANDLE_CURSORS = { nw: 'nw-resize', n: 'n-resize', ne: 'ne-resize', e: 'e-resize', se: 'se-resize', s: 's-resize', sw: 'sw-resize', w: 'w-resize' };
const HANDLE_POS = {
  nw: { top: -5, left: -5 }, n: { top: -5, left: 'calc(50% - 5px)' }, ne: { top: -5, right: -5 },
  e: { top: 'calc(50% - 5px)', right: -5 }, se: { bottom: -5, right: -5 }, s: { bottom: -5, left: 'calc(50% - 5px)' },
  sw: { bottom: -5, left: -5 }, w: { top: 'calc(50% - 5px)', left: -5 },
};

const CropOverlay = ({ cropRect, onChange, lockAspect }) => {
  const dragRef = useRef(null);
  const containerRef = useRef(null);
  // Latest values in ref to avoid listener flicker on deps change
  const stateRef = useRef({ lockAspect, onChange, cropRect });
  stateRef.current = { lockAspect, onChange, cropRect };

  const getClientPos = (e) => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0 };
    const b = el.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0, Math.min(100, ((cx - b.left) / b.width) * 100)),
      y: Math.max(0, Math.min(100, ((cy - b.top) / b.height) * 100)),
    };
  };

  const startDrag = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current = { type, startPos: getClientPos(e), startRect: { ...stateRef.current.cropRect } };
  };

  const startNewCrop = (e) => {
    if (e.target !== containerRef.current && e.target !== e.currentTarget) return;
    e.preventDefault();
    const pos = getClientPos(e);
    const newRect = { x: pos.x, y: pos.y, w: MIN_CROP_PCT, h: MIN_CROP_PCT };
    stateRef.current.onChange(newRect);
    dragRef.current = { type: 'se', startPos: pos, startRect: newRect };
  };

  useEffect(() => {
    const getPos = (e) => {
      const el = containerRef.current;
      if (!el) return { x: 0, y: 0 };
      const b = el.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: Math.max(0, Math.min(100, ((cx - b.left) / b.width) * 100)),
        y: Math.max(0, Math.min(100, ((cy - b.top) / b.height) * 100)),
      };
    };
    const onMove = (e) => {
      if (!dragRef.current) return;
      if (e.cancelable) e.preventDefault();
      const { lockAspect, onChange } = stateRef.current;
      const { type, startPos, startRect } = dragRef.current;
      const pos = getPos(e);
      const dx = pos.x - startPos.x;
      const dy = pos.y - startPos.y;
      let { x, y, w, h } = startRect;
      const aspect = startRect.w / startRect.h;

      if (type === 'move') {
        x = Math.max(0, Math.min(100 - w, x + dx));
        y = Math.max(0, Math.min(100 - h, y + dy));
      } else {
        if (type.includes('e')) w = Math.max(MIN_CROP_PCT, Math.min(100 - x, startRect.w + dx));
        if (type.includes('w')) {
          const nx = Math.max(0, Math.min(startRect.x + startRect.w - MIN_CROP_PCT, startRect.x + dx));
          w = startRect.x + startRect.w - nx; x = nx;
        }
        if (type.includes('s')) h = Math.max(MIN_CROP_PCT, Math.min(100 - y, startRect.h + dy));
        if (type.includes('n')) {
          const ny = Math.max(0, Math.min(startRect.y + startRect.h - MIN_CROP_PCT, startRect.y + dy));
          h = startRect.y + startRect.h - ny; y = ny;
        }
        if (lockAspect) {
          if (type.includes('e') || type.includes('w')) {
            const newH = w / aspect;
            if (type.includes('n')) y = startRect.y + startRect.h - newH;
            h = newH;
          } else {
            const newW = h * aspect;
            if (type.includes('w')) x = startRect.x + startRect.w - newW;
            w = newW;
          }
          w = Math.max(MIN_CROP_PCT, Math.min(100 - x, w));
          h = Math.max(MIN_CROP_PCT, Math.min(100 - y, h));
        }
        x = Math.max(0, Math.min(100 - w, x));
        y = Math.max(0, Math.min(100 - h, y));
        w = Math.min(100 - x, w);
        h = Math.min(100 - y, h);
      }
      onChange({ x, y, w, h });
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps: register once; read latest from stateRef at runtime

  const { x, y, w, h } = cropRect;
  return (
    <Box
      ref={containerRef}
      onMouseDown={startNewCrop}
      onTouchStart={startNewCrop}
      sx={{ position: 'absolute', inset: 0, cursor: 'crosshair' }}
    >
      {/* Dark overlay (SVG clip) */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <mask id="crop-hole">
            <rect x="0" y="0" width="100" height="100" fill="white" />
            <rect x={x} y={y} width={w} height={h} fill="black" />
          </mask>
        </defs>
        <rect x="0" y="0" width="100" height="100" fill="rgba(0,0,0,0.5)" mask="url(#crop-hole)" />
      </svg>
      {/* Crop box */}
      <Box
        onMouseDown={(e) => startDrag(e, 'move')}
        onTouchStart={(e) => startDrag(e, 'move')}
        sx={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, border: '2px solid rgba(255,255,255,0.95)', boxSizing: 'border-box', cursor: 'move' }}
      >
        {/* Rule-of-thirds guides */}
        <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: 'linear-gradient(rgba(255,255,255,0.25) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.25) 1px,transparent 1px)', backgroundSize: '33.33% 33.33%' }} />
        {/* 8 resize handles */}
        {HANDLES.map(type => (
          <Box
            key={type}
            onMouseDown={(e) => startDrag(e, type)}
            onTouchStart={(e) => startDrag(e, type)}
            sx={{ position: 'absolute', width: 10, height: 10, bgcolor: 'white', border: '1.5px solid rgba(0,0,0,0.35)', borderRadius: '2px', cursor: HANDLE_CURSORS[type], ...HANDLE_POS[type] }}
          />
        ))}
      </Box>
    </Box>
  );
};

const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return '--';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / (1024 ** index)).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
};


const ImageCompressor = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [originalFile, setOriginalFile] = useState(null);
  const [quality, setQuality] = useState(80);
  const [cropRect, setCropRect] = useState({ x: 0, y: 0, w: 100, h: 100 });
  const [lockAspect, setLockAspect] = useState(false);
  const [status, setStatus] = useState('');
  const [originalInfo, setOriginalInfo] = useState(null);
  const [compressedInfo, setCompressedInfo] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareScale, setCompareScale] = useState(1);

  const originalUrlRef = useRef('');
  const compressedUrlRef = useRef('');

  const cleanupUrl = (urlRef) => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = '';
    }
  };

  useEffect(() => () => {
    cleanupUrl(originalUrlRef);
    cleanupUrl(compressedUrlRef);
  }, []);

  const compressCurrentImage = async (file) => {
    if (!file) {
      setCompressedInfo(null);
      return;
    }

    setStatus(t('imageCompressor.processing'));
    try {
      const sourceUrl = URL.createObjectURL(file);
      const image = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('load-failed'));
        img.src = sourceUrl;
      });

      const startX = Math.max(0, Math.round(image.width * (cropRect.x / 100)));
      const startY = Math.max(0, Math.round(image.height * (cropRect.y / 100)));
      const sourceCropWidth = Math.max(1, Math.min(image.width - startX, Math.round(image.width * (cropRect.w / 100))));
      const sourceCropHeight = Math.max(1, Math.min(image.height - startY, Math.round(image.height * (cropRect.h / 100))));

      const targetWidth = sourceCropWidth;
      const targetHeight = sourceCropHeight;

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(sourceUrl);
        throw new Error('canvas-not-supported');
      }
      ctx.drawImage(
        image,
        startX,
        startY,
        sourceCropWidth,
        sourceCropHeight,
        0,
        0,
        targetWidth,
        targetHeight
      );

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error('compress-failed'));
          },
          'image/jpeg',
          quality / 100
        );
      });

      cleanupUrl(compressedUrlRef);
      const compressedUrl = URL.createObjectURL(blob);
      compressedUrlRef.current = compressedUrl;

      setCompressedInfo({
        blob,
        url: compressedUrl,
        width: targetWidth,
        height: targetHeight,
        size: blob.size,
      });
      setStatus('');
      URL.revokeObjectURL(sourceUrl);
    } catch (error) {
      setStatus(t('imageCompressor.compressError'));
      setCompressedInfo(null);
    }
  };

  useEffect(() => {
    compressCurrentImage(originalFile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originalFile, quality, cropRect]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatus(t('imageCompressor.onlyImage'));
      return;
    }

    cleanupUrl(originalUrlRef);
    const fileUrl = URL.createObjectURL(file);
    originalUrlRef.current = fileUrl;

    const imageInfo = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.onerror = () => reject(new Error('load-failed'));
      img.src = fileUrl;
    }).catch(() => null);

    setOriginalFile(file);
    setOriginalInfo({
      url: fileUrl,
      size: file.size,
      name: file.name,
      width: imageInfo?.width || 0,
      height: imageInfo?.height || 0,
    });
    setCropRect({ x: 0, y: 0, w: 100, h: 100 });
    setLockAspect(false);
    setStatus('');
  };

  const reduction = useMemo(() => {
    if (!originalInfo || !compressedInfo || !originalInfo.size) return 0;
    return Math.max(0, ((originalInfo.size - compressedInfo.size) / originalInfo.size) * 100);
  }, [originalInfo, compressedInfo]);

  const handleDownload = () => {
    if (!compressedInfo) return;
    const link = document.createElement('a');
    link.href = compressedInfo.url;
    const baseName = originalInfo?.name?.replace(/\.[^/.]+$/, '') || 'image';
    link.download = `${baseName}-compressed.jpg`;
    link.click();
  };

  const previewImageSx = {
    width: '100%',
    height: isMobile ? 180 : 220,
    objectFit: 'contain',
    borderRadius: 1,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.default,
    cursor: 'zoom-in',
    display: 'block',
  };

  const handleCropRectChange = (newRect) => {
    setCropRect(newRect);
  };

  const handleAspectToggle = (event) => {
    setLockAspect(event.target.checked);
  };

  const handleResetCrop = () => {
    setCropRect({ x: 0, y: 0, w: 100, h: 100 });
  };

  // Pixel width input
  const handlePixelWidthInput = (e) => {
    const raw = e.target.value;
    if (raw === '') return;
    const px = parseInt(raw, 10);
    if (!px || !originalInfo?.width) return;
    const newW = Math.max(MIN_CROP_PCT, Math.min(100 - cropRect.x, (px / originalInfo.width) * 100));
    if (lockAspect) {
      const aspect = cropRect.w / cropRect.h;
      const newH = newW / aspect;
      setCropRect(r => ({ ...r, w: newW, h: Math.max(MIN_CROP_PCT, Math.min(100 - r.y, newH)) }));
    } else {
      setCropRect(r => ({ ...r, w: newW }));
    }
  };

  // Pixel height input
  const handlePixelHeightInput = (e) => {
    const raw = e.target.value;
    if (raw === '') return;
    const px = parseInt(raw, 10);
    if (!px || !originalInfo?.height) return;
    const newH = Math.max(MIN_CROP_PCT, Math.min(100 - cropRect.y, (px / originalInfo.height) * 100));
    if (lockAspect) {
      const aspect = cropRect.w / cropRect.h;
      const newW = newH * aspect;
      setCropRect(r => ({ ...r, h: newH, w: Math.max(MIN_CROP_PCT, Math.min(100 - r.x, newW)) }));
    } else {
      setCropRect(r => ({ ...r, h: newH }));
    }
  };

  return (
    <Container maxWidth={isMobile ? 'xs' : 'lg'} sx={{ mt: isMobile ? 1.5 : 2.5, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 } }}>
      <Paper elevation={3} sx={{ p: isMobile ? 1.5 : 3 }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
            <Button variant="contained" component="label" startIcon={<UploadFileIcon />}>
              {t('imageCompressor.upload')}
              <input hidden accept="image/*" type="file" onChange={handleFileChange} />
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleDownload}
              disabled={!compressedInfo}
            >
              {t('imageCompressor.download')}
            </Button>
            <Button
              variant="outlined"
              onClick={() => setCompareOpen(true)}
              disabled={!originalInfo || !compressedInfo}
            >
              {t('imageCompressor.comparePreview')}
            </Button>
            {compressedInfo && (
              <Typography variant="body2" color="primary.main">
                {t('imageCompressor.compressed')} {t('imageCompressor.size')}: {formatBytes(compressedInfo.size)}
              </Typography>
            )}
            {status && (
              <Typography variant="body2" color="text.secondary">
                {status}
              </Typography>
            )}
          </Box>

          <Card variant="outlined">
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>
                    {t('imageCompressor.quality')}: {quality}%
                  </Typography>
                  <Slider
                    value={quality}
                    min={10}
                    max={100}
                    step={1}
                    onChange={(_, value) => setQuality(value)}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {t('imageCompressor.qualityTip')}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography gutterBottom variant="body2">
                    {t('imageCompressor.cropSize')}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TextField
                      size="small"
                      label={t('imageCompressor.cropWidthPx')}
                      type="number"
                      value={originalInfo ? Math.round(originalInfo.width * cropRect.w / 100) : ''}
                      onChange={handlePixelWidthInput}
                      disabled={!originalInfo}
                      sx={{ width: 110 }}
                      slotProps={{ htmlInput: { min: 1, step: 1 } }}
                    />
                    <TextField
                      size="small"
                      label={t('imageCompressor.cropHeightPx')}
                      type="number"
                      value={originalInfo ? Math.round(originalInfo.height * cropRect.h / 100) : ''}
                      onChange={handlePixelHeightInput}
                      disabled={!originalInfo}
                      sx={{ width: 110 }}
                      slotProps={{ htmlInput: { min: 1, step: 1 } }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                    <FormControlLabel
                      control={<Switch checked={lockAspect} onChange={handleAspectToggle} size="small" />}
                      label={t('imageCompressor.lockAspect')}
                      sx={{ mr: 0 }}
                    />
                    <Button size="small" variant="outlined" onClick={handleResetCrop} disabled={!originalInfo}>
                      {t('imageCompressor.resetCrop')}
                    </Button>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    {originalInfo
                      ? t('imageCompressor.cropInfo', {
                          x: cropRect.x.toFixed(0), y: cropRect.y.toFixed(0),
                          w: cropRect.w.toFixed(0), h: cropRect.h.toFixed(0),
                          pw: Math.round(originalInfo.width * cropRect.w / 100),
                          ph: Math.round(originalInfo.height * cropRect.h / 100),
                        })
                      : t('imageCompressor.cropDragTip')
                    }
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Grid container spacing={2} justifyContent="center">
            <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Card variant="outlined" sx={{ height: '100%', width: '100%', maxWidth: 360 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 1 }}>{t('imageCompressor.original')}</Typography>
                  {originalInfo ? (
                    <>
                      <Box sx={{ position: 'relative', width: '100%', height: isMobile ? 180 : 220, cursor: 'default' }}>
                        <Box
                          component="img"
                          src={originalInfo.url}
                          alt="original-preview"
                          sx={{ ...previewImageSx, cursor: 'default', height: '100%' }}
                        />
                        <CropOverlay
                          cropRect={cropRect}
                          onChange={handleCropRectChange}
                          lockAspect={lockAspect}
                        />
                      </Box>
                      <Typography variant="body2" sx={{ mt: 1 }}>{t('imageCompressor.size')}: {formatBytes(originalInfo.size)}</Typography>
                      <Typography variant="caption" color="text.secondary">{t('imageCompressor.cropDragTip')}</Typography>
                    </>
                  ) : (
                    <Typography variant="body2" color="text.secondary">{t('imageCompressor.emptyTip')}</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Card variant="outlined" sx={{ height: '100%', width: '100%', maxWidth: 360 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 1 }}>{t('imageCompressor.compressed')}</Typography>
                  {compressedInfo ? (
                    <>
                      <Box
                        component="img"
                        src={compressedInfo.url}
                        alt="compressed-preview"
                        sx={previewImageSx}
                        onClick={() => setZoomImage({ src: compressedInfo.url, alt: 'compressed-zoom' })}
                      />
                      <Typography variant="body2" sx={{ mt: 1 }}>{t('imageCompressor.size')}: {formatBytes(compressedInfo.size)}</Typography>
                      <Typography variant="body2">{t('imageCompressor.dimension')}: {compressedInfo.width} x {compressedInfo.height}</Typography>
                      <Typography variant="body2" color="primary.main">{t('imageCompressor.reduction')}: {reduction.toFixed(1)}%</Typography>
                      <Typography variant="caption" color="text.secondary">{t('imageCompressor.clickToZoom')}</Typography>
                    </>
                  ) : (
                    <Typography variant="body2" color="text.secondary">{t('imageCompressor.waiting')}</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Stack>
      </Paper>

      <Dialog
        open={Boolean(zoomImage)}
        onClose={() => setZoomImage(null)}
        fullScreen={isMobile}
        maxWidth={false}
        fullWidth
        PaperProps={{
          sx: {
            m: isMobile ? 0 : 1,
            width: isMobile ? '100vw' : 'calc(100vw - 16px)',
            height: isMobile ? '100vh' : 'calc(100vh - 16px)',
            maxWidth: isMobile ? '100vw' : 'calc(100vw - 16px)',
            maxHeight: isMobile ? '100vh' : 'calc(100vh - 16px)',
            borderRadius: isMobile ? 0 : 1.5,
          },
        }}
      >
        <DialogTitle sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 0.75,
          px: 1.5,
          borderBottom: theme => `1px solid ${theme.palette.divider}`,
        }}>
          <Typography variant="subtitle1">
            {zoomImage?.alt?.includes('original') ? t('imageCompressor.original') : t('imageCompressor.compressed')}
          </Typography>
          <IconButton size="small" onClick={() => setZoomImage(null)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ px: 1.5, pb: 1.5, pt: 1 }}>
          {zoomImage && (
            <Box sx={{ height: isMobile ? 'calc(100vh - 72px)' : 'calc(100vh - 88px)' }}>
              <ZoomableImage src={zoomImage.src} alt={zoomImage.alt} />
            </Box>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        fullScreen={isMobile}
        maxWidth={false}
        fullWidth
        PaperProps={{
          sx: {
            m: isMobile ? 0 : 1,
            width: isMobile ? '100vw' : 'calc(100vw - 16px)',
            height: isMobile ? '100vh' : 'calc(100vh - 16px)',
            maxWidth: isMobile ? '100vw' : 'calc(100vw - 16px)',
            maxHeight: isMobile ? '100vh' : 'calc(100vh - 16px)',
            borderRadius: isMobile ? 0 : 1.5,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            py: 0.75,
            px: 1.5,
            borderBottom: theme => `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography variant="subtitle1" sx={{ mr: 'auto' }}>
            {t('imageCompressor.compareTitle')}
          </Typography>
          {/* Shared zoom toolbar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 0.5, py: 0.25, borderRadius: 1, background: theme.palette.action.hover }}>
            <Typography variant="caption" sx={{ minWidth: 38, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
              {Math.round(compareScale * 100)}%
            </Typography>
            <Tooltip title="缩小">
              <span>
                <IconButton size="small" onClick={() => setCompareScale(s => Math.max(ZOOM_MIN, +(s - ZOOM_STEP).toFixed(2)))} disabled={compareScale <= ZOOM_MIN}>
                  <ZoomOutIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="放大">
              <span>
                <IconButton size="small" onClick={() => setCompareScale(s => Math.min(ZOOM_MAX, +(s + ZOOM_STEP).toFixed(2)))} disabled={compareScale >= ZOOM_MAX}>
                  <ZoomInIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="重置">
              <span>
                <IconButton size="small" onClick={() => setCompareScale(1)} disabled={compareScale === 1}>
                  <ZoomOutMapIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
          <IconButton onClick={() => { setCompareOpen(false); setCompareScale(1); }} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 1, px: 1.5, pb: 1.5 }}>
          <Box sx={{
            display: 'flex',
            flexDirection: 'row',
            gap: 1.5,
            height: isMobile ? 'calc(100vh - 80px)' : 'calc(100vh - 96px)',
          }}>
            {/* Left: original */}
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <Typography variant="subtitle2" sx={{ mb: 0.5, fontWeight: 600, flexShrink: 0 }}>
                {t('imageCompressor.original')}
                {originalInfo && (
                  <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                    {formatBytes(originalInfo.size)}
                  </Typography>
                )}
              </Typography>
              {originalInfo && (
                <Box sx={{ flex: 1, minHeight: 0 }}>
                  <ZoomableImage
                    src={originalInfo.url}
                    alt="original-compare"
                    scale={compareScale}
                    onScaleChange={setCompareScale}
                    showToolbar={false}
                  />
                </Box>
              )}
            </Box>
            {/* Divider */}
            <Box sx={{ width: '1px', bgcolor: 'divider', flexShrink: 0 }} />
            {/* Right: compressed */}
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <Typography variant="subtitle2" sx={{ mb: 0.5, fontWeight: 600, flexShrink: 0 }}>
                {t('imageCompressor.compressed')}
                {compressedInfo && (
                  <Typography component="span" variant="caption" color="primary.main" sx={{ ml: 1 }}>
                    {formatBytes(compressedInfo.size)}
                    {' '}(-{reduction.toFixed(1)}%)
                  </Typography>
                )}
              </Typography>
              {compressedInfo && (
                <Box sx={{ flex: 1, minHeight: 0 }}>
                  <ZoomableImage
                    src={compressedInfo.url}
                    alt="compressed-compare"
                    scale={compareScale}
                    onScaleChange={setCompareScale}
                    showToolbar={false}
                  />
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default ImageCompressor;
