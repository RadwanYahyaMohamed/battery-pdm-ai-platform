"use client";

import { useSyncExternalStore } from "react";
import type { SensorReading } from "@/types";
import {
  getLatestReading,
  isRealtimeOpen,
  onRealtimeConnection,
  subscribeToReadings,
} from "@/lib/services";
import { useNow } from "./use-now";

import { PI_SEND_INTERVAL_S, STATION_TIMEOUT_MS } from "@/lib/station";

export { PI_SEND_INTERVAL_S, STATION_TIMEOUT_MS };

/**
 * Realtime carries every reading. Polling is only a fallback, while the Realtime socket is
 * down, every 30 s, and never while the tab is hidden. Appwrite bills one read per row
 * returned, and each check reads one row.
 */
const POLL_FALLBACK_MS = 30_000;
/** No Realtime reading for this long after a steady stream: check once whether the Pi stopped. */
const SILENCE_CHECK_MS = STATION_TIMEOUT_MS + 2_000;

interface Snapshot {
  latest: SensorReading | null;
  loaded: boolean;
  error: boolean;
  realtimeFailed: boolean;
}

/* One shared store, so the top bar and the dashboard never disagree or open two sockets. */
let snap: Snapshot = { latest: null, loaded: false, error: false, realtimeFailed: false };
const SERVER_SNAP: Snapshot = snap;
const listeners = new Set<() => void>();
let stopFn: (() => void) | null = null;

const ms = (r: SensorReading) => new Date(r.timestamp).getTime();

function set(next: Partial<Snapshot>) {
  snap = { ...snap, ...next };
  listeners.forEach((l) => l());
}

/** Keep the NEWEST reading by the Pi's clock: queued readings uploaded late must not win. */
function offer(r: SensorReading | null) {
  if (!r || !Number.isFinite(ms(r))) return;
  if (!snap.latest || ms(r) > ms(snap.latest)) set({ latest: r });
}

function start() {
  let alive = true;
  let pollTimer: ReturnType<typeof setTimeout> | undefined;
  let silenceTimer: ReturnType<typeof setTimeout> | undefined;
  let realtimeOpen = isRealtimeOpen();
  let wasOpen = realtimeOpen;

  const hidden = () => document.visibilityState === "hidden";

  /** One read: the newest row. Resolves to that row, or null on error / empty table. */
  const fetchLatest = () =>
    getLatestReading()
      .then((res) => {
        if (!alive) return null;
        offer(res.data);
        set({ loaded: true, error: false });
        return res.data;
      })
      .catch(() => {
        if (alive) set({ loaded: true, error: true });
        return null;
      });

  /** Polls only while Realtime is down and the page is visible. */
  const schedule = () => {
    clearTimeout(pollTimer);
    pollTimer = undefined;
    if (!alive || realtimeOpen || hidden()) return;
    pollTimer = setTimeout(() => void fetchLatest().finally(schedule), POLL_FALLBACK_MS);
  };

  const markRealtime = (open: boolean) => {
    realtimeOpen = open;
    set({ realtimeFailed: !open });
    schedule();
  };

  /**
   * The SDK pings the socket but never checks the answer, so a half-dead socket can look open.
   * When readings stop arriving, read once: a newer row in the database means Realtime missed
   * it (fall back to polling); none means the Pi really stopped (stay quiet, no more reads).
   */
  const silenceCheck = () => {
    if (!alive || !realtimeOpen) return;
    if (hidden()) return; // checked again when the tab becomes visible
    const before = snap.latest ? ms(snap.latest) : 0;
    void fetchLatest().then((row) => {
      if (alive && row && ms(row) > before && realtimeOpen) markRealtime(false);
    });
  };

  void fetchLatest(); // one read when the site opens
  schedule();

  const stopConnection = onRealtimeConnection((open) => {
    if (!alive) return;
    markRealtime(open);
    // Back after a drop: read once to catch readings sent while the socket was down.
    if (open && wasOpen) void fetchLatest();
    if (open) wasOpen = true;
  });

  const unsubscribe = subscribeToReadings(
    (r) => {
      if (!alive) return;
      offer(r);
      if (!realtimeOpen) markRealtime(true); // a reading arrived, so the socket works
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(silenceCheck, SILENCE_CHECK_MS);
    },
    () => {
      if (alive) markRealtime(false);
    },
  );

  const onVisibility = () => {
    if (!alive) return;
    if (!hidden()) {
      // Back on the tab: catch up once if Realtime is down or the station looks offline.
      const stale = !snap.latest || Date.now() - ms(snap.latest) > STATION_TIMEOUT_MS;
      if (!realtimeOpen) void fetchLatest();
      else if (stale && snap.loaded) silenceCheck();
    }
    schedule();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    alive = false;
    clearTimeout(pollTimer);
    clearTimeout(silenceTimer);
    document.removeEventListener("visibilitychange", onVisibility);
    stopConnection();
    unsubscribe();
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) stopFn = start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stopFn?.();
      stopFn = null;
    }
  };
}

export type StationState = "loading" | "live" | "offline" | "never";

export interface StationStatus {
  state: StationState;
  latest: SensorReading | null;
  /** Pi timestamp of the newest reading (ISO), or null if the Pi never sent one. */
  lastSeen: string | null;
  /** Age of the newest reading in ms, or null before mount / without readings. */
  ageMs: number | null;
  /** True when Realtime is down and the page checks every 30 s instead (only while visible). */
  polling: boolean;
  error: boolean;
}

/**
 * Live / Offline for the Pi, decided only from the age of its newest real reading.
 * It turns Offline by itself when no reading arrives within STATION_TIMEOUT_MS and
 * returns to Live as soon as a new reading lands, without reloading the page.
 */
export function useStationStatus(): StationStatus {
  const s = useSyncExternalStore(
    subscribe,
    () => snap,
    () => SERVER_SNAP,
  );
  const now = useNow(1000);
  const ageMs = now && s.latest ? now.getTime() - ms(s.latest) : null;

  let state: StationState;
  if (!now || !s.loaded) state = "loading";
  else if (!s.latest) state = "never";
  else state = ageMs !== null && ageMs <= STATION_TIMEOUT_MS ? "live" : "offline";

  return {
    state,
    latest: s.latest,
    lastSeen: s.latest?.timestamp ?? null,
    ageMs,
    polling: s.realtimeFailed,
    error: s.error,
  };
}
