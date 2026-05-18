import React from 'react';
import { Box, Divider } from '@mui/material';

const SideMenuHeader = ({ onHomeClick }) => (
  <>
    <Box sx={{ display: 'flex', alignItems: 'center', px: 2, mb: 2, minWidth: 0 }}>
      <Box
        onClick={onHomeClick}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 80,
          height: 28,
          mr: 1,
          cursor: 'pointer',
          transition: 'all 0.2s',
          '&:hover': { opacity: 0.8 },
        }}
      >
        <img
          src="/assets/images/logo.svg"
          alt="Logo"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
        />
      </Box>
    </Box>
    <Divider />
  </>
);

export default SideMenuHeader; 