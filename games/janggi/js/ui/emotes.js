/* =========================================================
 * 이모트 (v4.2) — 종류 대폭 확장 · 크기 3~4배 · 조롱/농락 이펙트
 *  - 탭: 조롱 · 던지기 · 도발 · 반응 · 문구
 *  - 던지기: 내 궁 → 상대 궁으로 날아가 '철퍼덕' (토마토·계란·똥·슬리퍼…)
 *  - 모든 이펙트는 잠깐(약 2.5초) 보였다 사라지고, 화면 터치를 막지 않음
 *  - 멀티: { t:'emote', e:id } 로 보냄 (예전 8종 이모지는 id 그대로 → 옛 버전과도 호환)
 * ========================================================= */
MJ.Emotes = (function () {
  /* fx: 이펙트 종류 · s: 효과음 · say: 큰 글씨 한마디(선택) */
  const CATS = [
    { id: 'mock', name: '😜 조롱', list: [
      { id: '🤣', fx: 'laugh', say: 'ㅋㅋㅋㅋㅋ' }, { id: '😂', fx: 'laugh' }, { id: '🤡', fx: 'circus', say: '광대 등장~' },
      { id: '😜', fx: 'wiggle', say: '메롱~' }, { id: '🤪', fx: 'spin', say: '약오르지?' }, { id: '🫵', fx: 'point', say: '너 말이야 너!' },
      { id: '🥱', fx: 'zzz', say: '하아암~' }, { id: '😴', fx: 'zzz', say: '자는 중…' }, { id: '🐌', fx: 'slow', say: '느림보~' },
      { id: '🐢', fx: 'slow', say: '거북이 수' }, { id: '🐔', fx: 'feather', say: '겁쟁이 꼬꼬' }, { id: '🍼', fx: 'rain', say: '응애~ 아기냐' },
      { id: '👶', fx: 'wiggle', say: '응애응애' }, { id: '🗑️', fx: 'drop', say: '쓰레기 수' }, { id: '🙈', fx: 'wiggle', say: '못 보겠다' },
      { id: '🦆', fx: 'rain', say: '꽥꽥!' }, { id: '🐒', fx: 'spin', say: '원숭이도 그건 안 둠' }, { id: '🫠', fx: 'melt', say: '녹는 중~' },
      { id: '🧂', fx: 'rain', say: '짜다 짜' }, { id: '🤏', fx: 'shrink', say: '실력 요만큼' }, { id: '🪦', fx: 'skull', say: 'R.I.P.' },
      { id: '💀', fx: 'skull', say: '사망각' }, { id: '🎪', fx: 'circus', say: '서커스 개장!' }, { id: '🐷', fx: 'rain', say: '꿀꿀 실수 맛집' },
    ] },
    { id: 'throw', name: '🎯 던지기', list: [
      { id: '🍅', fx: 'throw', splat: '#e8321f', say: '토마토 받아라!' }, { id: '🥚', fx: 'throw', splat: '#ffd34d', say: '계란 투척!' },
      { id: '💩', fx: 'throw', splat: '#7a4a1c', say: '똥이나 먹어라~' }, { id: '🩴', fx: 'throw', splat: '#3aa0ff', say: '슬리퍼 싸대기!' },
      { id: '🔨', fx: 'throw', splat: '#ffcf33', say: '뿅망치 뿅!', bonk: true }, { id: '🧦', fx: 'throw', splat: '#9b9b9b', say: '냄새 양말 발사' },
      { id: '🍌', fx: 'throw', splat: '#ffe14a', say: '바나나 밟아라' }, { id: '💣', fx: 'throw', splat: '#ff7a1f', say: '펑!', boom: true },
      { id: '🥧', fx: 'throw', splat: '#fff3d6', say: '파이 얼굴 박치기' }, { id: '🐟', fx: 'throw', splat: '#7fd6ff', say: '생선 따귀!' },
      { id: '🧨', fx: 'throw', splat: '#ff3b3b', say: '폭죽 선물~', boom: true }, { id: '💋', fx: 'throw', splat: '#ff4d9a', say: '쪽~ 위로해 줄게' },
      { id: '❄️', fx: 'throw', splat: '#bfefff', say: '얼어붙어라!' }, { id: '⚡', fx: 'throw', splat: '#fff36b', say: '찌릿찌릿', boom: true },
      { id: '🪨', fx: 'throw', splat: '#8a8a8a', say: '돌 맞아라' }, { id: '🧻', fx: 'throw', splat: '#ffffff', say: '휴지 줄까? 울겠네' },
    ] },
    { id: 'taunt', name: '😎 도발', list: [
      { id: '😎', fx: 'shine', say: '이게 실력이지' }, { id: '😏', fx: 'shine', say: '훗…' }, { id: '💪', fx: 'pump', say: '힘의 차이!' },
      { id: '🔥', fx: 'fire', say: '불타오른다!' }, { id: '👑', fx: 'crown', say: '왕은 나야' }, { id: '🏆', fx: 'crown', say: '우승 예약' },
      { id: '🦁', fx: 'roar', say: '어흥!!' }, { id: '🐉', fx: 'roar', say: '용의 분노!' }, { id: '🗡️', fx: 'slash', say: '베어 주마' },
      { id: '🎯', fx: 'point', say: '다음 목표는 너' }, { id: '🤫', fx: 'shine', say: '쉿, 이미 끝났어' }, { id: '👋', fx: 'bye', say: '바이바이~' },
      { id: '✌️', fx: 'pump', say: '이지~' }, { id: '🕺', fx: 'dance', say: '승리의 춤' }, { id: '💃', fx: 'dance', say: '룰루랄라~' },
      { id: '🚀', fx: 'rocket', say: '레벨 차이 발사' }, { id: '🧠', fx: 'shine', say: '두뇌 풀가동' }, { id: '⏰', fx: 'shake', say: '시간 끌지 마~' },
    ] },
    { id: 'react', name: '😱 반응', list: [
      { id: '😱', fx: 'shake' }, { id: '😭', fx: 'tears' }, { id: '😡', fx: 'fire' }, { id: '🤯', fx: 'boom' },
      { id: '😳', fx: 'pop' }, { id: '🥶', fx: 'freeze' }, { id: '🥵', fx: 'fire' }, { id: '🙏', fx: 'shine' },
      { id: '👍', fx: 'pop' }, { id: '👏', fx: 'confetti' }, { id: '🤔', fx: 'pop' }, { id: '😤', fx: 'shake' },
      { id: '🫡', fx: 'pop' }, { id: '❤️', fx: 'hearts' }, { id: '💔', fx: 'tears' }, { id: '🎉', fx: 'confetti' },
    ] },
    { id: 'manner', name: '🤝 매너', list: [   // v4.26 이모트 추가
      { id: '🥳', fx: 'confetti', say: '축하해요!' }, { id: '🤩', fx: 'shine', say: '멋져요!' }, { id: '🙌', fx: 'pump', say: '좋았어!' },
      { id: '🤝', fx: 'pop', say: '좋은 승부!' }, { id: '🍀', fx: 'rain', say: '행운을 빌어요' }, { id: '☕', fx: 'zzz', say: '차 한잔 하며 천천히' },
      { id: '😬', fx: 'shake', say: '아슬아슬…' }, { id: '🫢', fx: 'pop', say: '어머나!' }, { id: '👀', fx: 'wiggle', say: '지켜보고 있다' },
      { id: '🙇', fx: 'pop', say: '한 수 배웁니다' }, { id: '💯', fx: 'shine', say: '완벽한 수!' }, { id: '🌟', fx: 'confetti', say: '오늘의 명수!' },
      { id: '🫶', fx: 'hearts', say: '즐거운 대국 감사해요' }, { id: '🤗', fx: 'hearts', say: '괜찮아요~' }, { id: '😇', fx: 'shine', say: '착하게 둘게요' }, { id: '🎵', fx: 'dance', say: '룰루~' },
    ] },
    { id: 'text', name: '💬 문구', list: [
      'ㅋㅋㅋㅋㅋㅋㅋ', '그걸 왜 둬?', '실화냐?', '졸 하나에 울겠네~', '장군 받아라~', '이 판 내가 가져감', '벌써 끝?', 'GG 칠래?',
      '생각은 하고 둔 거지?', '응 아니야~', '어? 그거 내 거', '지금 떨고 있니?', '한 수만 물러 줄까?', 'AI가 대신 둬 줄까?', '멍~ 때리는 중?',
      '느려서 잠들 뻔', '이게 바로 실력 차이', '울면 지는 거야', '궁 도망가는 중~', '포 맛 좀 봐라', '궁 털릴 준비 됐지?', '장기 처음 해 봐?',
      '훈수 좀 둘까?', '눈 감고 둬도 이김', '오늘 운세: 패배', '잘 뒀다 인정', '살려 주세요 ㅠㅠ', '한 판 더!',
    ].map((t, i) => ({ id: 'tx' + i, text: t, fx: i >= 25 ? 'pop' : (i % 3 === 0 ? 'laugh' : i % 3 === 1 ? 'shake' : 'wiggle') })) },
  ];
  const BY = new Map(); CATS.forEach(c => c.list.forEach(e => BY.set(e.id, e)));
  const SFX = { laugh: 'dance', circus: 'dance', throw: 'move', boom: 'slam', fire: 'skill', crown: 'win', skull: 'lose', tears: 'pass', roar: 'slam',
    slash: 'capture', shake: 'check', freeze: 'skill', confetti: 'firework', rocket: 'skill', dance: 'dance', hearts: 'select' };

  let layer = null, cool = 0, tab = 'mock';
  const rnd = (a, b) => a + Math.random() * (b - a);
  function L() {
    if (layer && layer.isConnected) return layer;
    layer = document.createElement('div'); layer.className = 'emo-layer'; document.body.appendChild(layer); return layer;
  }
  function span(cls, txt, x, y, extra) {
    const d = document.createElement('span'); d.className = cls; if (txt != null) d.textContent = txt;
    d.style.left = x + 'px'; d.style.top = y + 'px'; if (extra) d.setAttribute('style', d.getAttribute('style') + ';' + extra);
    L().appendChild(d); return d;
  }
  const kill = (d, ms) => setTimeout(() => d.remove(), ms);
  const anim = (d, kf, o) => d.animate ? d.animate(kf, o) : null;

  /* 궁 위치(화면 좌표) */
  function kingXY(side) {
    const st = MJ.Game.state(), rd = MJ.Game.rd(), cv = document.querySelector('#gameCanvas');
    if (!st || !rd || !cv) return null;
    const k = MJ.Rules.findKing(st.board, side); if (k < 0) return null;
    const r = cv.getBoundingClientRect(), [x, y] = rd.toXY(k);
    return { x: r.left + x, y: r.top + y, cell: rd.cell() };
  }
  function clampXY(x, y, m) {
    const W = innerWidth, H = innerHeight;
    return [Math.max(m, Math.min(W - m, x)), Math.max(m, Math.min(H - m, y))];
  }

  /* ---------- 패널 ---------- */
  function panel() {
    const scr = document.querySelector('#scr-game'); if (!scr) return;
    let p = scr.querySelector('.emote-panel');
    if (p) { p.remove(); return; }
    p = document.createElement('div'); p.className = 'emote-panel v2';
    const tabs = document.createElement('div'); tabs.className = 'emo-tabs';
    const grid = document.createElement('div'); grid.className = 'emo-grid';
    const fill = () => {
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.id === tab));
      grid.innerHTML = ''; const C = CATS.find(c => c.id === tab) || CATS[0];
      grid.classList.toggle('text', C.id === 'text');
      C.list.forEach(e => {
        const b = document.createElement('button'); b.className = 'emo-b';
        b.textContent = e.text || e.id; if (e.say) b.title = e.say;
        b.onclick = () => {
          const now = performance.now(); if (now < cool) { b.classList.add('wait'); setTimeout(() => b.classList.remove('wait'), 300); return; }
          cool = now + 1200;
          send(e.id); p.remove();
        };
        grid.appendChild(b);
      });
    };
    CATS.forEach(c => { const b = document.createElement('button'); b.dataset.id = c.id; b.textContent = c.name; b.onclick = () => { tab = c.id; MJ.Audio.sfx('button'); fill(); }; tabs.appendChild(b); });
    p.appendChild(tabs); p.appendChild(grid); fill();
    scr.appendChild(p);
    setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  function send(id) {
    const st = MJ.Game.state(); if (!st) return;
    const me = st.mode === 'local' ? st.turn : (st.mySide || 'cho');
    if (st.mode === 'online') MJ.Net.send({ t: 'emote', e: id });
    show(me, id);
    // AI 대전: AI도 가끔 받아침
    if (st.mode === 'ai' && Math.random() < 0.55) {
      const pool = ['😏', '🤣', '😎', '🍅', '🥱', 'tx6', 'tx10', 'tx18', '👋', '🤡', '💩', 'tx24'];
      setTimeout(() => { const s2 = MJ.Game.state(); if (s2 && !s2.over) show(MJ.other(me), pool[Math.floor(Math.random() * pool.length)]); }, rnd(1400, 2300));
    }
  }

  /* ---------- 보여 주기 ---------- */
  function show(side, id) {
    const e = BY.get(id); if (!e) return false;
    const me = kingXY(side), opp = kingXY(MJ.other(side));
    if (!me) return false;
    const rd = MJ.Game.rd(), mine = side === rd.state.view;
    const big = Math.max(120, Math.min(190, innerWidth * 0.36));   // 예전 46px → 약 3.5배
    // 내 궁 쪽 → 판 가운데 쪽으로 조금 끌어올려 크게
    let [x, y] = clampXY(me.x, me.y + (mine ? -me.cell * 1.6 : me.cell * 1.6), big * 0.6);
    try { MJ.Audio.sfx(SFX[e.fx] || 'chat'); } catch (er) {}
    if (e.text) textSticker(x, y, e.text, mine, e.fx);
    else if (e.fx === 'throw' && opp) throwIt(e, me, opp, big);
    else main(e, x, y, big, mine, opp);
    if (e.say && e.fx !== 'throw') setTimeout(() => sayLine(x, y + big * 0.62, e.say, mine), 120);
    if (mine && MJ.Mascot) try { MJ.Mascot.react('emote', e.text ? '😂' : id); } catch (er) {}
    return true;
  }

  /* 큰 이모지 본체 + 이펙트 */
  function main(e, x, y, big, mine, opp) {
    const d = span('emo-big', e.id, x, y, `font-size:${big}px`);
    d.classList.add('fx-' + e.fx);
    kill(d, 2600);
    const ring = span('emo-ring', null, x, y, `width:${big * 1.5}px;height:${big * 1.5}px`); kill(ring, 900);
    const n = { laugh: 14, rain: 16, confetti: 26, hearts: 12, tears: 14, fire: 14, feather: 12, zzz: 6, circus: 20, crown: 16, shine: 12, skull: 8, freeze: 14, boom: 22, roar: 10, dance: 10 }[e.fx] || 8;
    const G = {
      laugh: () => ['ㅋ', 'ㅋ', 'ㅋ', '😂', '🤣'][Math.floor(Math.random() * 5)],
      rain: () => e.id, confetti: () => ['🎉', '✨', '🎊', '⭐'][Math.floor(Math.random() * 4)], hearts: () => '❤️', tears: () => '💧',
      fire: () => '🔥', feather: () => '🪶', zzz: () => 'Z', circus: () => ['🎈', '🎪', '🤹', '🎉', '🤡'][Math.floor(Math.random() * 5)],
      crown: () => ['✨', '⭐', '💰'][Math.floor(Math.random() * 3)], shine: () => '✨', skull: () => ['💀', '👻'][Math.floor(Math.random() * 2)],
      freeze: () => '❄️', boom: () => ['💥', '🔥', '✨'][Math.floor(Math.random() * 3)], roar: () => '💢', dance: () => ['🎵', '🎶'][Math.floor(Math.random() * 2)],
    }[e.fx] || (() => '✨');
    for (let i = 0; i < n; i++) setTimeout(() => particle(e.fx, G(), x, y, big), i * (e.fx === 'zzz' ? 160 : 35));
    if (['shake', 'boom', 'roar', 'skull'].includes(e.fx)) shakeScreen(e.fx === 'boom' || e.fx === 'roar' ? 14 : 8);
    if (['boom', 'crown', 'shine', 'freeze', 'skull'].includes(e.fx)) flash(e.fx === 'skull' ? 'rgba(0,0,0,.45)' : e.fx === 'freeze' ? 'rgba(160,230,255,.35)' : e.fx === 'crown' ? 'rgba(255,215,80,.35)' : 'rgba(255,255,255,.45)');
    if (['point', 'slash', 'rocket', 'roar'].includes(e.fx) && opp) aimAt(e, x, y, opp, big);
  }
  function particle(fx, ch, x, y, big) {
    const sz = fx === 'laugh' ? rnd(28, 54) : fx === 'zzz' ? rnd(30, 50) : rnd(22, 44);
    const p = span('emo-pt' + (fx === 'laugh' ? ' ko' : ''), ch, x, y, `font-size:${sz}px`);
    let kf;
    if (fx === 'rain' || fx === 'tears' || fx === 'feather') {
      const sx = rnd(-innerWidth * 0.45, innerWidth * 0.45), sy = -y - 60;
      kf = [{ transform: `translate(${sx}px,${sy}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${sx + rnd(-40, 40)}px,${innerHeight - y + 40}px) rotate(${rnd(-200, 200)}deg)`, opacity: 0.9 }];
      anim(p, kf, { duration: rnd(1300, 2100), easing: 'cubic-bezier(.4,0,.8,1)' }); kill(p, 2200); return;
    }
    if (fx === 'fire') { kf = [{ transform: `translate(${rnd(-big * 0.6, big * 0.6)}px,${big * 0.3}px) scale(.6)`, opacity: 1 }, { transform: `translate(${rnd(-big * 0.7, big * 0.7)}px,${-big * rnd(0.8, 1.6)}px) scale(1.3)`, opacity: 0 }]; anim(p, kf, { duration: 1100, easing: 'ease-out' }); kill(p, 1150); return; }
    if (fx === 'zzz') { kf = [{ transform: `translate(${big * 0.3}px,${-big * 0.3}px) scale(.5)`, opacity: 0 }, { transform: `translate(${big * 0.8}px,${-big * 1.2}px) scale(1.4) rotate(-20deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${big * 1.1}px,${-big * 1.6}px) scale(1.6)`, opacity: 0 }]; anim(p, kf, { duration: 1500 }); kill(p, 1550); return; }
    const a = rnd(0, Math.PI * 2), dist = big * rnd(0.8, 1.9);
    kf = [{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(1.2) rotate(${rnd(-90, 90)}deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(${Math.cos(a) * dist * 1.15}px,${Math.sin(a) * dist * 1.15 + 40}px) scale(1)`, opacity: 0 }];
    anim(p, kf, { duration: rnd(900, 1500), easing: 'cubic-bezier(.2,.8,.3,1)' }); kill(p, 1550);
  }
  /* 상대 궁을 가리키거나(🫵) 날아가 때림(🗡️🚀🦁) */
  function aimAt(e, x, y, opp, big) {
    const dx = opp.x - x, dy = opp.y - y, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const ch = e.fx === 'point' ? '👉' : e.fx === 'slash' ? '⚔️' : e.fx === 'rocket' ? '🚀' : '💢';
    const p = span('emo-pt', ch, x, y, `font-size:${big * 0.55}px`);
    const rot = e.fx === 'rocket' ? ang + 45 : e.fx === 'point' ? ang : 0;
    anim(p, [{ transform: `translate(0,0) rotate(${rot}deg) scale(.6)`, opacity: 0 }, { transform: `translate(${dx * 0.85}px,${dy * 0.85}px) rotate(${rot}deg) scale(1.1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx * 0.8}px,${dy * 0.8}px) rotate(${rot}deg) scale(1.25)`, opacity: 1, offset: 0.75 }, { transform: `translate(${dx * 0.85}px,${dy * 0.85}px) rotate(${rot}deg) scale(1.1)`, opacity: 0 }],
    { duration: 1500, easing: 'ease-out' });
    kill(p, 1550);
    setTimeout(() => { burstAt(opp.x, opp.y, e.fx === 'point' ? '😵' : '💥', big * 0.7); if (e.fx !== 'point') shakeScreen(10); }, 800);
  }
  /* 던지기: 포물선으로 날아가 상대 궁에 철퍼덕 */
  function throwIt(e, me, opp, big) {
    const [sx, sy] = clampXY(me.x, me.y, 40);
    const dx = opp.x - sx, dy = opp.y - sy, lift = -Math.max(140, Math.abs(dy) * 0.45);
    const p = span('emo-pt throw', e.id, sx, sy, `font-size:${big * 0.62}px`);
    const T = 820;
    anim(p, [
      { transform: 'translate(0,0) rotate(0deg) scale(.7)' },
      { transform: `translate(${dx * 0.5}px,${dy * 0.5 + lift}px) rotate(540deg) scale(1.35)`, offset: 0.5 },
      { transform: `translate(${dx}px,${dy}px) rotate(1080deg) scale(1)` },
    ], { duration: T, easing: 'cubic-bezier(.35,0,.65,1)' });
    setTimeout(() => {
      p.remove();
      try { MJ.Audio.sfx(e.boom ? 'slam' : 'capture'); } catch (er) {}
      splat(opp.x, opp.y, e.splat || '#fff', big, e.id);
      if (e.boom) { burstAt(opp.x, opp.y, '💥', big * 1.1); flash('rgba(255,200,120,.5)'); }
      if (e.bonk) burstAt(opp.x, opp.y - big * 0.4, '💫', big * 0.6);
      shakeScreen(e.boom ? 16 : 9);
      const [tx, ty] = clampXY(opp.x, opp.y + (opp.y < innerHeight / 2 ? big * 0.75 : -big * 0.75), 90);
      if (e.say) sayLine(tx, ty, e.say, false, true);
    }, T);
  }
  function splat(x, y, col, big, ch) {
    const s = span('emo-splat', null, x, y, `--c:${col};width:${big * 1.25}px;height:${big * 1.25}px`); kill(s, 2400);
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, Math.PI * 2), r = big * rnd(0.5, 1.1);
      const dpl = span('emo-drop', null, x, y, `--c:${col};width:${rnd(10, 22)}px;height:${rnd(10, 22)}px`);
      anim(dpl, [{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 60}px) scale(.8)`, opacity: 0 }], { duration: 1800, easing: 'ease-out' });
      kill(dpl, 1850);
    }
    const stuck = span('emo-pt', ch, x, y, `font-size:${big * 0.55}px`);
    anim(stuck, [{ transform: 'scale(1.6,0.5)', opacity: 1 }, { transform: 'scale(1.1,0.9) translateY(10px)', opacity: 1, offset: 0.5 }, { transform: 'scale(1,1) translateY(40px)', opacity: 0 }], { duration: 1900, easing: 'ease-in' });
    kill(stuck, 1950);
  }
  function burstAt(x, y, ch, sz) {
    const b = span('emo-pt', ch, x, y, `font-size:${sz}px`);
    anim(b, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 1, offset: 0.4 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 700, easing: 'ease-out' });
    kill(b, 750);
  }
  function textSticker(x, y, text, mine, fx) {
    const d = span('emo-txt' + (mine ? ' me' : ' opp'), text, x, y);
    d.classList.add('fx-' + fx);
    kill(d, 2800);
    if (fx === 'laugh') for (let i = 0; i < 12; i++) setTimeout(() => particle('laugh', 'ㅋ', x, y, 120), i * 40);
    if (fx === 'shake') shakeScreen(7);
  }
  function sayLine(x, y, text, mine, hit) {
    const [cx, cy] = clampXY(x, y, 80);
    const d = span('emo-say' + (hit ? ' hit' : '') + (mine ? ' me' : ''), text, cx, cy); kill(d, 2300);
  }
  function flash(col) { const f = span('emo-flash', null, 0, 0, `background:${col}`); kill(f, 500); }
  function shakeScreen(px) {
    const el = document.querySelector('#scr-game .board-wrap'); if (!el || !el.animate) return;
    const k = []; for (let i = 0; i < 8; i++) k.push({ transform: `translate(${rnd(-px, px)}px,${rnd(-px, px)}px)` }); k.push({ transform: 'translate(0,0)' });
    el.animate(k, { duration: 420, easing: 'linear' });
  }

  return { panel, show, send, has: id => BY.has(id), list: () => CATS };
})();
