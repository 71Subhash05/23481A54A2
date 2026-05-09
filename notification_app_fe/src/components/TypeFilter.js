import React from 'react';
import { ToggleButtonGroup, ToggleButton, Box } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import EventIcon from '@mui/icons-material/Event';
import AllInboxIcon from '@mui/icons-material/AllInbox';

const TYPES = [
  { value: '',          label: 'All',       icon: <AllInboxIcon fontSize="small" /> },
  { value: 'Placement', label: 'Placement', icon: <WorkIcon fontSize="small" /> },
  { value: 'Result',    label: 'Result',    icon: <SchoolIcon fontSize="small" /> },
  { value: 'Event',     label: 'Event',     icon: <EventIcon fontSize="small" /> },
];

export default function TypeFilter({ value, onChange }) {
  return (
    <Box sx={{ mb: 2 }}>
      <ToggleButtonGroup
        value={value}
        exclusive
        onChange={(_, v) => v !== null && onChange(v)}
        size="small"
        sx={{ flexWrap: 'wrap', gap: 0.5 }}
      >
        {TYPES.map(t => (
          <ToggleButton
            key={t.value}
            value={t.value}
            sx={{
              gap: 0.5, px: 2, borderRadius: '20px !important',
              border: '1px solid #e5e7eb !important',
              '&.Mui-selected': { bgcolor: '#1a1a2e', color: '#fff', borderColor: '#1a1a2e !important' },
            }}
          >
            {t.icon}{t.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
