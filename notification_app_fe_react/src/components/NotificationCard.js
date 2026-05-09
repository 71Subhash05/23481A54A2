import React from 'react';
import {
  Card, CardActionArea, CardContent, Box, Typography, Chip, Tooltip, IconButton, Avatar
} from '@mui/material';
import WorkRoundedIcon       from '@mui/icons-material/WorkRounded';
import SchoolRoundedIcon     from '@mui/icons-material/SchoolRounded';
import EventRoundedIcon      from '@mui/icons-material/EventRounded';
import DoneRoundedIcon       from '@mui/icons-material/DoneRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';

const TYPE_CONFIG = {
  placement: { label: 'Placement', color: '#6366f1', bg: '#eef2ff', icon: WorkRoundedIcon },
  result:    { label: 'Result',    color: '#f59e0b', bg: '#fffbeb', icon: SchoolRoundedIcon },
  event:     { label: 'Event',     color: '#10b981', bg: '#ecfdf5', icon: EventRoundedIcon },
};

function cfg(type) {
  return TYPE_CONFIG[(type || '').toLowerCase()] || TYPE_CONFIG.event;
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

function RankBadge({ rank }) {
  const gold   = rank === 1;
  const silver = rank === 2;
  const bronze = rank === 3;
  const color  = gold ? '#f59e0b' : silver ? '#94a3b8' : bronze ? '#cd7c3a' : '#cbd5e1';
  const bg     = gold ? '#fffbeb' : silver ? '#f1f5f9' : bronze ? '#fdf4ec' : '#f8fafc';
  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      width: 32, height: 32, borderRadius: '50%',
      bgcolor: bg, border: `2px solid ${color}`, flexShrink: 0,
    }}>
      {rank <= 3
        ? <EmojiEventsRoundedIcon sx={{ fontSize: 16, color }} />
        : <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color }}>{rank}</Typography>
      }
    </Box>
  );
}

export default function NotificationCard({ notification, onRead, rank }) {
  const { id, type, title, body, timestamp, read, score } = notification;
  const c = cfg(type);
  const Icon = c.icon;

  return (
    <Card
      elevation={0}
      sx={{
        mb: 1.5,
        border: '1px solid',
        borderColor: read ? '#e2e8f0' : c.color + '40',
        borderLeft: `4px solid ${read ? '#e2e8f0' : c.color}`,
        bgcolor: read ? '#fafafa' : '#fff',
        transition: 'all 0.18s ease',
        '&:hover': {
          borderColor: c.color + '80',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          transform: 'translateY(-1px)',
        },
      }}
    >
      <CardActionArea
        onClick={() => !read && onRead?.(id)}
        disableRipple={read}
        sx={{ cursor: read ? 'default' : 'pointer' }}
      >
        <CardContent sx={{ py: '14px !important', px: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>

            {/* Rank badge (priority page only) */}
            {rank !== undefined && <RankBadge rank={rank} />}

            {/* Type icon */}
            <Avatar
              sx={{
                width: 38, height: 38, bgcolor: c.bg, color: c.color,
                flexShrink: 0, boxShadow: 'none',
              }}
            >
              <Icon sx={{ fontSize: 18 }} />
            </Avatar>

            {/* Content */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.4, flexWrap: 'wrap' }}>
                <Chip
                  label={c.label}
                  size="small"
                  sx={{
                    bgcolor: c.bg, color: c.color,
                    fontSize: '0.68rem', height: 20, fontWeight: 700,
                  }}
                />
                {!read && (
                  <Box sx={{
                    width: 7, height: 7, borderRadius: '50%',
                    bgcolor: '#6366f1', flexShrink: 0,
                  }} />
                )}
                {score !== undefined && (
                  <Typography variant="caption" sx={{ color: '#94a3b8', ml: 'auto' }}>
                    score {score}
                  </Typography>
                )}
              </Box>

              <Typography
                variant="body2"
                sx={{
                  fontWeight: read ? 400 : 600,
                  color: read ? 'text.secondary' : 'text.primary',
                  lineHeight: 1.45,
                  mb: body ? 0.3 : 0,
                }}
              >
                {title}
              </Typography>

              {body && (
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.4 }}
                >
                  {body}
                </Typography>
              )}

              <Typography variant="caption" sx={{ color: '#94a3b8', mt: 0.5, display: 'block' }}>
                {timeAgo(timestamp)} · {new Date(timestamp).toLocaleString()}
              </Typography>
            </Box>

            {/* Mark read button */}
            {!read && onRead && (
              <Tooltip title="Mark as read" placement="left">
                <IconButton
                  size="small"
                  onClick={e => { e.stopPropagation(); onRead(id); }}
                  sx={{
                    color: '#cbd5e1', flexShrink: 0,
                    '&:hover': { color: '#6366f1', bgcolor: '#eef2ff' },
                  }}
                >
                  <DoneRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
