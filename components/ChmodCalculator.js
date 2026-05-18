'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, FormControlLabel, Checkbox, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const ROWS = [
  { label: 'Owner', key: 'owner' },
  { label: 'Group', key: 'group' },
  { label: 'Others', key: 'others' },
];

const initPerms = () => ({ read: false, write: false, execute: false });

const permsToOctal = (p) => (p.read ? 4 : 0) + (p.write ? 2 : 0) + (p.execute ? 1 : 0);

const permsToSymbol = (p) => `${p.read ? 'r' : '-'}${p.write ? 'w' : '-'}${p.execute ? 'x' : '-'}`;

const octalToPerms = (n) => ({
  read: !!(n & 4),
  write: !!(n & 2),
  execute: !!(n & 1),
});

const ChmodCalculator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [perms, setPerms] = useState({ owner: initPerms(), group: initPerms(), others: initPerms() });
  const [octalInput, setOctalInput] = useState('');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const togglePerm = (row, bit) => {
    setPerms(p => ({
      ...p,
      [row]: { ...p[row], [bit]: !p[row][bit] },
    }));
  };

  const octalValue = `${permsToOctal(perms.owner)}${permsToOctal(perms.group)}${permsToOctal(perms.others)}`;
  const symbolicValue = `${permsToSymbol(perms.owner)}${permsToSymbol(perms.group)}${permsToSymbol(perms.others)}`;
  const chmodCmd = `chmod ${octalValue} filename`;

  const handleOctalInput = (val) => {
    setOctalInput(val);
    if (/^[0-7]{3}$/.test(val)) {
      setPerms({
        owner: octalToPerms(parseInt(val[0])),
        group: octalToPerms(parseInt(val[1])),
        others: octalToPerms(parseInt(val[2])),
      });
    }
  };

  const PRESETS = [
    { label: '755', value: '755', desc: 'rwxr-xr-x (common for dirs/executables)' },
    { label: '644', value: '644', desc: 'rw-r--r-- (common for files)' },
    { label: '600', value: '600', desc: 'rw------- (private files)' },
    { label: '777', value: '777', desc: 'rwxrwxrwx (all permissions)' },
    { label: '700', value: '700', desc: 'rwx------ (private executables)' },
  ];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('chmodCalculator.title')}
      </Typography>

      {/* Presets */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>{t('chmodCalculator.presets')}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {PRESETS.map(p => (
            <Tooltip key={p.value} title={p.desc}>
              <Button size="small" variant="outlined" onClick={() => handleOctalInput(p.value)}>
                {p.label}
              </Button>
            </Tooltip>
          ))}
        </Box>
      </Paper>

      {/* Permission Table */}
      <Paper elevation={2} sx={{ mb: 2, overflow: 'hidden' }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>{t('chmodCalculator.entity')}</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>Read (r)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>Write (w)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>Execute (x)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>{t('chmodCalculator.octal')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ROWS.map(row => (
                <TableRow key={row.key}>
                  <TableCell sx={{ fontWeight: 500 }}>{row.label}</TableCell>
                  {['read', 'write', 'execute'].map(bit => (
                    <TableCell key={bit} align="center">
                      <Checkbox
                        checked={perms[row.key][bit]}
                        onChange={() => togglePerm(row.key, bit)}
                        size="small"
                      />
                    </TableCell>
                  ))}
                  <TableCell align="center">
                    <Typography sx={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 700 }}>
                      {permsToOctal(perms[row.key])}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Result */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 3 }}>
        <Stack spacing={2}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>{t('chmodCalculator.symbolic')}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontFamily: 'monospace', fontSize: 22, fontWeight: 700, flex: 1 }}>{symbolicValue}</Typography>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(symbolicValue)}><ContentCopyIcon fontSize="small" /></IconButton>
              </Tooltip>
            </Box>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>{t('chmodCalculator.octalValue')}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontFamily: 'monospace', fontSize: 28, fontWeight: 700, flex: 1 }}>{octalValue}</Typography>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(octalValue)}><ContentCopyIcon fontSize="small" /></IconButton>
              </Tooltip>
            </Box>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>{t('chmodCalculator.command')}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontFamily: 'monospace', fontSize: 15, flex: 1 }}>{chmodCmd}</Typography>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(chmodCmd)}><ContentCopyIcon fontSize="small" /></IconButton>
              </Tooltip>
            </Box>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>{t('chmodCalculator.fromOctal')}</Typography>
            <TextField
              size="small"
              value={octalInput}
              onChange={e => handleOctalInput(e.target.value)}
              placeholder="755"
              slotProps={{ htmlInput: { maxLength: 3, style: { fontFamily: 'monospace', fontSize: 18 } } }}
              sx={{ width: 100 }}
              helperText={/^[0-7]{3}$/.test(octalInput) ? '' : (octalInput ? t('chmodCalculator.invalidOctal') : '')}
              error={!!octalInput && !/^[0-7]{3}$/.test(octalInput)}
            />
          </Box>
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

export default ChmodCalculator;
