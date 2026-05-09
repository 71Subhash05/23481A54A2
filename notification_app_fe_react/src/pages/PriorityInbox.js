import React, { useState } from 'react';
import {
  Box, Typography, Button, Skeleton, Alert,
  Select, MenuItem, FormControl, InputLabel,
  Divider, Chip, Paper, Stack
} from '@mui/material';
import RefreshRoundedIcon    from '@mui/icons-material/RefreshRounded';
import StarRoundedIcon       from '@mui/icons-material/StarRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import WorkRoundedIcon       from '@mui/icons-material/WorkRounded';
import SchoolRoundedIcon     from '@mui/icons-material/SchoolRounded';
import EventRoundedIcon      from '@mui/icons-material/EventRounded';
import { usePriorityNotifications } from '../hooks/useNotifications';
import NotificationCard from '../components/NotificationCard';
import TypeFilter       from '../components/TypeFilter';

const SCORING_LEGEND = [
  { label: 'Placement', weight: '×3', color: '#6366f1', bg: '#eef2ff', icon: WorkRoundedIcon },
  { label: 'Result',    weight: '×2', color: '#f59e0b', bg: '#fffbeb', icon: SchoolRoundedIcon },
  { label: 'Event',     weight: '×1', color: '#10b981', bg: '#ecfdf5', icon: EventRoundedIcon },
];

export default function PriorityInbox() {
  const [topN, setTopN] = useState(10);
  const [type, setType] = useState('');

  const { notifications, loading, error, refetch, markOneRead } =
    usePriorityNotifications({ n: topN, type });

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      {/* Page header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3, flexWrap: 'wrap' }}>
        <EmojiEventsRoundedIcon sx={{ fontSize: 26, color: '#f59e0b' }} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5">Priority Inbox</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Top notifications ranked by importance and recency
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 110 }}>
            <InputLabel>Show top</InputLabel>
            <Select
              value={topN}
              label="Show top"
              onChange={e => setTopN(e.target.value)}
              sx={{ borderRadius: 2 }}
            >
              {[5, 10, 15, 20].map(v => (
                <MenuItem key={v} value={v}>Top {v}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={refetch}
            disabled={loading}
            sx={{ borderColor: '#e2e8f0', color: 'text.secondary' }}
          >
            Refresh
          </Button>
        </Stack>
      </Box>

      {/* Scoring legend */}
      <Paper
        elevation={0}
        sx={{ p: 2, mb: 2.5, borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#fafafa' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <StarRoundedIcon sx={{ fontSize: 14, color: '#f59e0b' }} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Priority Formula
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          {SCORING_LEGEND.map(s => {
            const Icon = s.icon;
            return (
              <Chip
                key={s.label}
                icon={<Icon sx={{ fontSize: '14px !important', color: `${s.color} !important` }} />}
                label={`${s.label} ${s.weight}`}
                size="small"
                sx={{ bgcolor: s.bg, color: s.color, fontWeight: 700, fontSize: '0.72rem' }}
              />
            );
          })}
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            + recency decay over 24h
          </Typography>
        </Box>
      </Paper>

      {/* Filters */}
      <TypeFilter value={type} onChange={setType} />

      <Divider sx={{ mb: 2.5 }} />

      {/* Error */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, borderRadius: 2 }}
          action={<Button size="small" onClick={refetch}>Retry</Button>}
        >
          Failed to load priority notifications — {error}
        </Alert>
      )}

      {/* Skeletons */}
      {loading && Array.from({ length: Math.min(topN, 8) }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={76} sx={{ mb: 1.5, borderRadius: 2 }} />
      ))}

      {/* Empty */}
      {!loading && !error && notifications.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 10, color: '#94a3b8' }}>
          <StarRoundedIcon sx={{ fontSize: 52, mb: 1.5, opacity: 0.25 }} />
          <Typography variant="body2">No priority notifications found</Typography>
        </Box>
      )}

      {/* Ranked list */}
      {!loading && notifications.map((n, i) => (
        <NotificationCard key={n.id} notification={n} onRead={markOneRead} rank={i + 1} />
      ))}

      {!loading && !error && notifications.length > 0 && (
        <Typography
          variant="caption"
          sx={{ color: '#94a3b8', display: 'block', textAlign: 'center', mt: 2 }}
        >
          Showing top {notifications.length} unread notifications
        </Typography>
      )}
    </Box>
  );
}
