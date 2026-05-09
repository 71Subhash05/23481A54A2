import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import StarIcon from '@mui/icons-material/Star';
import AllNotifications from './pages/AllNotifications';
import PriorityInbox from './pages/PriorityInbox';

const theme = createTheme({
  palette: {
    primary: { main: '#1a1a2e' },
    secondary: { main: '#4f46e5' },
    background: { default: '#f0f2f5' },
  },
  typography: { fontFamily: "'Segoe UI', sans-serif" },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppBar position="sticky" sx={{ bgcolor: '#1a1a2e' }}>
          <Toolbar sx={{ gap: 2 }}>
            <NotificationsIcon />
            <Typography variant="h6" sx={{ fontWeight: 700, flexGrow: 1 }}>
              Campus Notifications
            </Typography>
            <Button
              component={NavLink}
              to="/"
              end
              color="inherit"
              startIcon={<NotificationsIcon />}
              sx={{ '&.active': { bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 1 } }}
            >
              All
            </Button>
            <Button
              component={NavLink}
              to="/priority"
              color="inherit"
              startIcon={<StarIcon />}
              sx={{ '&.active': { bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 1 } }}
            >
              Priority
            </Button>
          </Toolbar>
        </AppBar>
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 4 }}>
          <Routes>
            <Route path="/" element={<AllNotifications />} />
            <Route path="/priority" element={<PriorityInbox />} />
          </Routes>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}
