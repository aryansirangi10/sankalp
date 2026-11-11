'use client';

import { useEffect, useState } from 'react';
import { WS_URL } from '../lib/api';
import { LiveSale, LiveSaleSchema } from '../lib/schemas';

export type LiveStatus = 'connecting' | 'live' | 'offline';

const MAX_SALES = 6;
const MAX_BACKOFF_MS = 30000;

/**
 * Subscribes to the backend's LIVE_SALE WebSocket stream.
 * Reconnects with exponential backoff and pauses while the tab is hidden.
 */
export function useLiveSales() {
  const [sales, setSales] = useState<LiveSale[]>([]);
  const [status, setStatus] = useState<LiveStatus>('connecting');

  useEffect(() => {
    let ws: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let disposed = false;

    const connect = () => {
      if (disposed || document.hidden) return;
      setStatus('connecting');
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        attempt = 0;
        setStatus('live');
      };

      ws.onmessage = (event) => {
        let data: unknown;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }
        const parsed = LiveSaleSchema.safeParse(data);
        if (parsed.success) setSales((prev) => [parsed.data, ...prev].slice(0, MAX_SALES));
      };

      ws.onclose = () => {
        ws = null;
        if (disposed) return;
        setStatus('offline');
        if (document.hidden) return; // reconnect happens on visibilitychange
        const delay = Math.min(MAX_BACKOFF_MS, 1000 * 2 ** attempt++);
        retryTimer = setTimeout(connect, delay);
      };
    };

    const onVisibility = () => {
      if (document.hidden) {
        clearTimeout(retryTimer);
        ws?.close();
      } else if (!ws) {
        clearTimeout(retryTimer);
        attempt = 0;
        connect();
      }
    };

    connect();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      ws?.close();
    };
  }, []);

  return { sales, status };
}
