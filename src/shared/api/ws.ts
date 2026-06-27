// A tiny reconnecting WebSocket manager.
//
// Connections are keyed by URL and shared between subscribers: opening a second
// subscription to the same URL reuses the existing socket instead of opening a
// new one (the backend keeps one server-side subscription per connection). The
// socket reconnects automatically with a fixed 2s backoff on close/error, as
// required by the architecture, and is torn down once the last subscriber
// unsubscribes.

const RECONNECT_BACKOFF_MS = 2000;

export interface WsSubscriber<T = unknown> {
  onMessage: (data: T) => void;
  onError?: (error: Error) => void;
}

interface Connection {
  socket: WebSocket | null;
  subscribers: Set<WsSubscriber>;
  closedByUs: boolean;
  reconnectTimer: ReturnType<typeof setTimeout> | null;
}

const connections = new Map<string, Connection>();

/**
 * Subscribe to a JSON WebSocket stream. Returns an unsubscribe function.
 * Each frame is JSON-parsed; frames shaped like `{ "error": "..." }` are
 * surfaced via onError instead of onMessage.
 */
export function subscribeWs<T = unknown>(url: string, subscriber: WsSubscriber<T>): () => void {
  let connection = connections.get(url);
  if (!connection) {
    connection = { socket: null, subscribers: new Set(), closedByUs: false, reconnectTimer: null };
    connections.set(url, connection);
    connect(url, connection);
  }
  connection.subscribers.add(subscriber as WsSubscriber);

  return () => {
    const conn = connections.get(url);
    if (!conn) return;
    conn.subscribers.delete(subscriber as WsSubscriber);
    if (conn.subscribers.size === 0) {
      conn.closedByUs = true;
      if (conn.reconnectTimer) clearTimeout(conn.reconnectTimer);
      conn.socket?.close();
      connections.delete(url);
    }
  };
}

function connect(url: string, connection: Connection): void {
  const socket = new WebSocket(url);
  connection.socket = socket;

  socket.onmessage = (event) => {
    let data: unknown;
    try {
      data = JSON.parse(event.data as string);
    } catch {
      return;
    }
    if (data && typeof data === 'object' && 'error' in data) {
      const message = String((data as { error: unknown }).error);
      emitError(connection, new Error(message));
      return;
    }
    connection.subscribers.forEach((subscriber) => subscriber.onMessage(data));
  };

  socket.onerror = () => emitError(connection, new Error(`websocket error: ${url}`));

  socket.onclose = () => {
    if (connection.closedByUs) return;
    connection.reconnectTimer = setTimeout(() => connect(url, connection), RECONNECT_BACKOFF_MS);
  };
}

function emitError(connection: Connection, error: Error): void {
  connection.subscribers.forEach((subscriber) => subscriber.onError?.(error));
}
