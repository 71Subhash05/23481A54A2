import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import WorkRoundedIcon   from '@mui/icons-material/WorkRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import EventRoundedIcon  from '@mui/icons-material/EventRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';

const STATS = [
  { key: 'total',     label: 'Total',     icon: NotificationsRoundedIcon, color: '#6366f1', bg: '#eef2ff' },
  { key: 'unread',    label: 'Unread',    icon: NotificationsRoundedIcon, color: '#ef4444', bg: '#fef2f2' },
  { key: 'placement', label: 'Placement', icon: WorkRoundedIcon,          color: '#6366f1', bg: '#eef2ff' },
  { key: 'result',    label: 'Result',    icon: SchoolRoundedIcon,        color: '#f59e0b', bg: '#fffbeb' },
  { key: 'event',     label: 'Event',     icon: EventRoundedIcon,         color: '#10b981', bg: '#ecfdf5' },
];

export default function StatsBar({ notifications }) {
  const counts = {
    total:     notifications.length,
    unread:    notifications.filter(n => !n.read).length,
    placement: notifications.filter(n => (n.type || '').toLowerCase() === 'placement').length,
    result:    notifications.filter(n => (n.type || '').toLowerCase() === 'result').length,
    event:     notifications.filter(n => (n.type || '').toLowerCase() === 'event').length,
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 1.5, mb: 3 }}>
      {STATS.map(s => {
        const Icon = s.icon;
        return (
          <Paper
            key={s.key}
            elevation={0}
            sx={{
              p: 1.5, borderRadius: 3,
              border: '1px solid #e2e8f0',
              display: 'flex', flexDirection: 'column', gap: 0.5,
            }}
          >
            <Box sx={{
              width: 32, height: 32, borderRadius: 2,
              bgcolor: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon sx={{ fontSize: 16, color: s.color }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: '1.25rem' }}>
              {counts[s.key]}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {s.label}
            </Typography>
          </Paper>
        );
      })}
    </Box>
  );
}
