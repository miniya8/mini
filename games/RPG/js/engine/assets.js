/* assets.js — 이미지 목록과 불러오기. 새 그림은 assets/ 에 넣고 아래 목록에 이름만 더한다 */
'use strict';
const IMG = {};
/* 연속 프레임 이펙트: 이름 → [프레임 수, 한 칸 크기] */
const FXM = { boom: [16, 192], fire: [14, 192], zapball: [12, 160], blue: [12, 160], slashfire: [12, 160], cross: [12, 160], spark: [12, 160], smoke: [12, 160], firesign: [12, 160], water2: [5, 192], water3: [5, 192], water4: [5, 192], water5: [5, 192], arcane1: [7, 192], arcane3: [7, 192], arcane6: [7, 192], light1: [5, 160], light2: [5, 160], light3: [5, 160], light4: [5, 160], light5: [5, 160], nature: [7, 192], heart: [7, 160], hit: [13, 224], nova: [16, 128], stars: [15, 128], blast: [16, 128], pillar: [16, 192] };
/* 흰색 입자(실행 중에 원하는 색으로 물들인다) */
const PTS = 'circle_01 circle_02 circle_03 dirt_01 dirt_03 fire_01 flame_02 flame_05 flare_01 light_01 light_03 magic_01 magic_02 magic_03 magic_05 muzzle_01 muzzle_03 scorch_01 scorch_02 scratch_01 slash_02 slash_03 slash_04 smoke_04 smoke_07 smoke_10 spark_01 spark_02 spark_05 spark_06 spark_07 star_01 star_06 star_07 star_08 star_09 symbol_01 trace_01 trace_03 trace_06 twirl_01 twirl_02 twirl_03 dragon1 dragon2 dragon3 sl1 sl2 sl3 sl4 sl5'.split(' ');
const TEX = ['grass', 'dirt', 'dry_grass', 'sand', 'gravel', 'cobble', 'stone_brick', 'river_water', 'wood', 'snow', 'rainforest_litter', 'stone', 'desert_stone', 'water', 'desert_sand'];
const BGS = ['snow', 'desert', 'swamp', 'hill', 'parch', 'lake', 'cliff', 'sea', 'forest', 'fall'];
function loadAll(cb) {
  const L = [...TEX.map(t => ['t_' + t, 'assets/tex/' + t]), ...BGS.map(t => ['b_' + t, 'assets/bg/' + t]), ...Object.keys(FXM).map(t => ['f_' + t, 'assets/fx/' + t]), ...PTS.map(t => ['p_' + t, 'assets/pt/' + t])];
  let n = 0; return Promise.all(L.map(([k, u]) => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { cb && cb(++n / L.length); r(); }; i.src = u + '.webp'; IMG[k] = i; })));
}
