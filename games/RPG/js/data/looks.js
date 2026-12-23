/* looks.js — 등장인물과 병사의 외형 (전부 오리지널 디자인)
   H(앞머리, 뒷머리, 색, 옵션) / A(갑옷 종류, 주색, 장식색, 옵션). 색만 바꿔도 바로 반영된다 */
'use strict';
const H = (front, back, c, o = {}) => ({ front, back, c, ...o }), A = (s, c, c2, o = {}) => ({ s, c, c2, ...o });
const LOOK = {
  semini: { fat: 1, hs: 1.05, hair: H('spiky', 'short', '#26304f', { streak: '#7fe6ff' }), eye: '#2f9be0', arm: A('hoodie', '#3b62b8', '#ffd24a', { c3: '#2c3350' }), cape: '#c22f3f', wp: 'hero', scarf: '#d8394a', seed: .1 },
  honggu: { hair: H('side', 'short', '#b3412c'), eye: '#a8452a', arm: A('hoodie', '#c8452f', '#ffe0a0', { c3: '#2a2a34' }), hat: { s: 'phones', c: '#2a2a34', c2: '#ff8a3a' }, wp: 'bow', seed: .3 },
  hadori: { sc: 1.12, skin: '#e8b48c', hair: H('spiky', 'short', '#2f2620'), eye: '#4f7a3b', brw: 3.8, arm: A('lam', '#3f7a58', '#e6cf7a'), hat: { s: 'band', c: '#f4f0e4' }, wp: 'spear', seed: .5 },
  changgwoni: { sc: 1.1, hs: .92, hair: H('part', 'short', '#3a3448'), eye: '#6d58c0', glass: '#c8a02a', arm: A('robe', '#4f4a92', '#ffd86a', { c3: '#ffffff' }), scarf: '#8a7ad8', wp: 'fan', seed: .7 },
  ryugaram: { f: 1, hair: H('full', 'long', '#3b2a35', { pin: '#ff8fa8' }), eye: '#8a4b3a', arm: A('dress', '#e88aa5', '#fff0c8'), wp: 'staff', lip: '#e8596e', seed: .15 },
  munsaebyeok: { f: 1, hair: H('part', 'long', '#1f2338', { side: 1 }), eye: '#5267c8', arm: A('plate', '#6b74b8', '#e8ecff', { c3: '#3a3f7a' }), cape: '#3c4590', wp: 'dual', lip: '#d8455e', seed: .25 },
  seodanbi: { f: 1, hair: H('side', 'wave', '#8a4f2f', { pin: '#7fd3ff' }), eye: '#3f8fb0', arm: A('dress', '#5fb4d8', '#ffffff'), wp: 'ribbon', lip: '#ef6a72', seed: .35 },
  hanyeoul: { f: 1, hair: H('full', 'pony', '#2f2a3a', { tie: '#ffd24a' }), eye: '#4c9a62', arm: A('lam', '#5a9a68', '#ffe08a'), wp: 'bow', lip: '#e86a6a', seed: .45 },
  yunchorong: { f: 1, hair: H('curl', 'twin', '#d98a4a', { tie: '#ff6f91' }), eye: '#c0663a', arm: A('dress', '#ffb347', '#fff6d8'), wp: 'hammer', lip: '#f0606a', seed: .55 },
  baekseolhwa: { f: 1, hair: H('part', 'braid', '#e6e4f2', { tie: '#9fb8ff', pin: '#a9c6ff' }), eye: '#6f7fd0', arm: A('dress', '#e8eefc', '#8fa8e8'), wp: 'fan', lip: '#e06a88', seed: .65 },
  gangnoeul: { f: 1, hair: H('side', 'bob', '#7a2f3c'), eye: '#c0543a', arm: A('lam', '#8a3340', '#ffcf6a'), cape: '#f08a4a', wp: 'spear', mount: '#e8dfd0', barding: '#a63a44', lip: '#d83f50', seed: .75 },
  hyeonjo: { fat: 1, hair: H('slick', 'short', '#2c2630', { side: 0 }), eye: '#4a3a2a', brw: 4.4, arm: A('lam', '#8a6a3a', '#d8c088'), wp: 'pan', freck: 1, seed: .2 },
  baekgu: { hair: H('full', 'short', '#f0e8dc'), eye: '#3a2a22', arm: A('hoodie', '#e8e2d4', '#d86a4a', { c3: '#6a5a48' }), hat: { s: 'ears', c: '#f0e8dc' }, wp: 'dagger', small: 1, seed: .4 },
  sangba: { hs: 1.12, hair: H('slick', 'short', '#4a3a2a', { side: 0 }), eye: '#3a3a2a', brw: 3.6, arm: A('plate', '#6d7688', '#c8a04a'), hat: { s: 'cap', c: '#3f8a5a', c2: '#ffe27a' }, wp: 'axe', seed: .6 },
  daejini: { sc: 1.12, fat: 1, skin: '#e8b88c', hair: H('curl', 'short', '#1f1a22'), eye: '#4a2a1a', brw: 3.8, beard: 'goat', arm: A('plate', '#a86a2f', '#ffe08a'), wp: 'hammer', shield: '#8a4a2a', seed: .8 },
  /* 삼국지 인물 */
  yubi: { hair: H('slick', 'long', '#2a2430'), hat: { s: 'topknot' }, eye: '#4a6a3a', beard: 'goat', arm: A('lam', '#3f8a5a', '#f0d070'), cape: '#2f6b48', wp: 'dual', mount: '#e8e2d8', barding: '#3f8a5a' },
  gwanu: { sc: 1.08, skin: '#d8765a', hair: H('slick', 'long', '#1f1a24'), hat: { s: 'turban', c: '#2f7a4a' }, eye: '#3a2418', small: 1, fierce: 1, beard: 'long', arm: A('plate', '#2f7a4a', '#f0c654'), wp: 'glaive', mount: '#b03a2f', barding: '#2f6b40', blush: 0 },
  jangbi: { sc: 1.08, skin: '#d89a72', hair: H('spiky', 'short', '#1f1a24'), hat: { s: 'band', c: '#c8342e' }, eye: '#3a2418', fierce: 1, beard: 'bushy', arm: A('lam', '#3a3a52', '#c8a04a'), wp: 'snake', mount: '#3a3442', barding: '#7a2a34' },
  jaun: { hair: H('part', 'pony', '#23283a'), hat: { s: 'helm', c: '#e6ecf5', c2: '#7fb0e8', plume: '#7fb0e8' }, eye: '#3f7ac8', arm: A('plate', '#dfe8f5', '#7fb0e8', { c3: '#8aa0c8' }), cape: '#eef4ff', wp: 'spear', mount: '#f2f0ec', barding: '#a8c4ea' },
  gongmyeong: { hair: H('slick', 'long', '#23202e'), hat: { s: 'guan', c: '#e8f0f2', c2: '#3f8a8a' }, eye: '#3f7a7a', arm: A('robe', '#e8f0ee', '#3f8a8a'), wp: 'fan', beard: 'goat' },
  jojo: { hair: H('slick', 'long', '#231e28'), hat: { s: 'crown' }, eye: '#6a3a8a', small: 1, fierce: 1, beard: 'goat', arm: A('plate', '#4a3a78', '#f0c654'), cape: '#8a2f3c', wp: 'sword', mount: '#2f2a38', barding: '#4a3a78' },
  hahudon: { hair: H('spiky', 'long', '#2a2230'), hat: { s: 'helm', c: '#4a5a88', plume: '#5a7ad8' }, patch: 1, fierce: 1, beard: 'goat', arm: A('lam', '#3f5088', '#c8d0e8'), wp: 'halberd', mount: '#5a4438', barding: '#3f5088' },
  jangnyo: { hair: H('slick', 'long', '#2a2230'), hat: { s: 'horn', c: '#5a6078', plume: '#4a8ad8' }, fierce: 1, beard: 'goat', eye: '#3a5a8a', arm: A('plate', '#46587e', '#d8dff0'), cape: '#2f4a88', wp: 'halberd', mount: '#4a3a34', barding: '#46587e' },
  sonchaek: { hair: H('spiky', 'pony', '#4a2f28', { tie: '#ffd24a' }), hat: { s: 'band', c: '#d8453a' }, eye: '#b0502a', fierce: 1, arm: A('plate', '#c0402f', '#ffd878'), cape: '#e0683a', wp: 'halberd', mount: '#a8663a', barding: '#c0402f' },
  juyu: { hair: H('part', 'long', '#2f2636'), hat: { s: 'topknot' }, eye: '#9a4a5a', arm: A('robe', '#c04a4a', '#ffe2a0'), cape: '#8a2a34', wp: 'sword' },
  sonsanghyang: { f: 1, hair: H('side', 'pony', '#5a2f28', { tie: '#ff5a4a' }), eye: '#c0542a', arm: A('lam', '#d8503a', '#ffe08a'), wp: 'bow', lip: '#d83f40' },
  janggak: { hair: H('slick', 'long', '#b8b0a0'), hat: { s: 'turban', c: '#e8b93a' }, beard: 'long', beardC: '#d8d0c0', eye: '#8a6a1a', fierce: 1, arm: A('robe', '#d8a52f', '#7a4a1a'), wp: 'staff' },
  jangbo: { hair: H('slick', 'long', '#4a4038'), hat: { s: 'turban', c: '#e0ac34' }, beard: 'goat', eye: '#8a5a1a', fierce: 1, arm: A('robe', '#b8862a', '#5a3a1a'), wp: 'book' },
  jangryang: { hair: H('spiky', 'short', '#3a2f28'), hat: { s: 'turban', c: '#e0ac34' }, beard: 'bushy', fierce: 1, arm: A('lam', '#a87a2a', '#5a3a1a'), wp: 'axe' },
  hwaung: { sc: 1.1, skin: '#d0946c', hair: H('spiky', 'short', '#2a2028'), hat: { s: 'horn', c: '#6a4a4a', plume: '#e07a2a' }, fierce: 1, scar: 1, beard: 'bushy', arm: A('lam', '#6a3a34', '#d8a04a'), wp: 'glaive', mount: '#4a3430', barding: '#6a3a34' },
  yeopo: { sc: 1.16, hair: H('slick', 'long', '#1c1822'), hat: { s: 'phoenix' }, eye: '#c0302a', fierce: 1, arm: A('plate', '#5a2438', '#ffce54', { p: '#7a2c44' }), cape: '#b01f2f', wp: 'halberd', mount: '#a82a22', barding: '#4a1c30' },
  dongtak: { sc: 1.14, fat: 1, skin: '#e0a880', hair: H('slick', 'short', '#2a2028'), hat: { s: 'crown' }, beard: 'bushy', fierce: 1, small: 1, arm: A('robe', '#5a2a5a', '#ffce54'), cape: '#3a1a3a', wp: 'axe' },
  anryang: { sc: 1.06, hair: H('slick', 'short', '#2a2028'), hat: { s: 'horn', c: '#a88a3a', plume: '#e8d060' }, fierce: 1, beard: 'bushy', arm: A('plate', '#a8842f', '#fff0b0'), wp: 'glaive', mount: '#7a5434', barding: '#a8842f' },
  munchu: { sc: 1.06, hair: H('spiky', 'long', '#3a2a22'), hat: { s: 'helm', c: '#c8a04a', plume: '#ffffff' }, fierce: 1, scar: 1, beard: 'goat', arm: A('lam', '#b89038', '#fff0b0'), wp: 'spear', mount: '#d8c8a8', barding: '#b89038' },
  jangsusa: { hair: H('slick', 'long', '#2a2430'), hat: { s: 'guan', c: '#3a3a5a', c2: '#c8a04a' }, eye: '#6a5a8a', small: 1, fierce: 1, beard: 'goat', arm: A('robe', '#3a3a6a', '#c8c0e8'), wp: 'fan' },
  jwaja: { hair: H('slick', 'long', '#e8e4f0'), hat: { s: 'hood', c: '#3a2a5a' }, eye: '#b04ae0', fierce: 1, beard: 'long', beardC: '#e8e4f0', arm: A('robe', '#3a2a5a', '#c08aff'), cape: '#1f1838', wp: 'staff' },
  elder: { hair: H('slick', 'short', '#d8d4cc'), beard: 'long', beardC: '#e0dcd4', arm: A('robe', '#8a7a5a', '#d8c8a0'), wp: 'none', small: 1 }
};
/* 병종별 병사 */
const FAC = { ally: ['#3a66b8', '#4f86e0'], wei: ['#4a3f86', '#7a68d0'], shu: ['#2f7a4a', '#58b070'], wu: ['#b03a30', '#e8703a'], yellow: ['#b8882a', '#e8b93a'], dong: ['#6a2f3a', '#a84a3a'], yuan: ['#a8842f', '#e0c050'], magic: ['#4a2f78', '#a868e8'], bandit: ['#6a5238', '#9a7a4a'], demon: ['#4a1428', '#a82a4a'], qun: ['#5a6a7a', '#9aaabb'] };
function soldierLook(kind, fac) {
  const [c1, c2] = FAC[fac] || FAC.ally, base = { troop: 1, skin: '#f0c4a0', small: 1, blush: 0, hair: H('full', 'short', '#2f2630') }, yel = fac === 'yellow';
  const helm = yel ? { s: 'turban', c: '#e8b93a' } : fac === 'bandit' ? { s: 'band', c: '#7a4a2a' } : { s: 'helm', c: c2, c2: '#d8c078', plume: c1 };
  const M = { foot: { arm: A('lam', c1, '#cdb46a'), wp: 'sword', shield: c2, hat: helm }, spear: { arm: A('lam', c1, '#cdb46a'), wp: 'spear', hat: helm }, cav: { arm: A('lam', c1, '#cdb46a'), wp: 'spear', hat: helm, mount: '#8a5f42', barding: c1 }, bow: { arm: A('hoodie', c1, c2, { c3: '#3a3040' }), wp: 'bow', hat: yel ? helm : { s: 'band', c: c2 } }, mage: { arm: A('robe', c1, '#e8d8a0'), wp: 'staff', hat: { s: 'hood', c: c2 } }, thief: { arm: A('hoodie', dk(c1, .4), '#8a8a9a', { c3: '#2a2430' }), wp: 'dagger', hat: { s: 'hood', c: dk(c1, .5) } }, dance: { f: 1, arm: A('dress', c2, '#fff2d0'), wp: 'ribbon', hair: H('full', 'twin', '#4a2f38', { tie: c1 }) }, siege: { fat: 1, arm: A('plate', c1, '#cdb46a'), wp: 'hammer', hat: helm } };
  return { ...base, ...M[kind] || M.foot };
}
/* 병사 병과별 외형: 단계가 오르면 갑옷·투구·망토가 화려해지고, 병과마다 무기가 다르다 */
const TWP = { swordman: 'glaive', axeman: 'axe', bloodguard: 'axe', ravager: 'dual', whitefeather: 'sword', immortal: 'halberd', royalguard: 'halberd', guandao: 'glaive', serpent: 'snake', dragonspear: 'spear', heavenspear: 'spear', tortoise: 'spear', whitehorse: 'spear', xiliang: 'glaive', tigerleopard: 'halberd', bingzhou: 'dual', redhare: 'halberd', cataphract: 'spear', firemage: 'book', thundermage: 'staff', medics: 'none', fieldhosp: 'staff', angels: 'staff', assassins: 'dual', nightcrow: 'dual', blackninja: 'dual', shadowlegion: 'dual', ratun: 'sword', mountainfolk: 'axe', throwers: 'none', drummers: 'drum', warband: 'drum', orchestra: 'drum', petals: 'dual', flowerguard: 'sword', celestial: 'dual' };
const TMOUNT = { whitehorse: '#f4f2ee', bingzhou: '#5a4a44', xiliang: '#6a4a3a', tigerleopard: '#c08a4a', redhare: '#b8281e', cataphract: '#e8e4f4', heavycav: '#5a4238', lightcav: '#a8784a' };
const TSHIELD = new Set(['militia', 'heavyfoot', 'whitefeather', 'trapcamp', 'royalguard', 'tortoise', 'wallspear', 'ratun', 'greenscale']);
function troopLook(id, fac) {
  if (fac === 'demon') { const L = { ...troopLook(id, 'dong') }, i = Object.keys(TR).indexOf(id); L.skin = ['#a8708a', '#8a9a72', '#7a88a8', '#b0665a'][i % 4]; L.eye = '#ffcf3a'; L.fierce = 1; L.blush = 0; L.arm = { ...L.arm, c: TR[id].t >= 4 ? '#2a0e20' : '#4a1a2c', c2: '#ff7a4a' }; L.hat = { s: 'demon', c: '#e8d8c0', c2: '#8a6a5a' }; L.hair = H('spiky', 'short', '#2a1020'); if (L.mount) L.mount = '#3a1a28'; if (TR[id].t >= 3) L.wing = '#5a1a34'; return L; }
  const t = TR[id], L = { ...soldierLook(t.k, fac) }, [c1, c2] = FAC[fac] || FAC.ally, gold = t.t >= 4 ? '#ffd84a' : t.t === 3 ? '#e8c860' : '#cdb46a', dark = id.includes('black') || id.includes('shadow') || id === 'nightcrow', wh = ['whitefeather', 'angels', 'whitehorse', 'medics', 'fieldhosp', 'choir', 'celestial'].includes(id);
  const col = dark ? '#2a2438' : wh ? mix(c1, '#ffffff', .72) : t.t >= 5 ? mix(c1, '#1a1030', .25) : c1; if (TWP[id]) L.wp = TWP[id]; L.arm = { ...L.arm, c: col, c2: gold }; if (t.t >= 3 && ['lam'].includes(L.arm.s)) { L.arm.s = 'plate'; L.arm.p = t.t >= 4 ? gold : c2; }
  if (L.hat && L.hat.s === 'helm') L.hat = { ...L.hat, s: t.t >= 4 ? 'horn' : 'helm', c: dark ? '#3a3448' : wh ? '#f0f2f8' : t.t >= 5 ? '#ffe08a' : c2, c2: gold, plume: t.t === 1 ? undefined : wh ? '#ffffff' : t.hard ? '#ff3a3a' : c1 }; if (t.t === 1 && L.hat && L.hat.s === 'helm') L.hat.plume = 0;
  if (t.t >= 4) L.cape = dark ? '#14101c' : t.t >= 5 ? (t.hard ? '#c8283a' : '#f4e8c8') : c1; else if (t.t === 3) L.scarf = c2; if (L.mount) { L.mount = TMOUNT[id] || L.mount; L.barding = t.t >= 3 ? col : c1; } L.shield = TSHIELD.has(id) ? (t.t >= 4 ? gold : c2) : undefined; if (['ribbons', 'flowerguard', 'petals', 'celestial', 'choir'].includes(id)) L.hair = H('full', id === 'choir' ? 'long' : 'pony', t.t >= 4 ? '#6a3a5a' : '#4a2f38', { pin: '#ff9ab8', tie: c2 }); if (t.k === 'siege') L.sc = 1.08; if (id === 'giants' || id === 'elephants') { L.sc = 1.22; L.skin = '#b8805a'; } return L;
}

/* 같은 부대라도 얼굴이 다르다: 살빛, 머리, 수염, 키. v 는 0~2 */
const TVAR = [{}, { skin: '#d9a27c', brw: 3.2, beard: 'goat', beardC: '#2a2028', fierce: 1, sc: 1.05 }, { skin: '#f7d6ba', eye: '#3a4a6a', brw: 2, sc: .96, hairC: '#5a3a28' }], _tv = {};
function troopVar(L, key, v) { if (L.beast || !L.troop || !v) return L; const k = key + v; if (_tv[k]) return _tv[k]; const o = TVAR[v], n = { ...L, ...o, sc: (L.sc || 1) * o.sc }; if (L.skin !== '#f0c4a0') n.skin = L.skin; if (L.f) { n.beard = 0; n.small = 0; } if (o.hairC && L.hair) n.hair = { ...L.hair, c: L.hair.c === '#2f2630' ? o.hairC : L.hair.c, front: L.hair.front === 'full' ? 'side' : L.hair.front }; return _tv[k] = n; }
