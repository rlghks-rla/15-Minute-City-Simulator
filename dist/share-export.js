'use strict';

/*
 * 결과 저장과 재현 — '개선안 비교' 결과를
 *   1) 링크(재현 코드)로 복사하고,
 *   2) 분석 조건·데이터 기준·집계 제외 인구와 함께 CSV로 저장하고,
 *   3) 그 CSV(또는 링크)를 다시 불러와 같은 조건으로 재계산한다.
 * app.js 다음에 로드되어 app.js의 최상위 바인딩(scenario, state, renderScenario 등)을 그대로 쓴다.
 */

const SHARE_VERSION = 1;
const SHARE_CODE_LABEL = '재현 코드';
const SHARE_CODE_ENGLISH = 'Reproduction code';

function shareStatus(text) {
  const node = byId('shareStatus');
  if (!node) return;
  node.textContent = labelText(text);
  node.hidden = !text;
}

function shareRound(point) {
  return point ? [Number(point[0].toFixed(7)), Number(point[1].toFixed(7))] : null;
}

// 현재 화면의 분석 조건 → 재현에 필요한 최소 정보
function shareSnapshot() {
  if (!scenario.origin && (activeRegion.projectTools || (!scenario.one && !scenario.two))) return null;
  const place = slot => scenario[slot] ? { name: scenario[slot].name, point: shareRound(scenario[slot].point) } : null;
  const auto = !!recommendationReport && recommendationContext === recommendationKey();
  return {
    v: SHARE_VERSION,
    region: regionId,
    origin: scenario.origin ? { name: scenario.origin.name, point: shareRound(scenario.origin.point), gridId: scenario.origin.gridId ?? null } : null,
    type: scenario.type,
    one: place('one'),
    two: place('two'),
    auto, // 자동(또는 AI) 추천 결과면, 불러올 때 같은 추천을 다시 계산한다
    transport: state.transport,
    speed: state.speeds[state.transport],
    footSpeed: state.speeds.foot,
    avoidStairs: state.avoidStairs,
  };
}

function shareEncode(snapshot) {
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function shareDecode(code) {
  const base64 = code.trim().replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '==='.slice((base64.length + 3) % 4));
  const snapshot = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, ch => ch.charCodeAt(0))));
  if (snapshot?.v !== SHARE_VERSION || !(snapshot.origin?.point || (snapshot.region === 'adelaide' && (snapshot.one?.point || snapshot.two?.point)))) {
    throw new Error('지원하지 않는 재현 코드예요.');
  }
  return snapshot;
}

function shareLink(code) {
  return location.href.split('#')[0] + '#s=' + code;
}

async function shareCopyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

// ---- 집계에서 제외된 인구: 도로망에 연결되지 않은 거주 격자 ----
function shareExcludedPopulation() {
  try {
    const model = activeRouting();
    gridAccess ??= window.GridAccess.create(routing, getGridCells(), MAX_TIME, ORIGIN_SNAP_M);
    let population = 0, grids = 0;
    for (const cell of getGridCells()) {
      if (!(cell.population > 0)) continue;
      if (!gridAccess.originFor(model, cell.grid_id)) { population += cell.population; grids++; }
    }
    return { population, grids };
  } catch {
    return null;
  }
}

// ---- 화면에 보이는 결과를 그대로 표로 옮긴다 ----
function shareLeafTexts(element) {
  return [...element.querySelectorAll('*')]
    .filter(node => !node.children.length && node.textContent.trim())
    .map(node => node.textContent.trim());
}

function shareCellText(cell) {
  const parts = [];
  for (const node of cell.childNodes) {
    const text = node.textContent.trim();
    if (text) parts.push(text);
  }
  return parts.join(' / ');
}

