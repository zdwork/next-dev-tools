'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, IconButton,
  Snackbar, Tooltip, Alert, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function tokenize(cmd) {
  const tokens = [];
  let i = 0;
  while (i < cmd.length) {
    while (i < cmd.length && /\s/.test(cmd[i])) i++;
    if (i >= cmd.length) break;
    if (cmd[i] === '"') {
      i++;
      let s = '';
      while (i < cmd.length && cmd[i] !== '"') {
        if (cmd[i] === '\\') i++;
        s += cmd[i++];
      }
      i++;
      tokens.push(s);
    } else if (cmd[i] === "'") {
      i++;
      let s = '';
      while (i < cmd.length && cmd[i] !== "'") s += cmd[i++];
      i++;
      tokens.push(s);
    } else {
      let s = '';
      while (i < cmd.length && !/\s/.test(cmd[i])) s += cmd[i++];
      tokens.push(s);
    }
  }
  return tokens;
}

function parseDockerRun(input) {
  const trimmed = input.trim().replace(/\\\n/g, ' ');
  const tokens = tokenize(trimmed);

  let idx = 0;
  if (tokens[idx] === 'docker') idx++;
  if (tokens[idx] === 'run') idx++;

  const service = {
    image: '',
    container_name: null,
    ports: [],
    environment: [],
    volumes: [],
    network: null,
    restart: null,
    detach: false,
    stdin_open: false,
    tty: false,
    command: [],
  };

  const consume = () => tokens[idx++];
  const peek = () => tokens[idx];

  while (idx < tokens.length) {
    const tok = consume();

    if (tok === '-d' || tok === '--detach') {
      service.detach = true;
    } else if (tok === '-it' || tok === '-ti') {
      service.stdin_open = true;
      service.tty = true;
    } else if (tok === '-i') {
      service.stdin_open = true;
    } else if (tok === '-t') {
      service.tty = true;
    } else if (tok === '-p' || tok === '--publish') {
      service.ports.push(consume());
    } else if (tok.startsWith('-p')) {
      service.ports.push(tok.slice(2));
    } else if (tok === '-P' || tok === '--publish-all') {
      // ignore
    } else if (tok === '--name') {
      service.container_name = consume();
    } else if (tok.startsWith('--name=')) {
      service.container_name = tok.slice(7);
    } else if (tok === '-e' || tok === '--env') {
      service.environment.push(consume());
    } else if (tok.startsWith('-e')) {
      service.environment.push(tok.slice(2));
    } else if (tok.startsWith('--env=')) {
      service.environment.push(tok.slice(6));
    } else if (tok === '-v' || tok === '--volume') {
      service.volumes.push(consume());
    } else if (tok.startsWith('-v')) {
      service.volumes.push(tok.slice(2));
    } else if (tok.startsWith('--volume=')) {
      service.volumes.push(tok.slice(9));
    } else if (tok === '--network') {
      service.network = consume();
    } else if (tok.startsWith('--network=')) {
      service.network = tok.slice(10);
    } else if (tok === '--restart') {
      service.restart = consume();
    } else if (tok.startsWith('--restart=')) {
      service.restart = tok.slice(10);
    } else if (tok.startsWith('--')) {
      // skip unknown flags with optional value
      if (idx < tokens.length && !tokens[idx].startsWith('-')) idx++;
    } else if (tok.startsWith('-')) {
      // skip single-char flags
    } else {
      // first non-flag token = image
      if (!service.image) {
        service.image = tok;
        // remaining tokens = command
        while (idx < tokens.length) service.command.push(consume());
      }
    }
  }

  return service;
}

function toYaml(service) {
  if (!service.image) throw new Error('No image found in docker run command');

  const name = service.container_name || (service.image.split('/').pop().split(':')[0]) || 'app';
  const lines = [
    'version: "3.8"',
    'services:',
    `  ${name}:`,
    `    image: ${service.image}`,
  ];

  if (service.container_name) lines.push(`    container_name: ${service.container_name}`);
  if (service.restart) lines.push(`    restart: ${service.restart}`);
  if (service.stdin_open) lines.push(`    stdin_open: true`);
  if (service.tty) lines.push(`    tty: true`);

  if (service.ports.length > 0) {
    lines.push('    ports:');
    service.ports.forEach(p => lines.push(`      - "${p}"`));
  }

  if (service.environment.length > 0) {
    lines.push('    environment:');
    service.environment.forEach(e => {
      if (e.includes('=')) {
        const [k, ...v] = e.split('=');
        lines.push(`      - ${k}=${v.join('=')}`);
      } else {
        lines.push(`      - ${e}`);
      }
    });
  }

  if (service.volumes.length > 0) {
    lines.push('    volumes:');
    service.volumes.forEach(v => lines.push(`      - ${v}`));
  }

  if (service.network) {
    lines.push('    networks:');
    lines.push(`      - ${service.network}`);
    lines.push('');
    lines.push('networks:');
    lines.push(`  ${service.network}:`);
  }

  if (service.command.length > 0) {
    if (service.command.length === 1) {
      lines.push(`    command: ${service.command[0]}`);
    } else {
      lines.push('    command:');
      service.command.forEach(c => lines.push(`      - ${c}`));
    }
  }

  return lines.join('\n');
}

const EXAMPLE = 'docker run -d -p 8080:80 --name myapp -e FOO=bar -e DB_URL=postgres://db/test -v /data:/app/data --restart unless-stopped nginx:latest';

const DockerRunToDockerComposeConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [input, setInput] = useState('');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(() => {
    if (!input.trim()) return { output: '', error: null };
    try {
      const service = parseDockerRun(input);
      const output = toYaml(service);
      return { output, error: null };
    } catch (e) {
      return { output: '', error: e.message };
    }
  }, [input]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '1100px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('dockerRunToDockerComposeConverter.title')}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2 }}>
        {/* Input */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">{t('dockerRunToDockerComposeConverter.input')}</Typography>
            <Typography
              variant="caption"
              sx={{ cursor: 'pointer', color: 'primary.main', textDecoration: 'underline' }}
              onClick={() => setInput(EXAMPLE)}
            >
              {t('dockerRunToDockerComposeConverter.loadExample')}
            </Typography>
          </Box>
          <TextField
            multiline
            minRows={6}
            maxRows={16}
            fullWidth
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="docker run -d -p 8080:80 --name myapp nginx:latest"
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
          />
        </Paper>

        {/* Output */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">docker-compose.yml</Typography>
            <Tooltip title={t('common.copy')}>
              <span>
                <IconButton size="small" onClick={() => handleCopy(result.output)} disabled={!result.output}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
          {result.error && <Alert severity="error" sx={{ mb: 1, fontSize: 12 }}>{result.error}</Alert>}
          <TextField
            multiline
            minRows={16}
            maxRows={30}
            fullWidth
            value={result.output}
            InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
            placeholder={t('dockerRunToDockerComposeConverter.outputPlaceholder')}
          />
        </Paper>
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

export default DockerRunToDockerComposeConverter;
