#!/usr/bin/env node
/**
 * Builds the knowledge pack for the "Ask the project" assistant.
 *
 * Sources (all real project documents, read only):
 *   1. src/data/assistant/core-facts.md      current facts, checked by hand (always sent too)
 *   2. public/paper/*.pdf                     the project paper (text via `pdftotext`)
 *   3. the website's own pages                captured from a running dev server (--site)
 *   4. D:\BatteryPM docs                      final RUL reports, Fault-ID v3/v4 criteria,
 *                                             dataset notes, Pi guide (--bpm)
 *   5. public/data/fault-tester/summary.json  Fault-ID v4 result tables
 *   6. docs/appwrite-schema.md                cloud database layout
 *
 * Each source is split into chunks of about 1,200 characters, embedded with Gemini
 * (RETRIEVAL_DOCUMENT) and written to src/data/assistant/kb.json. The key is read from
 * .env.local (GEMINI_API_KEY) and never printed.
 *
 * Usage:
 *   npm run dev            # in another terminal, for the page capture
 *   node scripts/build_assistant_kb.mjs --bpm D:/BatteryPM --site http://localhost:3000
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const BPM = arg("--bpm", "D:/BatteryPM");
const SITE = arg("--site", "http://localhost:3000");
const EDGE = arg("--edge", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe");
const OUT = join(ROOT, "src/data/assistant/kb.json");
const EMBED_MODEL = "gemini-embedding-2";
const DIM = 768;
const CHUNK = 1200;

function readKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const env = readFileSync(join(ROOT, ".env.local"), "utf8");
  const m = env.match(/^GEMINI_API_KEY=(.*)$/m);
  if (!m) throw new Error("GEMINI_API_KEY is missing from .env.local");
  return m[1].trim().replace(/^["']|["']$/g, "");
}

/** Remove things that must never reach the assistant: e-mail addresses, ssh lines, keys. */
function clean(text) {
  return text
    .replace(/\r/g, "")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[e-mail removed]")
    .split("\n")
    .filter((l) => !/\bssh\s+\w+@|AIza[0-9A-Za-z_-]{20,}|\bAQ\.[0-9A-Za-z_-]{20,}/.test(l))
    .join("\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Split text into ~CHUNK-character pieces on paragraph boundaries, keeping the section heading. */
function chunk(text, { src, title, url, date }) {
  const out = [];
  let heading = "";
  let buf = "";
  const flush = () => {
    const body = buf.trim();
    if (body.length > 80) out.push({ src, title, url, date, heading, text: body });
    buf = "";
  };
  for (const para of text.split(/\n\s*\n/)) {
    const p = para.trim();
    if (!p) continue;
    const h = p.match(/^(#{1,4})\s+(.+)$/m);
    const isHeading = (h && p.split("\n").length === 1) || /^[IVX]+\.\s+[A-Z][A-Z ,\-&]+$/.test(p);
    if (isHeading) {
      flush();
      heading = (h ? h[2] : p).slice(0, 120);
      continue;
    }
    if (buf.length + p.length > CHUNK && buf) flush();
    if (p.length > CHUNK * 1.5) {
      // very long paragraph: cut on sentence ends
      for (const s of p.split(/(?<=[.!?])\s+/)) {
        if (buf.length + s.length > CHUNK && buf) flush();
        buf += s + " ";
      }
      buf += "\n\n";
    } else buf += p + "\n\n";
  }
  flush();
  return out;
}

// ---------------------------------------------------------------- sources
const sources = [];
const add = (text, meta) => sources.push(...chunk(clean(text), meta));

// 1. core facts
add(readFileSync(join(ROOT, "src/data/assistant/core-facts.md"), "utf8"), {
  src: "core-facts",
  title: "Current facts about the project (21 Dec 2026)",
  date: "2026-12-21",
});

// 2. the paper
const pdf = readdirSync(join(ROOT, "public/paper")).find((f) => f.endsWith(".pdf"));
let paper = execFileSync("pdftotext", [join(ROOT, "public/paper", pdf), "-"], {
  encoding: "utf8",
  maxBuffer: 64 << 20,
});
paper = paper.split(/\nREFERENCES\n/)[0]; // the reference list adds noise, not facts
paper = paper.replace(/\f/g, "\n").replace(/^ABDEL-HAII et al\.:.*$/gm, "");
add(paper, {
  src: "paper",
  title: "Project paper (Abdel-Haii, Mohamed, Adel, 2026)",
  url: `/paper/${pdf}`,
  date: "2026-12-12",
});

// 3. D:\BatteryPM documents (final versions only; older drafts would contradict them)
const BPM_DOCS = [
  ["docs/rul_final_report.md", "Final RUL system report"],
  ["docs/rul_finalsys_report.md", "Final RUL system (TREND-W) report"],
  ["docs/rul_samsung_report.md", "RUL on Samsung 25R report"],
  ["fault_id/docs/criterion_v3.md", "Fault-ID v3 pre-registered criterion"],
  ["fault_id/docs/criterion_v4_amendment.md", "Fault-ID v4 amendment (Stage-0 rule fixes)"],
  ["docs/PI_USER_GUIDE.md", "Raspberry Pi 5 user guide"],
];
for (const [rel, title] of BPM_DOCS) {
  const p = join(BPM, rel);
  if (!existsSync(p)) throw new Error(`missing ${p}`);
  add(readFileSync(p, "utf8"), { src: `BatteryPM/${rel}`, title });
}
for (const f of readdirSync(join(BPM, "docs/datasets")).filter((f) => f.endsWith(".md"))) {
  add(readFileSync(join(BPM, "docs/datasets", f), "utf8"), {
    src: `BatteryPM/docs/datasets/${f}`,
    title: `Dataset note: ${f.replace(".md", "")}`,
  });
}

// 4. Fault-ID v4 result tables, as readable text
const summary = JSON.parse(
  readFileSync(join(ROOT, "public/data/fault-tester/summary.json"), "utf8"),
);
{
  const pct = (x) => `${(x * 100).toFixed(1)} %`;
  const names = {
    SAM: "Samsung 25R",
    ARTS: "Samsung 30Q (ARTS)",
    CAT: "Panasonic NCR18650B (CAT)",
  };
  const methodNames = {
    S0: "Stage-0 rules only",
    V2RF: "older v2 Random Forest",
    SYS: "Fault-ID v4 system",
    SYS_SIG: "v4 with signature table",
  };
  let t = "# Fault-ID v4 results by method (held-out cells, injected faults)\n\n";
  for (const [type, methods] of Object.entries(summary.methods)) {
    t += `## ${names[type] ?? type}\n\n`;
    for (const [m, r] of Object.entries(methods)) {
      t += `- ${methodNames[m] ?? m}: detection ${pct(r.detection_qual.raw)} of qualifying faults, clean runs with a false alarm ${pct(r.fa_runs.raw)}, isolation balanced accuracy ${pct(r.iso_ba_strict_qual.raw)}, median delay ${Math.round(r.delay_median_s.raw)} s.\n`;
    }
    t += "\n";
  }
  add(t, {
    src: "fault-results",
    title: "Fault-ID v4 result tables (fault_id/results/v4)",
    url: "/fault-diagnosis/tester",
  });
}

// 5. cloud database layout
add(readFileSync(join(ROOT, "docs/appwrite-schema.md"), "utf8"), {
  src: "docs/appwrite-schema.md",
  title: "Cloud database (Appwrite) layout",
});

// 6. the website's own pages, captured from the dev server
const PAGES = [
  ["/", "Overview"],
  ["/calibration", "Calibration Lab"],
  ["/fault-diagnosis", "Fault Diagnosis"],
  ["/fault-diagnosis/tester", "Fault Tester"],
  ["/rul", "RUL Prognostics"],
  ["/models", "Model Benchmarks"],
  ["/datasets", "Datasets & Protocol"],
  ["/business-model", "Industrial Roadmap"],
  ["/bmc", "Business Model Canvas"],
];
const pages = await capturePages(PAGES);
for (const [path, title] of PAGES) {
  add(pages[path], { src: `site${path}`, title: `Website page: ${title}`, url: path });
}

// ---------------------------------------------------------------- embed
const key = readKey();
const vectors = [];
for (let i = 0; i < sources.length; i += 50) {
  const batch = sources.slice(i, i + 50);
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:batchEmbedContents`,
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        requests: batch.map((c) => ({
          model: `models/${EMBED_MODEL}`,
          content: {
            parts: [{ text: `${c.title}${c.heading ? ` > ${c.heading}` : ""}\n${c.text}` }],
          },
          taskType: "RETRIEVAL_DOCUMENT",
          title: c.title,
          outputDimensionality: DIM,
        })),
      }),
    },
  );
  const json = await res.json();
  if (res.status === 429) {
    // free tier: 100 embeddings per minute; wait as long as Google asks, then retry this batch
    const wait = Number(json.error?.message?.match(/retry in ([\d.]+)s/)?.[1] ?? 60);
    process.stdout.write(`\nrate limited, waiting ${Math.ceil(wait)} s\n`);
    await sleep((wait + 2) * 1000);
    i -= 50;
    continue;
  }
  if (!res.ok) throw new Error(`embedding failed: ${res.status} ${json.error?.message ?? ""}`);
  for (const e of json.embeddings) {
    const v = Float32Array.from(e.values);
    const n = Math.hypot(...v);
    vectors.push(v.map((x) => x / n));
  }
  process.stdout.write(`embedded ${Math.min(i + 50, sources.length)}/${sources.length}\r`);
}

const flat = new Float32Array(vectors.length * DIM);
vectors.forEach((v, i) => flat.set(v, i * DIM));
writeFileSync(
  OUT,
  JSON.stringify({
    built: new Date().toISOString(),
    embedModel: EMBED_MODEL,
    dim: DIM,
    coreFacts: clean(readFileSync(join(ROOT, "src/data/assistant/core-facts.md"), "utf8")),
    chunks: sources.map((c, i) => ({ id: i, ...c })),
    vectors: Buffer.from(flat.buffer).toString("base64"),
  }),
);
const bySrc = {};
for (const c of sources) bySrc[c.src] = (bySrc[c.src] ?? 0) + 1;
console.log(`\nwrote ${OUT}: ${sources.length} chunks`);
console.table(bySrc);

// ---------------------------------------------------------------- page capture (headless Edge)
async function capturePages(list) {
  const profile = mkdtempSync(join(tmpdir(), "kb-edge-"));
  const edge = spawn(EDGE, [
    "--headless=new",
    "--remote-debugging-port=9336",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "about:blank",
  ]);
  try {
    await sleep(2500);
    const tgt = await (
      await fetch("http://127.0.0.1:9336/json/new?about:blank", { method: "PUT" })
    ).json();
    const ws = new WebSocket(tgt.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    let id = 0;
    const pend = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pend.has(m.id)) {
        pend.get(m.id)(m);
        pend.delete(m.id);
      }
    };
    const send = (method, params = {}) =>
      new Promise((res) => {
        const i = ++id;
        pend.set(i, res);
        ws.send(JSON.stringify({ id: i, method, params }));
      });
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const out = {};
    for (const [path] of list) {
      await send("Page.navigate", { url: SITE + path });
      await sleep(6000);
      const r = await send("Runtime.evaluate", {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
          for (const b of [...document.querySelectorAll('button')].filter(b=>/^Show\\b/.test(b.textContent.trim()))) { b.click(); await s(150); }
          await s(800);
          const main=document.querySelector('main')||document.body;
          return main.innerText;})()`,
      });
      const text = r.result?.result?.value ?? "";
      if (text.length < 500) throw new Error(`page ${path} captured only ${text.length} chars`);
      out[path] = text;
      console.log(`captured ${path}: ${text.length} chars`);
    }
    ws.close();
    return out;
  } finally {
    edge.kill();
    await sleep(500);
    rmSync(profile, { recursive: true, force: true });
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
