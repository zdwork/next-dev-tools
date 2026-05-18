'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Snackbar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, IconButton
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const HTTP_STATUS_CODES = [
  { code: 100, name: 'Continue', description: 'The server has received the request headers and the client should proceed to send the request body.' },
  { code: 101, name: 'Switching Protocols', description: 'The requester has asked the server to switch protocols and the server has agreed to do so.' },
  { code: 102, name: 'Processing', description: 'A WebDAV request may contain many sub-requests involving file operations, requiring a long time to complete.' },
  { code: 103, name: 'Early Hints', description: 'Used to return some response headers before final HTTP message.' },
  { code: 200, name: 'OK', description: 'Standard response for successful HTTP requests.' },
  { code: 201, name: 'Created', description: 'The request has been fulfilled and has resulted in one or more new resources being created.' },
  { code: 202, name: 'Accepted', description: 'The request has been accepted for processing, but the processing has not been completed.' },
  { code: 203, name: 'Non-Authoritative Information', description: 'The server is a transforming proxy that received a 200 OK from its origin, but is returning a modified version of the response.' },
  { code: 204, name: 'No Content', description: 'The server successfully processed the request, and is not returning any content.' },
  { code: 205, name: 'Reset Content', description: 'The server successfully processed the request, asks that the requester reset its document view.' },
  { code: 206, name: 'Partial Content', description: 'The server is delivering only part of the resource due to a range header sent by the client.' },
  { code: 207, name: 'Multi-Status', description: 'The message body that follows is by default an XML message and can contain a number of separate response codes.' },
  { code: 208, name: 'Already Reported', description: 'The members of a DAV binding have already been enumerated in a preceding part of the multistatus response.' },
  { code: 226, name: 'IM Used', description: 'The server has fulfilled a request for the resource, and the response is a representation of the result of one or more instance-manipulations.' },
  { code: 300, name: 'Multiple Choices', description: 'Indicates multiple options for the resource from which the client may choose.' },
  { code: 301, name: 'Moved Permanently', description: 'This and all future requests should be directed to the given URI.' },
  { code: 302, name: 'Found', description: 'Tells the client to look at another URL. Historically used for redirect.' },
  { code: 303, name: 'See Other', description: 'The response to the request can be found under another URI using the GET method.' },
  { code: 304, name: 'Not Modified', description: 'Indicates that the resource has not been modified since the version specified by the request headers.' },
  { code: 305, name: 'Use Proxy', description: 'The requested resource is available only through a proxy.' },
  { code: 307, name: 'Temporary Redirect', description: 'In this case, the request should be repeated with another URI; however, future requests should still use the original URI.' },
  { code: 308, name: 'Permanent Redirect', description: 'The request and all future requests should be repeated using another URI.' },
  { code: 400, name: 'Bad Request', description: 'The server cannot or will not process the request due to an apparent client error.' },
  { code: 401, name: 'Unauthorized', description: 'Authentication is required and has failed or has not yet been provided.' },
  { code: 402, name: 'Payment Required', description: 'Reserved for future use. The original intention was for this code to be used for digital payment systems.' },
  { code: 403, name: 'Forbidden', description: 'The request contained valid data and was understood by the server, but the server is refusing action.' },
  { code: 404, name: 'Not Found', description: 'The requested resource could not be found but may be available in the future.' },
  { code: 405, name: 'Method Not Allowed', description: 'A request method is not supported for the requested resource.' },
  { code: 406, name: 'Not Acceptable', description: 'The requested resource is capable of generating only content not acceptable according to the Accept headers sent in the request.' },
  { code: 407, name: 'Proxy Authentication Required', description: 'The client must first authenticate itself with the proxy.' },
  { code: 408, name: 'Request Timeout', description: 'The server timed out waiting for the request.' },
  { code: 409, name: 'Conflict', description: 'Indicates that the request could not be processed because of conflict in the current state of the resource.' },
  { code: 410, name: 'Gone', description: 'Indicates that the resource requested is no longer available and will not be available again.' },
  { code: 411, name: 'Length Required', description: 'The request did not specify the length of its content, which is required by the requested resource.' },
  { code: 412, name: 'Precondition Failed', description: 'The server does not meet one of the preconditions that the requester put on the request header fields.' },
  { code: 413, name: 'Payload Too Large', description: 'The request is larger than the server is willing or able to process.' },
  { code: 414, name: 'URI Too Long', description: 'The URI provided was too long for the server to process.' },
  { code: 415, name: 'Unsupported Media Type', description: 'The request entity has a media type which the server or resource does not support.' },
  { code: 416, name: 'Range Not Satisfiable', description: 'The client has asked for a portion of the file, but the server cannot supply that portion.' },
  { code: 417, name: 'Expectation Failed', description: 'The server cannot meet the requirements of the Expect request-header field.' },
  { code: 418, name: "I'm a Teapot", description: 'This code was defined in 1998 as one of the traditional IETF April Fools jokes.' },
  { code: 421, name: 'Misdirected Request', description: 'The request was directed at a server that is not able to produce a response.' },
  { code: 422, name: 'Unprocessable Entity', description: 'The request was well-formed but was unable to be followed due to semantic errors.' },
  { code: 423, name: 'Locked', description: 'The resource that is being accessed is locked.' },
  { code: 424, name: 'Failed Dependency', description: 'The request failed because it depended on another request and that request failed.' },
  { code: 425, name: 'Too Early', description: 'Indicates that the server is unwilling to risk processing a request that might be replayed.' },
  { code: 426, name: 'Upgrade Required', description: 'The client should switch to a different protocol such as TLS/1.3.' },
  { code: 428, name: 'Precondition Required', description: 'The origin server requires the request to be conditional.' },
  { code: 429, name: 'Too Many Requests', description: 'The user has sent too many requests in a given amount of time.' },
  { code: 431, name: 'Request Header Fields Too Large', description: 'The server is unwilling to process the request because either an individual header field, or all the header fields collectively, are too large.' },
  { code: 451, name: 'Unavailable For Legal Reasons', description: 'A server operator has received a legal demand to deny access to a resource.' },
  { code: 500, name: 'Internal Server Error', description: 'A generic error message, given when an unexpected condition was encountered and no more specific message is suitable.' },
  { code: 501, name: 'Not Implemented', description: 'The server either does not recognize the request method, or it lacks the ability to fulfil the request.' },
  { code: 502, name: 'Bad Gateway', description: 'The server was acting as a gateway or proxy and received an invalid response from the upstream server.' },
  { code: 503, name: 'Service Unavailable', description: 'The server cannot handle the request (because it is overloaded or down for maintenance).' },
  { code: 504, name: 'Gateway Timeout', description: 'The server was acting as a gateway or proxy and did not receive a timely response from the upstream server.' },
  { code: 505, name: 'HTTP Version Not Supported', description: 'The server does not support the HTTP version used in the request.' },
  { code: 506, name: 'Variant Also Negotiates', description: 'Transparent content negotiation for the request results in a circular reference.' },
  { code: 507, name: 'Insufficient Storage', description: 'The server is unable to store the representation needed to complete the request.' },
  { code: 508, name: 'Loop Detected', description: 'The server detected an infinite loop while processing the request.' },
  { code: 510, name: 'Not Extended', description: 'Further extensions to the request are required for the server to fulfil it.' },
  { code: 511, name: 'Network Authentication Required', description: 'The client needs to authenticate to gain network access.' },
];

