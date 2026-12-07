import {
  RECONNECT_BASE_DELAY_MS,
  RECONNECT_MAX_DELAY_MS,
  RECONNECT_OFFLINE_AFTER,
  STREAM_FLUSH_MS,
} from '../../config/constants';
import type { ConnectionStatus, StreamConnection, StreamConnector, Trade } from './types';

type TradeListener = (trade: Trade) => void;

/**
 * Owns the single live connection shared by every symbol in the app.
 *
 * - Ref-counted subscriptions: the socket subscribes to a symbol once, however many listeners.
 * - Buffering: only the latest trade per symbol is kept and flushed every STREAM_FLUSH_MS,
 *   so busy symbols (dozens of trades/sec) don't re-render the UI on every message.
 * - Resilience: reconnects with exponential backoff and resubscribes; reconnects immediately
 *   when the page becomes visible or the network comes back.
 * - Lazy: connects on the first subscriber, disconnects when the last one leaves.
 */
export class PriceStreamManager {
  private readonly connector: StreamConnector;
  private connection: StreamConnection | null = null;
  private readonly listeners = new Map<string, Set<TradeListener>>();
  private readonly buffer = new Map<string, Trade>();
  private readonly statusListeners = new Set<(s: ConnectionStatus) => void>();
  private readonly flushListeners = new Set<(at: number) => void>();
  private status: ConnectionStatus = 'idle';
  private attempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private flushTimer: ReturnType<typeof setInterval> | null = null;

  constructor(connector: StreamConnector) {
    this.connector = connector;
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.reconnectNow);
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    }
  }

  /** Closes the connection and detaches from the page (used when the module is hot-reloaded). */
  dispose() {
    this.listeners.clear();
    this.disconnect();
    window.removeEventListener('online', this.reconnectNow);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }

  /** Listen to live trades for a symbol. Returns an unsubscribe function. */
  subscribe(symbol: string, listener: TradeListener): () => void {
    let set = this.listeners.get(symbol);
    if (!set) {
      set = new Set();
      this.listeners.set(symbol, set);
      if (this.connection) this.connection.subscribe(symbol);
      else this.ensureConnected(); // a new connection subscribes all tracked symbols
    }
    set.add(listener);

    return () => {
      const current = this.listeners.get(symbol);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) {
        this.listeners.delete(symbol);
        this.buffer.delete(symbol);
        this.connection?.unsubscribe(symbol);
        if (this.listeners.size === 0) this.disconnect();
      }
    };
  }

  onStatusChange(listener: (s: ConnectionStatus) => void): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => this.statusListeners.delete(listener);
  }

  /** Fires after each batch of trades is delivered, with the delivery time. */
  onFlush(listener: (at: number) => void): () => void {
    this.flushListeners.add(listener);
    return () => this.flushListeners.delete(listener);
  }

  private setStatus(status: ConnectionStatus) {
    if (status === this.status) return;
    this.status = status;
    this.statusListeners.forEach((l) => l(status));
  }

  private ensureConnected() {
    if (this.connection || this.reconnectTimer) return;
    this.setStatus(this.attempts === 0 ? 'connecting' : this.status);
    this.connection = this.connector({
      onOpen: () => {
        this.attempts = 0;
        this.setStatus('live');
        this.startFlushing();
      },
      onTrades: (trades) => {
        // Keep only the latest trade per symbol until the next flush.
        for (const t of trades) {
          const prev = this.buffer.get(t.symbol);
          if (!prev || t.timestamp >= prev.timestamp) this.buffer.set(t.symbol, t);
        }
      },
      onClose: () => {
        this.connection = null;
        this.stopFlushing();
        this.scheduleReconnect();
      },
    });
    // Subscribe everything currently tracked (no-op on first connect, needed after reconnects).
    this.listeners.forEach((_, symbol) => this.connection?.subscribe(symbol));
  }

  private scheduleReconnect() {
    if (this.listeners.size === 0) return;
    this.attempts += 1;
    this.setStatus(this.attempts >= RECONNECT_OFFLINE_AFTER ? 'offline' : 'reconnecting');
    const delay = Math.min(RECONNECT_BASE_DELAY_MS * 2 ** (this.attempts - 1), RECONNECT_MAX_DELAY_MS);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.ensureConnected();
    }, delay);
  }

  private onVisibilityChange = () => {
    if (!document.hidden) this.reconnectNow();
  };

  /** Skip the backoff wait (page visible again / network back). */
  private reconnectNow = () => {
    if (!this.reconnectTimer) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.ensureConnected();
  };

  private disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.connection?.close();
    this.connection = null;
    this.stopFlushing();
    this.buffer.clear();
    this.attempts = 0;
    this.setStatus('idle');
  }

  private startFlushing() {
    this.stopFlushing();
    this.flushTimer = setInterval(this.flush, STREAM_FLUSH_MS);
  }

  private stopFlushing() {
    if (this.flushTimer) clearInterval(this.flushTimer);
    this.flushTimer = null;
  }

  private flush = () => {
    if (this.buffer.size === 0) return;
    const batch = [...this.buffer.values()];
    this.buffer.clear();
    for (const trade of batch) {
      this.listeners.get(trade.symbol)?.forEach((l) => l(trade));
    }
    const now = Date.now();
    this.flushListeners.forEach((l) => l(now));
  };
}
