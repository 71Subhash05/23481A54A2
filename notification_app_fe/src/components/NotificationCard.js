import React from 'react';
import {
  Card, CardContent, Box, Typography, Chip, Tooltip, IconButton
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import EventIcon from '@mui/icons-material/Event';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

const TYPE_CONFIG = {
  Placement: { color: '#4f46e5', bg: '#ede9fe', icon: <WorkIcon fontSize="small" /> },
  Result:    { color: '#d97706', bg: '#fef3c7', icon: <SchoolIcon fontSize="small" /> },
  Event:     { color: '#059669', bg: '#d1fae5', icon: <EventIcon fontSize="small" /> },
};

function getConfig(type) {
  return TYPE_CONFIG[type] || TYPE_CONFIG.Event;
}

function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationCard({ notification, onRead, rank }) {
  const { id, type, title, timestamp, read, score } = notification;
  const cfg = getConfig(type);

  return (
    <Card
      elevation={read ? 0 : 2}
      onClick={() => !read && onRead && onRead(id)}
      sx={{
        mb: 1.5,
        borderLeft: `4px solid ${cfg.color}`,
        bgcolor: read ? '#fafafa' : '#fff',
        cursor: read ? 'default' : 'pointer',
        opacity: read ? 0.75 : 1,
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: read ? 1 : 4 },
      }}
    >
      <CardContent sx={{ py: '12px !important', px: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
          {rank && (
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: '1rem',
                color: rank <= 3 ? '#f59e0b' : '#9ca3af',
                minWidth: 28,
                pt: 0.3,
              }}
            >
              #{rank}
            </Typography>
          )}

          <Box
            sx={{
              bgcolor: cfg.bg, color: cfg.color,
              borderRadius: '50%', p: 0.8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {cfg.icon}
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                label={type}
                size="small"
                sx={{ bgcolor: cfg.bg, color: cfg.color, fontWeight: 700, fontSize: '0.7rem', height: 20 }}
              />
              {!read && (
                <FiberManualRecordIcon sx={{ fontSize: 10, color: '#4f46e5' }} />
              )}
              {score !== undefined && (
                <Typography variant="caption" sx={{ color: '#9ca3af' }}>
                  score: {score}
                </Typography>
              )}
            </Box>
            <Typography
              variant="body2"
              sx={{ fontWeight: read ? 400 : 600, mt: 0.4, wordBreak: 'break-word' }}
            >
              {title}
            </Typography>
            <Typography variant="caption" sx={{ color: '#9ca3af' }}>
              {timeAgo(timestamp)} · {new Date(timestamp).toLocaleString()}
            </Typography>
          </Box>

          {!read && onRead && (
            <Tooltip title="Mark as read">
              <IconButton
                size="small"
                onClick={e => { e.stopPropagation(); onRead(id); }}
                sx={{ color: '#9ca3af', '&:hover': { color: '#4f46e5' } }}
              >
                <MarkEmailReadIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
