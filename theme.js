import { createTheme } from '@mui/material';

// Light theme
export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#ffffff',
      paper: '#ffffff',
    },
    text: {
      primary: '#1f2328',
      secondary: '#666666',
    },
    divider: '#e5e7eb',
    appBar: {
      background: '#f6f8fa',
      border: '#d0d7de',
    },
    card: {
      background: '#ffffff',
      hover: '#f3f4f6',
    },
  },
});

// Dark theme
export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#1c1e21',
      paper: '#1c1e21',
    },
    text: {
      primary: '#ffffff',
      secondary: '#a0a0a0',
    },
    divider: '#2d2d2d',
    appBar: {
      background: '#1c1e21',
      border: '#2d2d2d',
    },
    card: {
      background: '#2d2d2d',
      hover: '#3d3d3d',
    },
  },
});

// Mobile side padding for components
export const MOBILE_SIDE_PADDING = 8; 