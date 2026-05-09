import React from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import WorkRoundedIcon   from '@mui/icons-material/WorkRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import EventRoundedIcon  from '@mui/icons-material/EventRounded';
import AppsRoundedIcon   from '@mui/icons-material/AppsRounded';

const FILTERS = [
  { value: '',          label: 'All',       icon: AppsRoundedIcon,   color: '#6366f1', bg: '#eef2ff' },
  { value: 'placement', label: 'Placement', icon: WorkRoundedIcon,   color: '#6366f1', bg: '#eef2ff' },
  { value: 'result',    label: 'Result',    icon: SchoolRoundedIcon, color: '#f59e0b', bg: '#fffbeb' },
  { value: 'event',     label: 'Event',     icon: EventRoundedIcon,  color: '#10b981', bg: '#ecfdf5' },
];

export default function TypeFilter({ value, onChange }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 2.5, flexWrap: 'wrap' }}>
      {FILTERS.map(f => {
        const active = value === f.value;
        const Icon   = f.icon;
        return (
          <ButtonBase
            key={f.value}
            onClick={() => onChange(f.value)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 0.6,
              px: 1.5, py: 0.6, borderRadius: 99,
              border: '1.5px solid',
              borderColor: active ? f.color : '#e2e8f0',
              bgcolor: active ? f.bg : '#fff',
              transition: 'all 0.15s',
              '&:hover': { borderColor: f.color, bgcolor: f.bg },
            }}
          >
            <Icon sx={{ fontSize: 14, color: active ? f.color : '#94a3b8' }} />
            <Typography
              variant="caption"
              sx={{ fontWeight: active ? 700 : 500, color: active ? f.color : '#64748b' }}
            >
              {f.label}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
