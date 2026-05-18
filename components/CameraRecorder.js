'use client';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, Button,
  Snackbar, Stack, Alert, IconButton, Tooltip, Chip
} from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import VideocamIcon from '@mui/icons-material/Videocam';
import StopIcon from '@mui/icons-material/Stop';
import FlipCameraIosIcon from '@mui/icons-material/FlipCameraIos';
import DownloadIcon from '@mui/icons-material/Download';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const CameraRecorder = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);

  const [facingMode, setFacingMode] = useState('user');
  const [hasCamera, setHasCamera] = useState(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [videoBlob, setVideoBlob] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const stopCurrentStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async (facing) => {
    stopCurrentStream();
    try {
      const constraints = {
        video: isMobile ? { facingMode: facing } : true,
        audio: true,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasCamera(true);
      setPermissionDenied(false);
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setPermissionDenied(true);
      } else {
        setHasCamera(false);
      }
    }
  }, [isMobile, stopCurrentStream]);

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      stopCurrentStream();
    };
  }, []);

  useEffect(() => {
    let interval;
    if (recording) {
      interval = setInterval(() => setRecordingTime(t => t + 1), 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [recording]);

  const handleFlip = useCallback(async () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    await startCamera(next);
  }, [facingMode, startCamera]);

  const handlePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/png');
    setPhotoDataUrl(dataUrl);
    setVideoBlob(null);
  }, []);

  const handleDownloadPhoto = useCallback(() => {
    if (!photoDataUrl) return;
    const a = document.createElement('a');
    a.href = photoDataUrl;
    a.download = `photo-${Date.now()}.png`;
    a.click();
  }, [photoDataUrl]);

  const handleStartRecord = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;
    chunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const mr = new MediaRecorder(stream, { mimeType });
    mr.ondataavailable = e => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    mr.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setVideoBlob(blob);
      setPhotoDataUrl(null);
    };
    mr.start(100);
    mediaRecorderRef.current = mr;
    setRecording(true);
  }, []);

  const handleStopRecord = useCallback(() => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  }, [recording]);

  const handleDownloadVideo = useCallback(() => {
    if (!videoBlob) return;
    const url = URL.createObjectURL(videoBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recording-${Date.now()}.webm`;
    a.click();
    URL.revokeObjectURL(url);
  }, [videoBlob]);

  const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (permissionDenied) {
    return (
      <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
        <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
          {t('cameraRecorder.title')}
        </Typography>
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t('cameraRecorder.permissionDenied')}
        </Alert>
        <Button variant="contained" onClick={() => startCamera(facingMode)}>
          {t('cameraRecorder.retry')}
        </Button>
      </Container>
    );
  }

  if (hasCamera === false) {
    return (
      <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
        <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
          {t('cameraRecorder.title')}
        </Typography>
        <Alert severity="error">{t('cameraRecorder.noCamera')}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('cameraRecorder.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 3, mb: 3 }}>
        <Box sx={{ position: 'relative', bgcolor: '#000', borderRadius: 1, overflow: 'hidden' }}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ width: '100%', display: 'block', maxHeight: isMobile ? 300 : 450 }}
          />
          {recording && (
            <Box sx={{
              position: 'absolute', top: 8, left: 8,
              bgcolor: 'rgba(220,0,0,0.85)', color: '#fff',
              px: 1, py: 0.25, borderRadius: 1, fontSize: 13, fontFamily: 'monospace',
              display: 'flex', alignItems: 'center', gap: 0.5,
            }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#fff', animation: 'blink 1s step-end infinite', '@keyframes blink': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0 } } }} />
              REC {formatTime(recordingTime)}
            </Box>
          )}
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ mt: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          {isMobile && (
            <Tooltip title={t('cameraRecorder.flipCamera')}>
              <IconButton onClick={handleFlip} color="default">
                <FlipCameraIosIcon />
              </IconButton>
            </Tooltip>
          )}

          <Button
            variant="contained"
            startIcon={<PhotoCameraIcon />}
            onClick={handlePhoto}
            disabled={recording || !hasCamera}
          >
            {t('cameraRecorder.takePhoto')}
          </Button>

          {!recording ? (
            <Button
              variant="contained"
              color="error"
              startIcon={<VideocamIcon />}
              onClick={handleStartRecord}
              disabled={!hasCamera}
            >
              {t('cameraRecorder.startRecord')}
            </Button>
          ) : (
            <Button
              variant="contained"
              color="warning"
              startIcon={<StopIcon />}
              onClick={handleStopRecord}
            >
              {t('cameraRecorder.stopRecord')}
            </Button>
          )}
        </Stack>
      </Paper>

      {photoDataUrl && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="subtitle2">{t('cameraRecorder.photo')}</Typography>
            <Button size="small" startIcon={<DownloadIcon />} onClick={handleDownloadPhoto} variant="outlined">
              {t('cameraRecorder.downloadPhoto')}
            </Button>
          </Box>
          <img src={photoDataUrl} alt="captured" style={{ width: '100%', borderRadius: 4, display: 'block' }} />
        </Paper>
      )}

      {videoBlob && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="subtitle2">{t('cameraRecorder.recording')}</Typography>
            <Button size="small" startIcon={<DownloadIcon />} onClick={handleDownloadVideo} variant="outlined">
              {t('cameraRecorder.downloadVideo')}
            </Button>
          </Box>
          <video
            src={URL.createObjectURL(videoBlob)}
            controls
            style={{ width: '100%', borderRadius: 4, display: 'block' }}
          />
        </Paper>
      )}

      <canvas ref={canvasRef} style={{ display: 'none' }} />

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

export default CameraRecorder;
