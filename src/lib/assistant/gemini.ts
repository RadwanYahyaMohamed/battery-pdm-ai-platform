import "server-only";
import { KB_DIM, KB_EMBED_MODEL } from "./kb";

const API = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Main model, then a second one when Google reports the first busy or over quota.
 * Flash-Lite with minimal thinking answers grounded questions in about 2 s; the bigger Flash
 * model was 40-100 s on 21 Dec 2026 because of load on Google's side.
 */
const MODELS = [
  process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
  process.env.GEMINI_FALLBACK_MODEL || "gemini-flash-latest",
];

/** Lite models accept "minimal" thinking; the bigger Flash models accept "low" at least. */
const thinking = (model: string) => ({ thinkingLevel: model.includes("lite") ? "minimal" : "low" });

export class GeminiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function apiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError(500, "GEMINI_API_KEY is not set on the server");
  return key;
}

async function call(url: string, body: unknown, signal?: AbortSignal) {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey() },
    body: JSON.stringify(body),
    signal,
    cache: "no-store",
  });
}

/** Embedding of the visitor's question, for searching the knowledge pack. */
export async function embedQuery(text: string, signal?: AbortSignal): Promise<Float32Array> {
  const res = await call(
    `${API}/${KB_EMBED_MODEL}:embedContent`,
    {
      model: `models/${KB_EMBED_MODEL}`,
      content: { parts: [{ text }] },
      taskType: "RETRIEVAL_QUERY",
      outputDimensionality: KB_DIM,
    },
    signal,
  );
  if (!res.ok) throw new GeminiError(res.status, `embedding failed (${res.status})`);
  const json = (await res.json()) as { embedding: { values: number[] } };
  return Float32Array.from(json.embedding.values);
}

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

/**
 * Streams the answer text. Tries each model in turn until one accepts the request;
 * once text has started flowing there is no switch.
 */
export async function* streamAnswer(
  system: string,
  turns: ChatTurn[],
  signal?: AbortSignal,
  onModel?: (model: string) => void,
): AsyncGenerator<string> {
  const body = (model: string) => ({
    systemInstruction: { parts: [{ text: system }] },
    contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    // thinking tokens count against maxOutputTokens, so leave room for them
    generationConfig: { temperature: 0.2, maxOutputTokens: 2048, thinkingConfig: thinking(model) },
  });
  let res: Response | null = null;
  let last = 0;
  for (const model of MODELS) {
    res = await call(`${API}/${model}:streamGenerateContent?alt=sse`, body(model), signal);
    if (res.ok) {
      onModel?.(model);
      break;
    }
    last = res.status;
    await res.body?.cancel();
    res = null;
    if (![404, 429, 500, 503].includes(last)) break;
  }
  if (!res?.body) throw new GeminiError(last || 502, `Gemini request failed (${last})`);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith("data:")) continue;
      const data = JSON.parse(line.slice(5)) as {
        candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
      };
      for (const p of data.candidates?.[0]?.content?.parts ?? []) {
        if (p.text && !p.thought) yield p.text;
      }
    }
  }
}
