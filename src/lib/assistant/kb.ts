import "server-only";
import kbJson from "@/data/assistant/kb.json";

/** One piece of a real project document (see scripts/build_assistant_kb.mjs). */
export interface KbChunk {
  id: number;
  src: string;
  title: string;
  url?: string;
  date?: string;
  heading: string;
  text: string;
}

interface KbFile {
  built: string;
  embedModel: string;
  dim: number;
  coreFacts: string;
  chunks: KbChunk[];
  vectors: string;
}

const kb = kbJson as KbFile;

export const KB_EMBED_MODEL = kb.embedModel;
export const KB_DIM = kb.dim;
export const CORE_FACTS = kb.coreFacts;

// Unit-length document vectors, decoded once per server process.
const buf = Buffer.from(kb.vectors, "base64");
const vectors = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);

const WORD = /[a-z0-9][a-z0-9.\-+]{2,}/g;
const STOP = new Set(
  "the and for with what how does did are was were this that from have has which who why when where you your our its about into than then them they there their can could would should will".split(
    " ",
  ),
);

/**
 * Best chunks for a question: cosine similarity of Gemini embeddings (works across Arabic and
 * English), plus a small bonus for exact English terms such as "INA219" or "TREND-W".
 * Core-fact chunks are skipped because the full facts are always sent anyway.
 */
export function searchKb(query: Float32Array, queryText: string, k = 8): KbChunk[] {
  const n = Math.hypot(...query) || 1;
  const terms = [
    ...new Set((queryText.toLowerCase().match(WORD) ?? []).filter((t) => !STOP.has(t))),
  ];
  const scored: [number, KbChunk][] = [];
  for (const c of kb.chunks) {
    if (c.src === "core-facts") continue;
    let s = 0;
    const off = c.id * kb.dim;
    for (let d = 0; d < kb.dim; d++) s += vectors[off + d] * query[d];
    s /= n;
    if (terms.length) {
      const low = c.text.toLowerCase();
      s += 0.012 * Math.min(4, terms.filter((t) => low.includes(t)).length);
    }
    scored.push([s, c]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  return scored.slice(0, k).map(([, c]) => c);
}
