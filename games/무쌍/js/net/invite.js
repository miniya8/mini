// 친구 초대: 카카오톡 → 휴대폰 공유창 → 복사 차례로 되는 것을 쓴다 (커스텀 장기와 같은 방식)
import qr from '../../lib/qrcode.min.js';
export const KAKAO = { jsKey: '', sdk: 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js' }; // jsKey 를 넣으면 카드 모양으로 보낸다(없어도 된다)
export const link = c => { const u = new URL(location.pathname, location.origin); u.searchParams.set('room', c); const p = new URLSearchParams(location.search).get('peer'); if (p) u.searchParams.set('peer', p); return u.href; };
const text = (c, vs) => `⚔️ 대전무쌍 ${vs ? '한판 붙자' : '같이 싸우자'}! 방 번호 ${c}`; const full = (c, vs) => text(c, vs) + '\n' + link(c);
const android = () => /Android/i.test(navigator.userAgent), inKakao = () => /KAKAOTALK/i.test(navigator.userAgent);
async function clip(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
async function sheet(c, vs) { if (!navigator.share) return false; try { await navigator.share({ title: '대전무쌍', text: text(c, vs), url: link(c) }); return true; } catch (e) { return e?.name === 'AbortError'; } }
async function sdk(c, vs) { if (!KAKAO.jsKey) return false; try { if (!window.Kakao) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = KAKAO.sdk; s.onload = ok; s.onerror = no; document.head.append(s); }); if (!window.Kakao.isInitialized()) window.Kakao.init(KAKAO.jsKey); const l = { mobileWebUrl: link(c), webUrl: link(c) }; window.Kakao.Share.sendDefault({ objectType: 'text', text: text(c, vs), link: l, buttonTitle: '바로 참가' }); return true; } catch { return false; } }
// 돌려주는 글은 화면에 보여 줄 안내
export async function kakao(c, vs) { if (await sdk(c, vs)) return ''; if (android() && !inKakao()) { location.href = 'intent:#Intent;action=android.intent.action.SEND;type=text/plain;S.android.intent.extra.TEXT=' + encodeURIComponent(full(c, vs)) + ';package=com.kakao.talk;end'; await new Promise(r => setTimeout(r, 1500)); if (document.hidden) return ''; } if (await sheet(c, vs)) return ''; return copy(c, vs); }
export async function copy(c, vs) { return await clip(full(c, vs)) ? '초대 글을 복사했어요. 카카오톡에 붙여넣으세요.' : full(c, vs); }
export async function other(c, vs) { return await sheet(c, vs) ? '' : copy(c, vs); }
// 붙여넣은 글에서 방 번호 찾기
export function parse(t) { t = String(t || ''); return (t.match(/[?&]room=(\d{4})/) || t.match(/번호\s*(\d{4})/) || t.match(/(?:^|\D)(\d{4})(?!\d)/) || [])[1] || ''; }
export function qrSvg(c) { const q = qr(0, 'M'); q.addData(link(c)); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }
