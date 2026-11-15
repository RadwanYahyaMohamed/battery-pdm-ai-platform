"use client";

import { useEffect, useState } from "react";
import type { DataSource, SensorReading } from "@/types";
import { getReadingHistory, subscribeToReadings } from "@/lib/services";

export interface LiveReadings {
  readings: SensorReading[];
  latest: SensorReading | undefined;
  previous: SensorReading | undefined;
  source: DataSource | undefined;
  loading: boolean;
  error: Error | null;
  /** Number of readings received through the live stream in this session. */
  received: number;
}

/** History + live stream, kept as a rolling window of `windowSize` readings. */
export function useLiveReadings(windowSize = 60): LiveReadings {
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [source, setSource] = useState<DataSource>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [received, setReceived] = useState(0);

  useEffect(() => {
    let alive = true;
    let unsubscribe: (() => void) | undefined;

    getReadingHistory(windowSize)
      .then((res) => {
        if (!alive) return;
        setReadings(res.data);
        setSource(res.source);
        setLoading(false);
        unsubscribe = subscribeToReadings((r) => {
          setReadings((prev) => [...prev, r].slice(-windowSize));
          setReceived((n) => n + 1);
        });
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setError(err instanceof Error ? err : new Error(String(err)));
        setLoading(false);
      });

    return () => {
      alive = false;
      unsubscribe?.();
    };
  }, [windowSize]);

  return {
    readings,
    latest: readings.at(-1),
    previous: readings.at(-2),
    source,
    loading,
    error,
    received,
  };
}