function getCategoryColor(code) {
  if (code < 200) return 'info';
  if (code < 300) return 'success';
  if (code < 400) return 'warning';
  if (code < 500) return 'error';
  return 'error';
}

function getCategoryLabel(code) {
  if (code < 200) return '1xx';
  if (code < 300) return '2xx';
  if (code < 400) return '3xx';
  if (code < 500) return '4xx';
  return '5xx';
}

const HttpStatusCodes = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [search, setSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return HTTP_STATUS_CODES.filter(({ code, name, description }) =>
      String(code).includes(q) || name.toLowerCase().includes(q) || description.toLowerCase().includes(q)
    );
  }, [search]);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '1000px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('httpStatusCodes.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          fullWidth
          label={t('httpStatusCodes.search')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          size="small"
          InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
          placeholder={t('httpStatusCodes.searchPlaceholder')}
        />
      </Paper>

      <Paper elevation={2}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell width={80}>{t('httpStatusCodes.code')}</TableCell>
                <TableCell width={60}>{t('httpStatusCodes.category')}</TableCell>
                <TableCell>{t('httpStatusCodes.name')}</TableCell>
                {!isMobile && <TableCell>{t('httpStatusCodes.descriptionLabel')}</TableCell>}
                <TableCell width={50}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(({ code, name, description }) => (
                <TableRow key={code} hover>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>{code}</TableCell>
                  <TableCell>
                    <Chip label={getCategoryLabel(code)} color={getCategoryColor(code)} size="small" />
                  </TableCell>
                  <TableCell>{name}</TableCell>
                  {!isMobile && (
                    <TableCell sx={{ fontSize: 12, color: 'text.secondary' }}>{description}</TableCell>
                  )}
                  <TableCell>
                    <IconButton size="small" onClick={() => handleCopy(code)}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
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

export default HttpStatusCodes;
