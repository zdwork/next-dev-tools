import React from 'react';
import { Box, Typography, Link } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';

const Footer = () => {
  const { t } = useTranslation();
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: theme => theme.palette.background.paper,
        borderTop: theme => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Typography variant="body2" color="text.secondary" align="center">
        {'© '}
        {new Date().getFullYear()}
        {' '}
        <Link color="inherit" href="/">
          error.cn
        </Link>
        {t('footer.slogan')}
        {' | '}
        <Link 
          href="https://beian.miit.gov.cn/" 
          target="_blank" 
          rel="noopener noreferrer"
          sx={{ 
            color: 'inherit',
            textDecoration: 'none',
            '&:hover': {
              textDecoration: 'underline'
            }
          }}
        >
          京ICP备17012239号-10
        </Link>
      </Typography>
    </Box>
  );
};

export default Footer; 