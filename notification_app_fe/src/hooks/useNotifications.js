import { useState, useEffect, useCallback, useRef } from 'react';

const API = '';
const SEEN_KEY = 'seen_notification_ids';

function getSeenIds() {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); }
  catch { return new Set(); }
}

function markSeen(ids) {
  const existing = getSeenIds();
  ids.forEach(id => existing.add(id));
  localStorage.setItem(SEEN_KEY, JSON.stringify([...existing]));
}

export function useNotifications({ type = '', page = 1, pageSize = 20 } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const seenRef = useRef(getSeenIds());

  const fetch_ = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, pageSize });
      if (type) params.set('type', type);
      const res = await fetch(`${API}/notifications?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raw = data.notifications || [];

      const seen = getSeenIds();
      const enriched = raw.map(n => ({
        id:        n.ID,
        type:      n.Type,
        title:     n.Message,
        timestamp: n.Timestamp,
        read:      seen.has(n.ID),
      }));

      setNotifications(enriched);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [type, page, pageSize]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const markAllRead = useCallback((ids) => {
    markSeen(ids);
    seenRef.current = getSeenIds();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const markOneRead = useCallback((id) => {
    markSeen([id]);
    seenRef.current = getSeenIds();
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  return { notifications, loading, error, refetch: fetch_, markAllRead, markOneRead };
}

export function usePriorityNotifications({ n = 10, type = '' } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch_ = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ n });
      if (type) params.set('type', type);
      const res = await fetch(`${API}/notifications/priority?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const seen = getSeenIds();
      const enriched = (data.notifications || []).map(n => ({
        ...n,
        read: seen.has(n.id),
      }));
      setNotifications(enriched);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [n, type]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const markOneRead = useCallback((id) => {
    markSeen([id]);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  return { notifications, loading, error, refetch: fetch_, markOneRead };
}
