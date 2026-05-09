import React, { useState } from 'react';
import {
  Box, Typography, Button, Skeleton, Alert,
  Pagination, Tooltip, Divider, Badge, Stack
} from '@mui/material';
import RefreshRoundedIcon  from '@mui/icons-material/RefreshRounded';
import DoneAllRoundedIcon  from '@mui/icons-material/DoneAllRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import { useNotifications } from '../hooks/useNotifications';
import NotificationCard from '../components/NotificationCard';
import TypeFilter       from '../components/TypeFilter';
import StatsBar         from '../components/StatsBar';

const PAGE_SIZE = 10;

export default function AllNotifications() {
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);

  const { notifications, loading, error, refetch, markAllRead, markOneRead } =
    useNotifications({ type, page, pageSize: PAGE_SIZE });

  const unread = notifications.filter(n => !n.read).length;

  function handleType(v) { setType(v); setPage(1); }

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      {/* Page header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3, flexWrap: 'wrap' }}>
        <Badge badgeContent={unread} color="error" max={99}>
          <NotificationsRoundedIcon sx={{ fontSize: 26, color: '#6366f1' }} />
        </Badge>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5">All Notifications</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Your complete notification feed
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Mark all as read">
            <span>
              <Button
                size="small"
                variant="outlined"
                startIcon={<DoneAllRoundedIcon />}
                onClick={markAllRead}
                disabled={unread === 0 || loading}
                sx={{ borderColor: '#e2e8f0', color: 'text.secondary' }}
              >
                Mark all read
              </Button>
            </span>
          </Tooltip>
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

      {/* Stats */}
      {!loading && !error && <StatsBar notifications={notifications} />}

      {/* Filters */}
      <TypeFilter value={type} onChange={handleType} />

      <Divider sx={{ mb: 2.5 }} />

      {/* Error */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, borderRadius: 2 }}
          action={<Button size="small" onClick={refetch}>Retry</Button>}
        >
          Failed to load notifications — {error}
        </Alert>
      )}

      {/* Skeletons */}
      {loading && Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={76} sx={{ mb: 1.5, borderRadius: 2 }} />
      ))}

      {/* Empty */}
      {!loading && !error && notifications.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 10, color: '#94a3b8' }}>
          <NotificationsRoundedIcon sx={{ fontSize: 52, mb: 1.5, opacity: 0.25 }} />
          <Typography variant="body2">No notifications found</Typography>
        </Box>
      )}

      {/* List */}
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
            size="small"
          />
        </Box>
      )}
    </Box>
  );
}
