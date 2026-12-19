import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from './api';

export function useFetch(path, { poll = 0 } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const result = await api(path);
      setData(result);
      setError('');
    } catch (err) {
      setError(err.message || 'error');
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    setLoading(true);
    load();
    if (!poll) return undefined;
    const timer = setInterval(load, poll);
    return () => clearInterval(timer);
  }, [load, poll]);

  return { data, error, loading, reload: load };
}

let socket = null;

export function useOrderFeed(onUpdate) {
  const handler = useRef(onUpdate);
  handler.current = onUpdate;

  useEffect(() => {
    if (!socket) {
      socket = io({ transports: ['websocket', 'polling'] });
    }
    const listener = (order) => handler.current && handler.current(order);
    socket.on('order:update', listener);
    return () => socket.off('order:update', listener);
  }, []);
}
