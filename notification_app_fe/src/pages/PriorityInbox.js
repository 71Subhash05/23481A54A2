import React, { useState } from 'react';
import {
  Container, Box, Typography, Button, Skeleton,
  Alert, Select, MenuItem, FormControl, InputLabel,
  Divider, Chip
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import StarIcon from '@mui/icons-material/Star';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { usePriorityNotifications } from '../hooks/useNotifications';
import NotificationCard from '../components/NotificationCard';
import TypeFilter from '../components/TypeFilter';

export default function PriorityInbox() {
  const [topN, setTopN] = useState(10);
  const [type, setType] = useState('');

  const { notifications, loading, error, refetch, markOneRead } =
    usePriorityNotifications({ n: topN, type });

  function handleTypeChange(v) { setType(v); }

  return (
    <Container maxWidth="md" sx={{ pt: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1, flexWrap: 'wrap' }}>
        <EmojiEventsIcon sx={{ fontSize: 28, color: '#f59e0b' }} />
        <Typography variant="h5" sx={{ fontWeight: 700, flex: 1 }}>
          Priority Inbox
        </Typography>
        <Chip
          icon={<StarIcon sx={{ fontSize: '14px !important' }} />}
          label="Ranked by type weight + recency"
          size="small"
          sx={{ bgcolor: '#fef3c7', color: '#d97706', fontWeight: 600 }}
        />
      </Box>

      {/* Controls */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 130 }}>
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
          startIcon={<RefreshIcon />}
          onClick={refetch}
          variant="outlined"
          sx={{ borderRadius: 2 }}
        >
          Refresh
        </Button>
      </Box>

      <TypeFilter value={type} onChange={handleTypeChange} />

      {/* Priority scoring legend */}
      <Box sx={{
        display: 'flex', gap: 1.5, mb: 2, p: 1.5,
        bgcolor: '#fff', borderRadius: 2, flexWrap: 'wrap',
        border: '1px solid #e5e7eb'
      }}>
        <Typography variant="caption" sx={{ color: '#6b7280', fontWeight: 600, alignSelf: 'center' }}>
          Priority:
        </Typography>
        {[
          { label: 'Placement ×3', color: '#4f46e5', bg: '#ede9fe' },
          { label: 'Result ×2',    color: '#d97706', bg: '#fef3c7' },
          { label: 'Event ×1',     color: '#059669', bg: '#d1fae5' },
        ].map(t => (
          <Chip key={t.label} label={t.label} size="small"
            sx={{ bgcolor: t.bg, color: t.color, fontWeight: 700, fontSize: '0.7rem' }} />
        ))}
        <Typography variant="caption" sx={{ color: '#9ca3af', alignSelf: 'center' }}>
          + recency score
        </Typography>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} action={
          <Button size="small" onClick={refetch}>Retry</Button>
        }>
          Failed to load priority notifications: {error}
        </Alert>
      )}

      {/* Loading skeletons */}
      {loading && Array.from({ length: topN > 10 ? 10 : topN }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={72} sx={{ mb: 1.5, borderRadius: 2 }} />
      ))}

      {/* Empty state */}
      {!loading && !error && notifications.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8, color: '#9ca3af' }}>
          <StarIcon sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
          <Typography>No priority notifications found</Typography>
        </Box>
      )}

      {/* Ranked list */}
      {!loading && notifications.map((n, i) => (
        <NotificationCard key={n.id} notification={n} onRead={markOneRead} rank={i + 1} />
      ))}

      {!loading && !error && notifications.length > 0 && (
        <Typography variant="caption" sx={{ color: '#9ca3af', display: 'block', textAlign: 'center', mt: 1 }}>
          Showing top {notifications.length} of all unread notifications
        </Typography>
      )}
    </Container>
  );
}
