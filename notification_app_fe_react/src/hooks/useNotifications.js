import { useState, useEffect, useCallback } from 'react';

const SEEN_KEY = 'campus_seen_ids';

function getSeenIds() {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); }
  catch { return new Set(); }
}

function persistSeen(set) {
  localStorage.setItem(SEEN_KEY, JSON.stringify([...set]));
}

function normalize(raw, seenIds) {
  return {
    id:        String(raw.id || raw.ID || ''),
    type:      raw.type || raw.Type || 'Event',
    title:     raw.title || raw.Message || raw.message || '',
    body:      raw.body || raw.Body || '',
    timestamp: raw.timestamp || raw.Timestamp || new Date().toISOString(),
    score:     raw.score,
    read:      seenIds.has(String(raw.id || raw.ID || '')),
  };
}

export function useNotifications({ type = '', page = 1, pageSize = 20 } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, pageSize });
      if (type) params.set('type', type);
      const res = await fetch(`/notifications?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raw  = Array.isArray(data) ? data : (data.notifications || []);
      const seen = getSeenIds();
      setNotifications(raw.map(n => normalize(n, seen)));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [type, page, pageSize]);

  useEffect(() => { load(); }, [load]);

  const markOneRead = useCallback((id) => {
    const seen = getSeenIds();
    seen.add(String(id));
    persistSeen(seen);
    setNotifications(prev => prev.map(n => n.id === String(id) ? { ...n, read: true } : n));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => {
      const seen = getSeenIds();
      prev.forEach(n => seen.add(n.id));
      persistSeen(seen);
      return prev.map(n => ({ ...n, read: true }));
    });
  }, []);

  return { notifications, loading, error, refetch: load, markOneRead, markAllRead };
}

export function usePriorityNotifications({ n = 10, type = '' } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ n });
      if (type) params.set('type', type);
      const res = await fetch(`/notifications/priority?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raw  = data.notifications || [];
      const seen = getSeenIds();
      setNotifications(raw.map(item => normalize(item, seen)));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [n, type]);

  useEffect(() => { load(); }, [load]);

  const markOneRead = useCallback((id) => {
    const seen = getSeenIds();
    seen.add(String(id));
    persistSeen(seen);
    setNotifications(prev => prev.map(n => n.id === String(id) ? { ...n, read: true } : n));
  }, []);

  return { notifications, loading, error, refetch: load, markOneRead };
}
