"use client";

import { useSyncExternalStore } from "react";
import type { SensorReading } from "@/types";
import { getLatestReading, subscribeToReadings } from "@/lib/services";
import { useNow } from "./use-now";

/**
 * The Pi sends one reading every 5 s: `--interval 5` in the systemd unit
 * /etc/systemd/system/batterypm-sensors.service on rpi5-rig-01.
 */
export const PI_SEND_INTERVAL_S = 5;
/** The station is "Live" only while its newest reading is younger than 3 send intervals. */
export const STATION_TIMEOUT_MS = 3 * PI_SEND_INTERVAL_S * 1000;

/** Polling cadence: fast when Realtime failed or the station is offline, slow back-up while Live. */
const POLL_FALLBACK_MS = 5_000;
const POLL_BACKUP_MS = 30_000;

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
  let timer: ReturnType<typeof setTimeout> | undefined;

  const poll = () => {
    getLatestReading()
      .then((res) => {
        if (!alive) return;
        offer(res.data);
        set({ loaded: true, error: false });
      })
      .catch(() => {
        if (alive) set({ loaded: true, error: true });
      })
      .finally(() => {
        if (!alive) return;
        // Poll fast when Realtime failed OR the station looks offline, so a silently dropped
        // socket can never delay "back to Live" by more than 5 s. While Live, Realtime carries
        // the updates and a slow back-up check is enough.
        const stale = !snap.latest || Date.now() - ms(snap.latest) > STATION_TIMEOUT_MS;
        timer = setTimeout(poll, snap.realtimeFailed || stale ? POLL_FALLBACK_MS : POLL_BACKUP_MS);
      });
  };

  poll();
  const unsubscribe = subscribeToReadings(
    (r) => {
      if (alive) offer(r);
    },
    () => {
      if (!alive) return;
      set({ realtimeFailed: true });
      clearTimeout(timer);
      timer = setTimeout(poll, POLL_FALLBACK_MS);
    },
  );

  return () => {
    alive = false;
    clearTimeout(timer);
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
  /** True when Realtime failed and the page is polling every 5 s instead. */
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
