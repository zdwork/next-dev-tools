'use client';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Container, Box, Typography, Paper, Button, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip
} from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function formatTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = ms % 1000;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

const Chronometer = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  const intervalRef = useRef(null);
  const startRef = useRef(null);
  const baseElapsedRef = useRef(0);

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  const handleStart = useCallback(() => {
    if (running) return;
    startRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(baseElapsedRef.current + (Date.now() - startRef.current));
    }, 10);
    setRunning(true);
  }, [running]);

  const handleStop = useCallback(() => {
    if (!running) return;
    clearInterval(intervalRef.current);
    baseElapsedRef.current += Date.now() - startRef.current;
    setRunning(false);
  }, [running]);

  const handleReset = useCallback(() => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setElapsed(0);
    setLaps([]);
    baseElapsedRef.current = 0;
  }, []);

  const handleLap = useCallback(() => {
    if (!running) return;
    const total = baseElapsedRef.current + (Date.now() - startRef.current);
    setLaps(prev => {
      const prevTotal = prev.length > 0 ? prev[prev.length - 1].total : 0;
      return [...prev, { lap: total - prevTotal, total }];
    });
  }, [running]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('chronometer.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 4, mb: 3, textAlign: 'center' }}>
        <Typography
          sx={{
            fontFamily: 'monospace',
            fontSize: isMobile ? '3rem' : '4.5rem',
            fontWeight: 700,
            letterSpacing: 2,
            color: running ? 'primary.main' : 'text.primary',
            lineHeight: 1.2,
            mb: 3,
          }}
        >
          {formatTime(elapsed)}
        </Typography>

        <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            color={running ? 'warning' : 'success'}
            size="large"
            onClick={running ? handleStop : handleStart}
            sx={{ minWidth: 100 }}
          >
            {running ? t('chronometer.stop') : t('chronometer.start')}
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={handleLap}
            disabled={!running}
            sx={{ minWidth: 100 }}
          >
            {t('chronometer.lap')}
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="large"
            onClick={handleReset}
            disabled={running}
            sx={{ minWidth: 100 }}
          >
            {t('chronometer.reset')}
          </Button>
        </Stack>
      </Paper>

      {laps.length > 0 && (
        <Paper elevation={2}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell align="center">#</TableCell>
                  <TableCell align="center">{t('chronometer.lapTime')}</TableCell>
                  <TableCell align="center">{t('chronometer.totalTime')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {[...laps].reverse().map((lap, i) => {
                  const lapNum = laps.length - i;
                  const isLast = i === 0;
                  return (
                    <TableRow key={lapNum} sx={isLast ? { bgcolor: 'action.hover' } : {}}>
                      <TableCell align="center">
                        <Chip label={`#${lapNum}`} size="small" color={isLast ? 'primary' : 'default'} />
                      </TableCell>
                      <TableCell align="center" sx={{ fontFamily: 'monospace', fontWeight: isLast ? 700 : 400 }}>
                        {formatTime(lap.lap)}
                      </TableCell>
                      <TableCell align="center" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
                        {formatTime(lap.total)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Container>
  );
};

export default Chronometer;
