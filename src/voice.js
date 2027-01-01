// The guide's recorded voice: Nakul's own, cloned with his permission. Each clip in public/voice is a short piece of
// an answer from hinglish.js, named after its words, so a changed answer never plays an old recording.
export const sentences = (line) => line.split(/(?<=[।.!?]["']?)\s+/).filter(Boolean);
// Short pieces, so a voice that stumbles loses little, and the lips start again in time.
export const pieces = (line) => sentences(line).reduce((a, s) => { if (a.length && a.at(-1).length + s.length < 90) a[a.length - 1] += ` ${s}`; else a.push(s); return a; }, []);
export function clipId(text) { let h = 0x811c9dc5; for (const c of text.normalize('NFC')) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); }
// The clips that say this line, or null when a part of it was never recorded. Answers can be joined, so look for the longest piece first.
export function clipsFor(line, clips) {
  const s = sentences(line), out = [];
  for (let i = 0; i < s.length;) {
    let n = Math.min(s.length - i, 12), text;
    for (; n; n--) { text = s.slice(i, i + n).join(' '); if (clips[clipId(text)]) break; }
    if (!n) return null;
    out.push({ id: clipId(text), text }); i += n;
  }
  return out.length ? out : null;
}
