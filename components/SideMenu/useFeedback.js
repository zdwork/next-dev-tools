import React, { useState, useRef, useEffect } from 'react';
import { TextField, Button, CircularProgress, Snackbar, Alert, Box, Typography, Drawer } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import SideMenuHeader from './SideMenuHeader';
import { useTheme } from '@mui/material/styles';
import { FEEDBACK_API_HOST } from '../../config';

export const useFeedback = () => {
  const [showFeedback, setShowFeedback] = useState(false);
  return { showFeedback, setShowFeedback };
};

export const FeedbackBox = ({ open, onClose }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => {
        inputRef.current && inputRef.current.focus();
      }, 100);
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!feedbackText.trim()) return;
    setIsSubmitting(true);
    try {
      const response = await fetch(FEEDBACK_API_HOST + '/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: feedbackText }),
      });
      if (response.status === 419) {
        setSnackbar({
          open: true,
          message: t('feedback.rateLimit'),
          severity: 'error'
        });
        setIsSubmitting(false);
        return;
      }
      if (!response.ok) throw new Error('Failed to submit feedback');
      setSnackbar({
        open: true,
        message: t('feedback.success'),
        severity: 'success'
      });
      setFeedbackText('');
      onClose?.();
    } catch (error) {
      setSnackbar({
        open: true,
        message: t('feedback.error'),
        severity: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setFeedbackText('');
    onClose?.();
  };

  const handleDrawerTransitionEnd = () => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={handleCancel}
      PaperProps={{
        sx: {
          width: 260,
          pt: 2,
          minHeight: '100vh',
          background: theme => theme.palette.mode === 'light' ? theme.palette.background.paper : '#1c1e21',
          display: 'flex',
          flexDirection: 'column',
          overflowX: 'hidden',
          boxSizing: 'border-box',
        }
      }}
      ModalProps={{
        onTransitionEnd: handleDrawerTransitionEnd
      }}
    >
      <SideMenuHeader onHomeClick={onClose} />
      <Box sx={{ flex: 1 }} />
      <Box sx={{ p: 2, pb: 3 }}>
        <Typography 
          variant="subtitle2" 
          sx={{ 
            mb: 1,
            color: theme => theme.palette.text.secondary,
            fontWeight: 500,
          }}
        >
          {t('feedback.title')}
        </Typography>
        <TextField
          inputRef={inputRef}
          margin="dense"
          fullWidth
          multiline
          rows={16}
          value={feedbackText}
          onChange={e => setFeedbackText(e.target.value)}
          placeholder={t('feedback.placeholder')}
          disabled={isSubmitting}
          sx={{
            minHeight: 320,
            '& .MuiOutlinedInput-root': {
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.mode === 'dark' ? theme.palette.text.primary : theme.palette.primary.main,
              },
            },
          }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
          <Button onClick={handleCancel} disabled={isSubmitting}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={isSubmitting || !feedbackText.trim()}
            startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
          >
            {isSubmitting ? t('feedback.submitting') : t('feedback.submit')}
          </Button>
        </Box>
      </Box>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Drawer>
  );
}; 