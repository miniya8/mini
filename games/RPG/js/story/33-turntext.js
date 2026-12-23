/* 33-turntext.js — 전장이 커지며 제한 턴이 늘어난 만큼, 대사와 요령에 적힌 턴 수도 실제 값으로 맞춘다. 난이도 보정(32) 다음에 읽는다 */
'use strict';
{ const NUM = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스무', '스물한', '스물두', '스물세', '스물네', '스물다섯', '스물여섯'];
  const RE = /(열다섯|열네|열세|열두|열한|열|아홉|여덟)( 턴)(?!째|마다)/g, fix = (v, n) => typeof v === 'string' ? v.replace(RE, (m, a, b) => NUM[n] + b).replace(/열한 번 북/, NUM[n] + ' 번 북') : Array.isArray(v) ? v.map(q => fix(q, n)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, fix(q, n)])) : v;
  for (const S of ST_) { if (!S.limit || !NUM[S.limit]) continue; S.pre = fix(S.pre, S.limit); S.tip = fix(S.tip, S.limit); if (S.con) S.con = fix(S.con, S.limit); if (S.ask) S.ask = fix(S.ask, S.limit); if (S.win.d) S.win.d = fix(S.win.d, S.limit); } }
