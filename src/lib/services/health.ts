import { appwriteConfig, client } from "@/lib/appwrite";

export interface HealthResult {
  ok: boolean;
  latencyMs: number | null;
  message: string;
  checkedAt: string;
}

/** Pings the Appwrite project endpoint. Works regardless of the mock-data flag. */
export async function pingAppwrite(): Promise<HealthResult> {
  const started = performance.now();
  const checkedAt = new Date().toISOString();
  if (!appwriteConfig.endpoint || !appwriteConfig.projectId) {
    return {
      ok: false,
      latencyMs: null,
      message: "Endpoint or project ID missing in .env.local",
      checkedAt,
    };
  }
  try {
    await client.ping();
    return {
      ok: true,
      latencyMs: Math.round(performance.now() - started),
      message: "Reachable",
      checkedAt,
    };
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Unreachable. Add this site as a Web platform in the Appwrite console (CORS).";
    return { ok: false, latencyMs: null, message, checkedAt };
  }
}
