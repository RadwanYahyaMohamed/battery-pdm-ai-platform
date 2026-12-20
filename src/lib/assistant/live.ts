import "server-only";
import { Query } from "appwrite";
import { appwriteConfig, tablesDB } from "@/lib/appwrite";
import { fmt, fmtCairoDateTime } from "@/lib/format";
import { STATION_TIMEOUT_MS } from "@/lib/station";

let cache: { at: number; text: string } | null = null;

/**
 * A short, factual note about the station right now, read from Appwrite (the same public
 * tables the dashboard reads). Cached for 10 s so a burst of questions costs one query.
 */
export async function stationSnapshot(): Promise<string> {
  if (cache && Date.now() - cache.at < 10_000) return cache.text;
  const lines: string[] = [`Now (Cairo time): ${fmtCairoDateTime(new Date())}.`];
  try {
    const [readings, rul] = await Promise.all([
      tablesDB.listRows({
        databaseId: appwriteConfig.databaseId,
        tableId: appwriteConfig.tables.sensorReadings,
        queries: [Query.orderDesc("timestamp"), Query.limit(1)],
      }),
      tablesDB.listRows({
        databaseId: appwriteConfig.databaseId,
        tableId: appwriteConfig.tables.edgeRulRecords,
        queries: [Query.orderDesc("timestamp"), Query.orderDesc("discharge_no"), Query.limit(1)],
      }),
    ]);
    const r = readings.rows[0] as Record<string, unknown> | undefined;
    if (r) {
      const ts = String(r.timestamp ?? r.$createdAt);
      const age = Date.now() - new Date(ts).getTime();
      const live = age <= STATION_TIMEOUT_MS;
      lines.push(
        `Station rpi5-rig-01 is ${live ? "LIVE" : "OFFLINE"} (Live means a reading in the last ${STATION_TIMEOUT_MS / 1000} s).`,
        `Newest reading: ${fmtCairoDateTime(ts)} Cairo time: voltage ${fmt(Number(r.voltage_v), 3)} V, current ${fmt(Number(r.current_a), 4)} A, cell temperature ${fmt(Number(r.cell_temp_c), 1)} °C, room temperature ${fmt(Number(r.ambient_temp_c), 1)} °C.`,
        `Readings stored in the cloud so far: ${readings.total.toLocaleString("en-US")}.`,
      );
    } else lines.push("No station readings are stored yet.");
    const e = rul.rows[0] as Record<string, unknown> | undefined;
    if (e) {
      lines.push(
        `Newest life record uploaded by the Pi (table edge_rul_records, ${rul.total} rows): source ${String(e.source_label)}, cell ${String(e.cell_id)}, discharge #${String(e.discharge_no)}, status ${String(e.status)}, RUL ${e.rul_efc === null ? "not given" : `${fmt(Number(e.rul_efc), 1)} EFC`}. These rows are a replay of NASA cell B0005, not the station's own cell.`,
      );
    }
  } catch {
    lines.push("Live station data could not be read right now.");
  }
  cache = { at: Date.now(), text: lines.join("\n") };
  return cache.text;
}
