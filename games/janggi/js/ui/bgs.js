/* =========================================================
 * v4.65 화면 배경 그림 (MJ.Bgs)
 *  - 멀티 로비·대국 준비 = lobby · 꾸미기·도감 = custom · AI 도전 탑 창 = tower · 결과 창 = win / lose
 *  - 그림: assets/images/ui/bg_<이름>_<wide|tall>.webp — 지금 화면 방향 것만, 그 화면을 처음 열 때 불러옴
 *  - 어둡게 덮는 정도는 style.css 의 .scr-bg / .modal[data-bg] 에서 조절. 그림이 없으면 예전 배경 그대로
 * ========================================================= */
MJ.Bgs = (function () {
  const SCR = { multi: 'lobby', setup: 'lobby', custom: 'custom', dex: 'custom', settings: 'custom' }, urls = new Map();
  const side = () => (innerWidth >= innerHeight ? 'wide' : 'tall');
  function url(name) {
    const p = `assets/images/ui/bg_${name}_${side()}.webp`; let q = urls.get(p); if (q) return q;
    q = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(new URL(p, location.href).href); im.onerror = no; im.src = p; });   // 다 온 다음에 붙여 하얗게 비지 않게
    urls.set(p, q); q.catch(() => urls.delete(p)); return q;
  }
  function put(el, name) { el._bg = name; url(name).then(u => { if (el._bg !== name) return; el.style.setProperty('--bg', `url("${u}")`); el.classList.add('bg-on'); }, () => {}); }
  function screen(n) {
    const name = SCR[n], sec = name && document.getElementById('scr-' + n); if (!sec) return;
    let d = sec.querySelector(':scope > .scr-bg'); if (!d) { d = document.createElement('div'); d.className = 'scr-bg'; sec.insertBefore(d, sec.firstChild); sec.classList.add('has-bg'); }
    put(d, name);
  }
  /* 창 뒤 배경: 창 종류(cls)로 정함 */
  function modal(m, cls) {
    const c = ' ' + (cls || '') + ' ', name = / tower /.test(c) ? 'tower' : / win /.test(c) ? 'win' : / lose /.test(c) ? 'lose' : '';
    m._bg = null; m.classList.remove('bg-on'); if (name) { m.dataset.bg = name; put(m, name); } else delete m.dataset.bg;
  }
  function init() {
    MJ.on('screen', screen);
    MJ.on('resize', () => { const a = document.querySelector('.screen.active'), m = document.getElementById('modal'); if (a) screen(a.id.slice(4)); if (m && m.dataset.bg && m.classList.contains('show')) put(m, m.dataset.bg); });
  }
  return { init, modal };
})();
