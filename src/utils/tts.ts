// src/utils/tts.ts
export type TTSSpeakOptions = {
  lang?: string;          // contoh: "id-ID" atau "en-US"
  rate?: number;          // 0.5 - 2 (default 0.95)
  pitch?: number;         // 0 - 2   (default 1)
  volume?: number;        // 0 - 1   (default 1)
  voiceHint?: string;     // contoh: "Google Bahasa Indonesia", "Microsoft Aria"
  chunkPauseMs?: number;  // jeda antar chunk (default 120ms)
};

let voices: SpeechSynthesisVoice[] = [];
let voicesReady = false;

// ---- Antrian supaya tidak tabrakan saat ada banyak pengumuman ----
type QueueItem = { text: string; opts?: TTSSpeakOptions };
const queue: QueueItem[] = [];
let processing = false;

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function initVoices(): Promise<SpeechSynthesisVoice[]> {
  if (voicesReady) return voices;
  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    const synth = window.speechSynthesis;
    const load = () => {
      const list = synth.getVoices();
      if (list.length > 0) {
        voices = list;
        voicesReady = true;
        resolve(voices);
      } else {
        setTimeout(load, 150);
      }
    };
    load();
  });
}

function chooseVoice(all: SpeechSynthesisVoice[], opts?: TTSSpeakOptions) {
  const hint = (opts?.voiceHint || "").toLowerCase();
  const lang = (opts?.lang || "").toLowerCase();

  // 1) Voice hint eksplisit (nama mengandung string tertentu)
  if (hint) {
    const exact = all.find((v) => v.name.toLowerCase().includes(hint));
    if (exact) return exact;
  }

  // 2) Bahasa (prioritaskan Indonesia bila diminta)
  if (lang) {
    const byLang = all.find((v) => v.lang?.toLowerCase().startsWith(lang));
    if (byLang) return byLang;
  }

  // 3) Coba Indonesian Google/Microsoft jika tersedia
  const idCandidates = [
    /bahasa\s*indonesia/i,
    /id[-_]/i,
  ];
  for (const rx of idCandidates) {
    const m = all.find((v) => rx.test(v.name) || rx.test(v.lang || ""));
    if (m) return m;
  }

  // 4) Coba English natural
  const enCandidates = [
    /microsoft.*aria/i,
    /microsoft.*guy/i,
    /google.*us.*english/i,
    /en[-_]/i,
  ];
  for (const rx of enCandidates) {
    const m = all.find((v) => rx.test(v.name) || rx.test(v.lang || ""));
    if (m) return m;
  }

  // 5) Fallback: voice pertama
  return all[0];
}

// Split teks berdasarkan tanda baca + panjang aman agar tidak patah
function splitIntoChunks(text: string, maxLen = 160) {
  const parts: string[] = [];
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/([.!?、，。；;…])/)
    .reduce<string[]>((acc, cur, idx, arr) => {
      if (/[.!?、，。；;…]/.test(cur) && acc.length) {
        acc[acc.length - 1] += cur; // gabung tanda baca ke kalimat sebelumnya
      } else if (cur.trim()) {
        acc.push(cur.trim());
      }
      return acc;
    }, []);

  let buf = "";
  for (const s of sentences) {
    if ((buf + " " + s).trim().length <= maxLen) {
      buf = (buf + " " + s).trim();
    } else {
      if (buf) parts.push(buf);
      if (s.length <= maxLen) {
        buf = s;
      } else {
        // pecah lagi jika masih terlalu panjang
        for (let i = 0; i < s.length; i += maxLen) {
          parts.push(s.slice(i, i + maxLen));
        }
        buf = "";
      }
    }
  }
  if (buf) parts.push(buf);
  return parts;
}

async function speakChunk(text: string, voice: SpeechSynthesisVoice, opts?: TTSSpeakOptions) {
  return new Promise<void>((resolve, reject) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.rate = opts?.rate ?? 0.95;
    u.pitch = opts?.pitch ?? 1.0;
    u.volume = opts?.volume ?? 1.0;
    u.lang = voice.lang || opts?.lang || "id-ID";
    u.onend = () => resolve();
    u.onerror = (e) => reject(e.error || "TTS error");
    window.speechSynthesis.speak(u);
  });
}

async function speakNow(text: string, opts?: TTSSpeakOptions) {
  if (!("speechSynthesis" in window)) return;
  await initVoices();
  const chosen = chooseVoice(voices, opts);
  const chunks = splitIntoChunks(text);
  for (const c of chunks) {
    await speakChunk(c, chosen, opts);
    await sleep(opts?.chunkPauseMs ?? 120); // jeda kecil agar natural
  }
}

// ---- API publik: antrekan ----
export function ttsEnqueue(text: string, opts?: TTSSpeakOptions) {
  queue.push({ text, opts });
  processQueue().catch(() => {});
}

export function ttsCancelAll() {
  queue.length = 0;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

async function processQueue() {
  if (processing) return;
  processing = true;
  try {
    while (queue.length) {
      const job = queue.shift()!;
      await speakNow(job.text, job.opts);
      await sleep(80);
    }
  } finally {
    processing = false;
  }
}
