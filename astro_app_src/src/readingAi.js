import { names, signs, aspNames, houseSystems } from './model.js';
import { deg, sg, house, pretty, iso } from './astro.js';

// 新星盘的 AI 解读沿用旧版 /community/astrology/interpret：
// 基础/深度共用同一组盘式、档案、盘面落点与相位摘要，服务端按登录用户 + 日期 + cacheKey 缓存。
const NATAL_KEYS = new Set(['本命', '本命盘A', '本命盘B']);

export function isNatalReadingKey(key) {
  return NATAL_KEYS.has(key);
}

function tzText(tz) {
  return 'UTC' + (tz >= 0 ? '+' : '') + tz;
}

function profileLine(p) {
  if (!p) return '';
  return [p.name, String(p.dt || '').replace('T', ' '), p.city, tzText(p.tz)].filter(Boolean).join(' · ');
}

function placementLines(m, h, cfg) {
  if (!m || !Array.isArray(m.l)) return [];
  const ids = names.map((_, i) => i).filter((i) => cfg.on?.[i] || [0, 1, 10].includes(i));
  const lines = [];
  ids.forEach((id) => {
    const lon = m.l[id];
    if (!Number.isFinite(lon)) return;
    let line = '- ' + names[id] + '：' + signs[sg(lon)] + '座 ' + deg(lon);
    if (h) line += '，第' + house(lon, h) + '宫';
    if (id < 10 && Array.isArray(m.v) && Number.isFinite(m.v[id]) && m.v[id] < 0) line += '，逆行';
    lines.push(line);
  });
  return lines;
}

export function buildAstrologySummary({ chart, key, a, b, time, tz, classic, cfg, pairing, loc }) {
  const lines = [];
  lines.push('盘式：' + chart.name);
  lines.push('盘式键：' + key);
  if (pairing) {
    lines.push('档案A：' + profileLine(a));
    lines.push('档案B：' + profileLine(b));
  } else if (key !== '天象') {
    lines.push('档案：' + profileLine(a));
  }
  if (loc && loc.city) lines.push('地点：' + loc.city);
  if (!isNatalReadingKey(key)) lines.push('查看时间：' + pretty(time, tz));
  if (chart.main && Number.isFinite(chart.main.t)) lines.push('盘面时刻：' + pretty(chart.main.t, tz));
  lines.push(
    '设置：' +
      (classic ? '古典' : '现代') +
      '模式，' +
      (houseSystems[cfg.sys] || cfg.sys) +
      '，' +
      (cfg.sid ? '恒星黄道' : '回归黄道'),
  );
  if (chart.inner) {
    lines.push('外圈（' + (chart.label || '主盘') + '）落点：');
    lines.push(...placementLines(chart.main, chart.h, cfg));
    lines.push('内圈（' + (chart.label2 || '内盘') + '）落点：');
    lines.push(...placementLines(chart.inner, chart.h, cfg));
  } else {
    lines.push('落点：');
    lines.push(...placementLines(chart.main, chart.h, cfg));
  }
  if (chart.asp && chart.asp.length) {
    lines.push('主要相位：');
    chart.asp.slice(0, 24).forEach((x) => {
      lines.push('- ' + names[x.i] + aspNames[x.k] + names[x.j] + '，容许度 ' + Number(x.e).toFixed(2) + '°');
    });
  }
  return lines.join('\n');
}

function profileKey(p) {
  if (!p) return null;
  return [p.legacyId || '', p.name, p.dt, p.city, p.lat, p.lon, p.tz, p.sex];
}

export function buildAstrologyCacheKey({ key, a, b, time, tz, classic, cfg, pairing, dual, loc }) {
  return JSON.stringify({
    v: 1,
    app: 'rikalm-astro',
    key,
    a: profileKey(a),
    b: pairing ? profileKey(b) : null,
    time: isNatalReadingKey(key) ? '' : iso(time, tz),
    classic: !!classic,
    cfg,
    dual: !!dual,
    relocation: key === '重置' && loc ? loc.city : '',
  });
}

export function buildAstrologyCacheDate({ key, time, tz }) {
  if (isNatalReadingKey(key)) return iso(Date.now(), tz ?? 8).slice(0, 10);
  return iso(time, tz).slice(0, 10);
}

export async function requestAstrologyInterpret({
  base,
  token,
  kind,
  title,
  summary,
  scene,
  cacheDate,
  cacheKey,
  regenerate,
}) {
  if (!base || !token) throw new Error('请先登录后使用 AI 解读');
  let res;
  try {
    res = await fetch(String(base).replace(/\/$/, '') + '/community/astrology/interpret', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ kind, title, summary, scene, cacheDate, cacheKey, regenerate: !!regenerate }),
    });
  } catch (e) {
    throw new Error('AI 解读服务连接失败，请稍后重试');
  }
  let json = null;
  try {
    json = await res.json();
  } catch {}
  if (!res.ok || !json || json.success === false || (json.code !== undefined && json.code !== 200)) {
    throw new Error((json && (json.message || json.msg)) || 'AI 解读暂时不可用，请稍后再试');
  }
  if (!json.data) throw new Error('AI 没有返回解读内容，请稍后再试');
  return json.data;
}

export function readingTextOf(data) {
  if (typeof data === 'string') return data;
  if (data && typeof data.text === 'string' && data.text.trim()) return data.text;
  if (data && Array.isArray(data.sections)) {
    return data.sections
      .filter((x) => x && x.text)
      .map((x) => (x.title ? '【' + x.title + '】\n' : '') + x.text)
      .join('\n\n');
  }
  return '';
}
