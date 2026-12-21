import { embedQuery, GeminiError, streamAnswer, type ChatTurn } from "@/lib/assistant/gemini";
import { searchKb } from "@/lib/assistant/kb";
import { stationSnapshot } from "@/lib/assistant/live";
import { groundedQuestion, LIVE_TITLE, SYSTEM_PROMPT } from "@/lib/assistant/prompt";
import { takeToken } from "@/lib/assistant/rate-limit";

/**
 * POST /api/assistant  { messages: [{ role: "user" | "assistant", content: string }] }
 *
 * Answers questions about the project from its real documents only. The Gemini key stays on
 * the server (GEMINI_API_KEY). The reply is newline-delimited JSON:
 *   {"t":"sources","sources":[{"n":1,"title":"…","url":"/rul"}]}
 *   {"t":"text","v":"…"}   (many)
 *   {"t":"done"}  or  {"t":"error","message":"…"}
 */

const MAX_QUESTION = 800;
const MAX_TURNS = 8;

interface InMessage {
  role: "user" | "assistant";
  content: string;
}

function bad(status: number, message: string, headers?: HeadersInit) {
  return Response.json({ error: message }, { status, headers });
}

function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

function parse(body: unknown): InMessage[] | null {
  if (!body || typeof body !== "object") return null;
  const list = (body as { messages?: unknown }).messages;
  if (!Array.isArray(list) || list.length === 0 || list.length > 40) return null;
  const out: InMessage[] = [];
  for (const m of list) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    out.push({ role, content: content.slice(0, role === "user" ? MAX_QUESTION : 3000) });
  }
  return out.at(-1)?.role === "user" ? out : null;
}

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > 64_000) {
    return bad(413, "Message too long.");
  }
  let messages: InMessage[] | null;
  try {
    messages = parse(await req.json());
  } catch {
    messages = null;
  }
  if (!messages) return bad(400, "Send { messages: [...] } ending with a user message.");
  const question = messages.at(-1)!.content.trim();
  if (!question) return bad(400, "Empty question.");

  const limit = takeToken(clientIp(req));
  if (!limit.ok) {
    return bad(
      429,
      limit.scope === "you"
        ? "Too many questions in a short time. Please wait a little and ask again."
        : "The assistant is busy right now. Please try again in a minute.",
      { "retry-after": String(limit.retryAfterS) },
    );
  }

  // Short follow-ups ("and the 30Q?") are searched together with the previous question.
  const prevUser = messages
    .slice(0, -1)
    .filter((m) => m.role === "user")
    .at(-1)?.content;
  const searchText = question.length < 60 && prevUser ? `${prevUser}\n${question}` : question;

  let chunks;
  let live: string;
  try {
    const [vec, snap] = await Promise.all([embedQuery(searchText, req.signal), stationSnapshot()]);
    chunks = searchKb(vec, searchText, 8);
    live = snap;
  } catch (e) {
    const status = e instanceof GeminiError && e.status === 429 ? 429 : 502;
    return bad(
      status,
      status === 429
        ? "The assistant is busy right now. Please try again in a minute."
        : "The assistant could not reach its AI service. Please try again.",
    );
  }

  const history: ChatTurn[] = messages
    .slice(0, -1)
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role === "user" ? "user" : "model", text: m.content }));
  const turns: ChatTurn[] = [
    ...history,
    { role: "user", text: groundedQuestion(question, chunks, live) },
  ];

  const enc = new TextEncoder();
  const line = (o: unknown) => enc.encode(`${JSON.stringify(o)}\n`);
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(
        line({
          t: "sources",
          sources: [
            ...chunks.map((c, i) => ({ n: i + 1, title: c.title, heading: c.heading, url: c.url })),
            { n: chunks.length + 1, title: LIVE_TITLE, url: "/dashboard" },
          ],
        }),
      );
      let model = "";
      try {
        for await (const text of streamAnswer(SYSTEM_PROMPT, turns, req.signal, (m) => {
          model = m;
        })) {
          controller.enqueue(line({ t: "text", v: text }));
        }
        controller.enqueue(line({ t: "done", model }));
      } catch (e) {
        const busy = e instanceof GeminiError && e.status === 429;
        controller.enqueue(
          line({
            t: "error",
            message: busy
              ? "The assistant is busy right now. Please try again in a minute."
              : "The answer was cut off. Please try again.",
          }),
        );
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
