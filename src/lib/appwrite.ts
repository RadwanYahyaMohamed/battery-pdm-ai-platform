import { Account, Channel, Client, Realtime, Storage, TablesDB } from "appwrite";
import { appwriteConfig } from "./config";

/**
 * The ONE Appwrite client for the whole app.
 * Pages and components never import this file; they go through src/lib/services.
 */
export const client = new Client()
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId);

export const account = new Account(client);
/** TablesDB is the current Appwrite database API (tables = collections, rows = documents). */
export const tablesDB = new TablesDB(client);
export const storage = new Storage(client);

let realtimeInstance: Realtime | null = null;

/** Lazily created so no WebSocket is opened during server rendering. */
export function getRealtime(): Realtime {
  realtimeInstance ??= new Realtime(client);
  return realtimeInstance;
}

type ConnectionListener = (open: boolean) => void;
const connectionListeners = new Set<ConnectionListener>();
let connectionOpen = false;
let connectionWired = false;

/**
 * Follows the shared Realtime socket: true when it opens (also after the SDK reconnects by
 * itself), false when it closes or reports an error. Listeners hear changes only.
 */
export function onRealtimeConnection(listener: ConnectionListener): () => void {
  if (!connectionWired) {
    connectionWired = true;
    const rt = getRealtime();
    const set = (open: boolean) => {
      if (open === connectionOpen) return;
      connectionOpen = open;
      connectionListeners.forEach((l) => l(open));
    };
    rt.onOpen(() => set(true));
    rt.onClose(() => set(false));
    rt.onError(() => set(false));
  }
  connectionListeners.add(listener);
  return () => {
    connectionListeners.delete(listener);
  };
}

export const isRealtimeOpen = () => connectionOpen;

/** Realtime channel for every row event in one table. */
export function tableRowsChannel(tableId: string) {
  return Channel.tablesdb(appwriteConfig.databaseId).table(tableId).row();
}

export { appwriteConfig };