function shareCsvValue(value) {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

function shareBuildCsv(snapshot, code) {
  const rows = [];
  const add = (...cells) => rows.push(cells.map(cell => shareCsvValue(labelText(cell))).join(','));
  const typeLabel = SCENARIO_FACILITY_TYPES.get(snapshot.type)?.label ?? snapshot.type;
  const profile = profiles[snapshot.transport];
  const coord = point => point ? point[0] + ', ' + point[1] : '';
  const excluded = shareExcludedPopulation();
  const populationYear = window.GWANAK_POPULATION?.features?.[0]?.properties?.year ?? '';

  add(bilingual(`${activeRegion.name} 15분 생활권 · 개선안 비교 결과`,
    `${labelText(activeRegion.name)} 15-minute city · Site comparison results`));
  add('저장 시각', new Date().toLocaleString(numberLocale));
  add('');
  add('[분석 조건]');
  const origin = snapshot.origin;
  add('검토 지역', origin ? placeText(origin.name) : bilingual('애들레이드 시 전역', 'City of Adelaide'), coord(origin?.point)
    + (origin?.gridId ? bilingual(' · 격자 ', ' · cell ') + placeText(origin.gridId) : ''));
  add('추가할 시설 유형', typeLabel);
  add('후보 1', placeText(snapshot.one?.name) ?? '없음', coord(snapshot.one?.point));
  add('후보 2', placeText(snapshot.two?.name) ?? '없음', coord(snapshot.two?.point));
  const criteria = activeRegion.projectTools ? '자동 추천(면적·용도지역·도로 접면 기준 적용)' : '자동 추천(신규 15분 도달 인구 기준)';
  add('후보 선정 방식', snapshot.auto ? criteria : '사용자 지정');
  add('이동 조건', labelText(profile.name) + ' · ' + snapshot.speed.toFixed(profile.digits) + ' ' + profile.unit
    + ' · ' + labelText(snapshot.avoidStairs ? '계단 제외' : '계단 포함'));
  add('생활권 기준', Math.round(MAX_TIME / 60) + bilingual('분', ' min'));
  add('');
  add('[데이터 기준]');
  if (activeRegion.projectTools) {
    add('인구', bilingual(`SGIS ${populationYear} 총인구 100m 격자 (한국에스리 공개 레이어)`, `SGIS ${populationYear} population in 100 m grid cells (Esri Korea public layer)`));
    add('보행 통행량', bilingual('CAMUS Lab 보행 추정 통행', 'CAMUS Lab estimated walking trips') + (walkVolume ? ' · ' + walkPeriod() : ''));
    add('필지·부지', '지적도 · 도시계획(용도지역) · 건축물대장');
    add('시설', 'OpenStreetMap · P-실무 시설·출입구 조사 · 심평원 의료시설 (시설별 기준일은 지도 시설 상세 참고)');
  } else {
    add('인구', bilingual('호주 통계청 2021년 Mesh Block 거주 인구', 'Australian Bureau of Statistics 2021 Mesh Block population'));
    add('시설', 'OpenStreetMap');
  }
  add('집계 제외 인구', excluded
    ? bilingual(`${people(excluded.population)} (도로망에 연결되지 않은 거주 ${activeRegion.populationUnit} ${excluded.grids.toLocaleString(numberLocale)}곳, 접근성 집계에서 제외)`,
      `${people(excluded.population)} in ${excluded.grids.toLocaleString(numberLocale)} populated ${activeRegion.projectTools ? 'cells' : 'Mesh Blocks'} without a network connection`)
    : '산출 불가');
  add('');

  add('[시설 추가 전후 비교]');
  for (const item of byId('scenarioResults')?.querySelectorAll('li') ?? []) add(...shareLeafTexts(item));
  add('');

  const impact = byId('populationImpact');
  if (impact?.children.length) {
    add('[15분 도달 인구]');
    const terms = [...impact.querySelectorAll('dt')];
    if (terms.length) for (const dt of terms) add(dt.textContent.trim(), dt.nextElementSibling?.textContent.trim() ?? '');
    else add(...shareLeafTexts(impact));
    const note = byId('populationImpactNote')?.textContent.trim();
    if (note) add('참고', note);
    add('');
  }

  const table = byId('candidateComparison')?.querySelector('table');
  if (table) {
    add('[후보별 입지 비교]');
    for (const row of table.rows) add(...[...row.cells].map(shareCellText));
    const note = byId('candidateEvidenceNote')?.textContent.trim();
    if (note) add('참고', note);
    add('');
  }

  add('[재현]');
  add(bilingual(SHARE_CODE_LABEL, SHARE_CODE_ENGLISH), code);
  add('불러오는 방법', '지도 앱의 개선안 비교 탭에서 "CSV 불러오기"로 이 파일을 열면 같은 조건으로 다시 계산돼요.');
  return '﻿' + rows.join('\r\n'); // 엑셀 한글 깨짐 방지(BOM)
}

function shareDownload(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function shareFilename(snapshot) {
  const typeLabel = SCENARIO_FACILITY_TYPES.get(snapshot.type)?.label ?? '시설';
  const safe = text => String(text).replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 30);
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
    + `-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  const title = bilingual(`${activeRegion.name} 개선안 비교`, `${labelText(activeRegion.name)} site comparison`);
  return `${title} ${safe(placeText(snapshot.origin?.name ?? bilingual('시 전역', 'citywide')))} ${safe(labelText(typeLabel))} ${stamp}.csv`;
}

// ---- 불러오기: 조건을 화면에 다시 적용하고 재계산 ----
function shareSamePoint(a, b) {
  return !!a && !!b && Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
}

async function shareApply(snapshot) {
  const transport = Object.hasOwn(profiles, snapshot.transport) ? snapshot.transport : state.transport;
  await loadNetwork(transport);
  if (Number.isFinite(snapshot.footSpeed)) state.speeds.foot = snapshot.footSpeed;
  if (transport !== state.transport) {
    document.querySelector(`[data-transport="${transport}"]`)?.click();
  }
  if (Number.isFinite(snapshot.speed)) {
    state.speeds[state.transport] = snapshot.speed;
    byId('speed').value = snapshot.speed;
  }
  state.avoidStairs = byId('avoidStairs').checked = !!snapshot.avoidStairs;
  showSpeed();

  clearRecommendation();
  if (SCENARIO_FACILITY_TYPES.has(snapshot.type)) scenario.type = byId('scenarioType').value = snapshot.type;
  if (snapshot.origin) {
    const { name, point, gridId } = snapshot.origin;
    const registered = !gridId && searchPlaces.find(place => place.name === name && shareSamePoint(place.point, point));
    scenario.origin = registered || { name, point, ...(gridId ? { gridId } : {}) };
    setPlaceInput('scenarioOrigin', scenario.origin);
  } else {
    scenario.origin = null;
    byId('scenarioOrigin').value = '';
    delete selections.scenarioOrigin;
  }
  scenario.one = scenario.two = null;
  scenario.effect = 'both';
  setScenarioTarget('one');
  setMode('scenario');

  if (snapshot.auto) {
    await recommendCandidates();
    const same = shareSamePoint(scenario.one?.point, snapshot.one?.point)
      && (snapshot.two ? shareSamePoint(scenario.two?.point, snapshot.two.point) : !scenario.two);
    if (same) return '저장된 조건으로 자동 추천을 다시 계산했어요. 저장 당시와 같은 후보가 나왔어요.';
  }
  scenario.one = snapshot.one ? { name: snapshot.one.name, point: snapshot.one.point, fromMap: true } : null;
  scenario.two = snapshot.two ? { name: snapshot.two.name, point: snapshot.two.point, fromMap: true } : null;
  renderScenario(true);
  return snapshot.auto
    ? '자동 추천 결과가 저장 당시와 달라(데이터 변경 가능성) 저장된 후보 위치로 다시 계산했어요.'
    : '저장된 조건과 후보 위치로 다시 계산했어요.';
}

async function shareApplyCode(code, source) {
  try {
    const snapshot = shareDecode(code);
    const savedRegion = snapshot.region ?? 'gwanak';
    if (savedRegion !== regionId) {
      const name = regions.get(savedRegion)?.name;
      if (!name) throw new Error('Unknown region');
      shareStatus(bilingual(`${name}에서 저장한 분석입니다. 상단 지역을 ${name}(으)로 바꾼 다음 다시 불러와 주세요.`,
        `This analysis was saved in ${labelText(name)}. Switch to ${labelText(name)} and import it there.`));
      return;
    }
    const message = await shareApply(snapshot);
    shareStatus(labelText(source) + ' ' + labelText(message));
  } catch (err) {
    console.warn('[share] 재현 실패', err);
    shareStatus(labelText(source) + bilingual(' 재현 코드를 읽지 못했어요. 이 앱에서 저장한 링크나 CSV인지 확인해 주세요.',
      ' The reproduction code could not be read. Check that the link or CSV came from this app.'));
  }
}

function shareSetup() {
  const copyButton = byId('shareLink');
  const exportButton = byId('exportCsv');
  const importButton = byId('importCsv');
  const fileInput = byId('importCsvFile');
  if (!exportButton || !importButton || !fileInput) return;

  // 링크 복사: 사이트를 웹에 올리면 index.html에 id="shareLink" 버튼만 다시 넣으면 동작한다
  copyButton?.addEventListener('click', async () => {
    const snapshot = shareSnapshot();
    if (!snapshot) return shareStatus('먼저 검토할 지역을 정해 주세요.');
    const code = shareEncode(snapshot);
    const link = shareLink(code);
    history.replaceState(null, '', '#s=' + code);
    const copied = await shareCopyText(link);
    shareStatus(copied
      ? '분석 링크를 복사했어요. 같은 주소의 지도에서 열면 같은 조건으로 다시 계산돼요.'
      : '자동 복사가 막혀 있어요. 주소창의 링크를 직접 복사해 주세요.');
  });

  exportButton.addEventListener('click', () => {
    const snapshot = shareSnapshot();
    if (!snapshot) return shareStatus('먼저 검토할 지역을 정해 주세요.');
    if (!snapshot.one && !snapshot.two) return shareStatus('비교할 후보가 없어요. 후보 추천을 누르거나 지도에서 후보를 찍어 주세요.');
    try {
      shareDownload(shareFilename(snapshot), shareBuildCsv(snapshot, shareEncode(snapshot)));
    } catch (error) {
      console.warn('[share] CSV 저장 실패', error);
      return shareStatus('CSV를 만들지 못했어요. 잠시 후 다시 눌러 주세요.');
    }
    shareStatus('결과를 CSV로 저장했어요. 분석 조건·데이터 기준·재현 코드가 함께 들어 있어요.');
    // 저장에 성공하면 3초 동안 버튼을 초록색 '저장 완료'로 바꾼다
    clearTimeout(exportButton.savedTimer);
    exportButton.dataset.label ??= exportButton.textContent;
    exportButton.textContent = labelText('✓ 저장 완료');
    exportButton.classList.add('is-saved');
    exportButton.savedTimer = setTimeout(() => {
      exportButton.classList.remove('is-saved');
      exportButton.textContent = exportButton.dataset.label;
    }, 3000);
  });

  importButton.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    const text = await file.text();
    const rows = text.replace(/^\uFEFF/, '').split(/\r?\n/);
    const row = rows.find(value => [SHARE_CODE_LABEL, SHARE_CODE_ENGLISH].some(label => value.startsWith(label + ',')));
    if (!row) return shareStatus('이 CSV에서 재현 코드를 찾지 못했어요.');
    shareApplyCode(row.slice(row.indexOf(',') + 1).replace(/^"|"$/g, ''),
      bilingual(`"${file.name}"을 불러왔어요.`, `Loaded “${placeText(file.name)}”.`));
  });

  // 링크로 열었으면(#s=...) 바로 재현
  const match = location.hash.match(/^#s=([\w-]+)/);
  if (match) setTimeout(() => shareApplyCode(match[1], '링크의 분석 조건을 불러왔어요.'), 0);
}

shareSetup();
