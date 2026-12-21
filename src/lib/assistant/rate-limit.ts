import "server-only";

/**
 * In-memory limits (per server process). They protect the Gemini quota from one visitor
 * and from everyone together. Override with ASSISTANT_* environment variables.
 */
const LIMITS = {
  perIpMinute: Number(process.env.ASSISTANT_PER_IP_PER_MINUTE ?? 6),
  perIpDay: Number(process.env.ASSISTANT_PER_IP_PER_DAY ?? 100),
  allMinute: Number(process.env.ASSISTANT_ALL_PER_MINUTE ?? 12),
  allDay: Number(process.env.ASSISTANT_ALL_PER_DAY ?? 500),
};

const MIN = 60_000;
const DAY = 24 * 60 * MIN;
const hits = new Map<string, number[]>();
let all: number[] = [];

export type LimitResult = { ok: true } | { ok: false; retryAfterS: number; scope: "you" | "all" };

function check(list: number[], now: number, minute: number, day: number) {
  const inMinute = list.filter((t) => now - t < MIN);
  if (inMinute.length >= minute) return Math.ceil((MIN - (now - inMinute[0])) / 1000);
  if (list.length >= day) return Math.ceil((DAY - (now - list[0])) / 1000);
  return 0;
}

export function takeToken(ip: string): LimitResult {
  const now = Date.now();
  const mine = (hits.get(ip) ?? []).filter((t) => now - t < DAY);
  all = all.filter((t) => now - t < DAY);

  const waitAll = check(all, now, LIMITS.allMinute, LIMITS.allDay);
  if (waitAll) return { ok: false, retryAfterS: waitAll, scope: "all" };
  const waitMe = check(mine, now, LIMITS.perIpMinute, LIMITS.perIpDay);
  if (waitMe) return { ok: false, retryAfterS: waitMe, scope: "you" };

  mine.push(now);
  all.push(now);
  hits.set(ip, mine);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > DAY) hits.delete(k);
  }
  return { ok: true };
}
