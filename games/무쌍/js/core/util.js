// 자주 쓰는 셈과 저장
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrap = a => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };
export const angTo = (a, b, m) => { const d = wrap(b - a); return Math.abs(d) <= m ? b : a + Math.sign(d) * m; };
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = t => 1 - (1 - clamp(t)) ** 3;
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const irnd = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// 모든 기기에서 같은 지형이 나오도록 하는 정해진 난수
export function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const store = {
  get(k, d) { try { const v = localStorage.getItem('djmusou.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('djmusou.' + k, JSON.stringify(v)); } catch { } },
};
export const $ = (s, r = document) => r.querySelector(s);
export const el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (parent) parent.append(e); return e; };
export const vibrate = ms => { try { if (vibrate.on) navigator.vibrate?.(ms); } catch { } };
vibrate.on = true;

// 받침이 있으면 a, 없으면 b 를 붙인다: ja('나루', '이', '가') → 나루가
export const ja = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);
