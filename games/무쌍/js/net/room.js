// 방: 만들기, 참가, 공개 대기방, 다시 들어오기 (PeerJS 로 기기끼리 직접 연결, 방장 1 + 손님 최대 3)
import { rnd, store } from '../core/util.js';
export const NET = {
  ver: 3, prefix: 'mini-djmusou-v3-', max: 4, slots: 10, // slots: 한꺼번에 보여 줄 수 있는 공개 대기방 수
  options: {}, // 직접 만든 중개 서버나 TURN 을 쓰려면 { host, port, path, secure, config: { iceServers: [...] } }
};
const q = new URLSearchParams(location.search); if (q.get('peer')) { const [h, p] = q.get('peer').split(':'); NET.options = { host: h, port: +p, path: '/', secure: false, config: { iceServers: [] } }; }
const ERR = { 'peer-unavailable': '방을 찾을 수 없어요. 번호를 확인하거나, 방장이 화면을 켜 두었는지 물어봐 주세요.', network: '연결 서버에 닿지 못했어요. 인터넷을 확인해 주세요.', 'server-error': '연결 서버가 응답하지 않아요. 잠시 뒤 다시 해 주세요.', 'socket-error': '연결이 끊겼어요. 인터넷을 확인해 주세요.', 'browser-incompatible': '이 브라우저는 함께하기를 지원하지 않아요. 크롬으로 열어 주세요.' };
const errText = e => ERR[e?.type] || '연결하지 못했어요. (' + (e?.type || e?.message || '알 수 없음') + ')';
export const uid = (() => { let u; try { u = sessionStorage.getItem('djm-uid'); if (!u) { u = 'u' + Math.random().toString(36).slice(2, 9); sessionStorage.setItem('djm-uid', u); } } catch { u = 'u' + Math.random().toString(36).slice(2, 9); } return u; })();
let lib = null; const load = () => lib ||= new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = new URL('../../lib/peerjs.min.js', import.meta.url).href; s.onload = ok; s.onerror = () => { lib = null; no(new Error('함께하기 부품을 불러오지 못했어요.')); }; document.head.append(s); });
const keepAlive = p => p.on('disconnected', () => { setTimeout(() => { try { if (!p.destroyed && p.disconnected) p.reconnect(); } catch { } }, 800); });
export class Room {
  constructor() { this.conns = new Map(); this.h = {}; this.host = false; this.code = ''; this.id = uid; this.busy = false; this.dead = false; }
  on(k, f) { this.h[k] = f; return this; } fire(k, ...a) { if (!this.dead) this.h[k]?.(...a); }
  // ── 방장
  async create(tries = 0) {
    await load(); this.host = true; this.id = 'host'; const code = String(Math.floor(rnd(1000, 9999.99))); return new Promise((ok, no) => {
      const p = this.peer = new window.Peer(NET.prefix + code, NET.options); let open = false; p.on('open', () => { if (open) return; open = true; this.code = code; this.beat(); ok(code); }); p.on('error', e => { if (open) return; if (e.type === 'unavailable-id' && tries < 6) { p.destroy(); this.create(tries + 1).then(ok, no); } else no(new Error(errText(e))); }); keepAlive(p); p.on('connection', c => this.accept(c));
    });
  }
  accept(c) {
    const u = c.metadata?.uid || c.peer; c.on('open', () => {
      const say = x => { try { c.send({ t: 'no', x }); } catch { } setTimeout(() => { try { c.close(); } catch { } }, 600); }; if (c.metadata?.v !== NET.ver) return say('게임 판이 서로 달라요. 두 사람 모두 새로고침해 주세요.'); const old = this.conns.get(u); const why = old ? null : this.h.gate?.(u); if (why) return say(why);
      if (old) try { old.close(); } catch { } c.seen = Date.now(); this.conns.set(u, c); this.fire('join', u);
    }); this.take(c, u);
  }
  take(c, u) { c.on('data', m => { c.seen = Date.now(); if (this.conns.get(u) !== c) { if (m?.t === 'no') this.refused?.(m.x); return; } if (m?.t === 'ping') { try { c.send({ t: 'pong', a: m.a }); } catch { } return; } if (m?.t === 'pong') { c.ms = Math.round(performance.now() - m.a); return; } if (m?.t === 'no') { this.refused?.(m.x); return; } this.fire('msg', u, m); }); const bye = () => { if (this.conns.get(u) === c) { this.conns.delete(u); this.fire('leave', u); } }; c.on('close', bye); c.on('error', bye); }
  // ── 손님
  async join(code, again) {
    await load(); this.host = false; this.code = code; if (this.peer && (this.peer.destroyed || this.peer.disconnected)) { try { this.peer.destroy(); } catch { } this.peer = null; }
    if (!this.peer) { const p = this.peer = new window.Peer(undefined, NET.options); keepAlive(p); await new Promise((ok, no) => { const to = setTimeout(() => no(new Error(ERR.network)), 12000); p.once('open', () => { clearTimeout(to); ok(); }); p.once('error', e => { clearTimeout(to); no(new Error(errText(e))); }); }); }
    return new Promise((ok, no) => {
      const p = this.peer; let done = false; const end = (f, x) => { if (done) return; done = true; clearTimeout(to); p.off('error', er); f(x); }, er = e => { if (e.type === 'peer-unavailable') end(no, new Error(errText(e))); }; p.on('error', er); const to = setTimeout(() => { try { c.close(); } catch { } end(no, new Error('응답이 없어요. 와이파이와 데이터를 바꿔 보거나 잠시 뒤 다시 해 주세요.')); }, again ? 7000 : 15000);
      const c = p.connect(NET.prefix + code, { reliable: true, metadata: { uid, v: NET.ver } }); this.refused = x => { this.no = 1; end(no, new Error(x)); }; c.on('open', () => { c.seen = Date.now(); this.conns.set('host', c); this.beat(); setTimeout(() => end(ok), 250); }); this.take(c, 'host');
    });
  }
  // ── 공개 대기방: 정해진 자리(slot)를 하나 차지해 두고, 목록을 보는 사람에게 방 정보를 알려 준다
  async publish(info) { this.info = info; if (this.pub || this.dead) return; const go = i => { if (i >= NET.slots || !this.info || this.dead) return; const p = this.pub = new window.Peer(NET.prefix + 'open-' + i, NET.options); p.on('open', () => { this.slot = i; }); p.on('error', e => { if (e.type === 'unavailable-id') { p.destroy(); this.pub = null; go(i + 1); } }); keepAlive(p); p.on('connection', c => c.on('open', () => { const d = this.info?.(); try { c.send(d || { t: 'none' }); } catch { } setTimeout(() => { try { c.close(); } catch { } }, 1500); })); }; go(0); }
  unpublish() { this.info = null; try { this.pub?.destroy(); } catch { } this.pub = null; }
  static async list(ms = 3800) { await load(); return new Promise((ok, no) => { const p = new window.Peer(undefined, NET.options), R = new Map(); let n = 0; const end = () => { try { p.destroy(); } catch { } ok([...R.values()]); }; const to = setTimeout(end, ms + 5000); p.on('error', e => { if (e.type === 'peer-unavailable') { if (++n >= NET.slots) { clearTimeout(to); end(); } } else { clearTimeout(to); no(new Error(errText(e))); } }); p.on('open', () => { for (let i = 0; i < NET.slots; i++) { const c = p.connect(NET.prefix + 'open-' + i, { reliable: true }); c?.on('data', d => { if (d?.code && d.v === NET.ver && /^\d{4}$/.test(d.code)) R.set(d.code, d); if (++n >= NET.slots) { clearTimeout(to); end(); } }); } setTimeout(() => { clearTimeout(to); end(); }, ms); }); }); }
  beat() { clearInterval(this.bt); this.bt = setInterval(() => { const lim = this.busy ? 16000 : 60000; for (const [k, c] of this.conns) { try { c.send({ t: 'ping', a: performance.now() }); } catch { } if (Date.now() - c.seen > lim) { this.conns.delete(k); try { c.close(); } catch { } this.fire('leave', k); } } }, 2000); }
  // 카톡에 다녀온 뒤처럼 화면이 다시 켜지면 바로 연결을 살린다
  poke() { const now = Date.now(); for (const c of this.conns.values()) { c.seen = Math.max(c.seen, now - 6000); try { c.send({ t: 'ping', a: performance.now() }); } catch { } } for (const p of [this.peer, this.pub]) try { if (p && !p.destroyed && p.disconnected) p.reconnect(); } catch { } }
  ms(k = 'host') { return this.conns.get(k)?.ms; } get linked() { return this.conns.size > 0; }
  send(m, but) { for (const [k, c] of this.conns) if (k !== but && c.open) try { c.send(m); } catch (e) { console.warn(e); } } to(u, m) { const c = this.conns.get(u); if (c?.open) try { c.send(m); } catch { } }
  // 상태 묶음은 밀려 있으면 건너뛴다 (느린 회선에서도 지연이 쌓이지 않게)
  fast(m) { for (const c of this.conns.values()) if (c.open && (c.dataChannel?.bufferedAmount || 0) < 40000) try { c.send(m); } catch { } }
  close() { this.dead = true; clearInterval(this.bt); this.unpublish(); this.h = {}; const L = [...this.conns.values()], p = this.peer; for (const c of L) try { c.send({ t: 'bye' }); } catch { } setTimeout(() => { for (const c of L) try { c.close(); } catch { } try { p?.destroy(); } catch { } }, 250); this.conns.clear(); }
}
