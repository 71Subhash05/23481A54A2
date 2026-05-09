import React, { useState } from 'react';
import {
  Container, Box, Typography, Button, Skeleton,
  Alert, Pagination, Badge, Tooltip, Divider
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useNotifications } from '../hooks/useNotifications';
import NotificationCard from '../components/NotificationCard';
import TypeFilter from '../components/TypeFilter';

const PAGE_SIZE = 20;

export default function AllNotifications() {
  const [type, setType]   = useState('');
  const [page, setPage]   = useState(1);

  const { notifications, loading, error, refetch, markAllRead, markOneRead } =
    useNotifications({ type, page, pageSize: PAGE_SIZE });

  const unreadCount = notifications.filter(n => !n.read).length;

  function handleTypeChange(v) {
    setType(v);
    setPage(1);
  }

  return (
    <Container maxWidth="md" sx={{ pt: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1, flexWrap: 'wrap' }}>
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <NotificationsIcon sx={{ fontSize: 28, color: '#1a1a2e' }} />
        </Badge>
        <Typography variant="h5" sx={{ fontWeight: 700, flex: 1 }}>
          All Notifications
        </Typography>
        <Tooltip title="Mark all as read">
          <span>
            <Button
              size="small"
              startIcon={<DoneAllIcon />}
              onClick={() => markAllRead(notifications.map(n => n.id))}
              disabled={unreadCount === 0}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Mark all read
            </Button>
          </span>
        </Tooltip>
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

      {/* Stats bar */}
      {!loading && !error && (
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <Typography variant="caption" sx={{ color: '#6b7280' }}>
            {notifications.length} notifications
          </Typography>
          {unreadCount > 0 && (
            <Typography variant="caption" sx={{ color: '#4f46e5', fontWeight: 600 }}>
              {unreadCount} unread
            </Typography>
          )}
        </Box>
      )}

      <Divider sx={{ mb: 2 }} />

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} action={
          <Button size="small" onClick={refetch}>Retry</Button>
        }>
          Failed to load notifications: {error}
        </Alert>
      )}

      {/* Loading skeletons */}
      {loading && Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={72} sx={{ mb: 1.5, borderRadius: 2 }} />
      ))}

      {/* Notifications list */}
      {!loading && !error && notifications.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8, color: '#9ca3af' }}>
          <NotificationsIcon sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
          <Typography>No notifications found</Typography>
        </Box>
      )}

      {!loading && notifications.map(n => (
        <NotificationCard key={n.id} notification={n} onRead={markOneRead} />
      ))}

      {/* Pagination */}
      {!loading && !error && notifications.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={page + (notifications.length === PAGE_SIZE ? 1 : 0)}
            page={page}
            onChange={(_, v) => setPage(v)}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
    </Container>
  );
}
