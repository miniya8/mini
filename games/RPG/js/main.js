/* main.js — 시작점: 자료를 불러오고 타이틀을 연다 */
'use strict';
(async () => {
  resize(); requestAnimationFrame(loop); const u = $('#boot u'); await loadAll(k => u.style.width = k * 100 + '%');
  try { await Promise.race([Promise.all([document.fonts.load('20px "Black Han Sans"', '세미니영웅전'), document.fonts.load('15px "Noto Sans KR"', '가')]), sleep(2500)]); } catch (e) { } $('#boot').remove(); UI.title(); Store.boot();
})();
