'use strict';

const regions = new Map([
  ['gwanak', {
    name: '관악구', dataKey: 'GWANAK_DATA', populationKey: 'GWANAK_POPULATION',
    projectTools: true, populationUnit: '격자',
    scenarioExample: {
      originIds: ['DONG-D3200163', 'osm-node-4881890753'],
      one: { name: '난향15길 일대', point: [37.4635648, 126.9144407] },
      two: { name: '원신길 일대', point: [37.4607651, 126.9301048] },
    },
    boundarySource: 'https://github.com/southkorea/seoul-maps#sources',
    populationCredit: ['https://www.arcgis.com/home/item.html?id=47b0b8581930411a844f9352e633f8c0', 'SGIS 인구 · 한국에스리'],
    files: [
      'map-data.js?v=facility-dedup', 'place-search-data.js?v=coverage-search',
      'walk-grade-data.js?v=dem-5m-refined', 'population-data.js',
      'grid-walk-access-data.js?v=subway-grid-approaches', 'walk-volume-data.js',
      'recommendation-data.js', 'recommendation.js?v=site-result-status',
      'subway-entrances.js?v=district-stations',
    ],
  }],
  ['adelaide', {
    name: '애들레이드', dataKey: 'ADELAIDE_DATA', populationKey: 'ADELAIDE_POPULATION',
    projectTools: false, populationUnit: '인구구역',
    networks: { foot: 'ADELAIDE_FOOT_NETWORK', bicycle: 'ADELAIDE_BICYCLE_NETWORK' },
    scenarioExample: {
      originIds: ['osm-way-27932512'], // Adelaide Central Markets
      one: { name: 'Light Square', point: [-34.9254001, 138.5936426] },
      two: { name: 'Whitmore Square', point: [-34.9325984, 138.5942119] },
    },
    boundarySource: 'https://www.abs.gov.au/census/find-census-data/community-profiles/2021/LGA40070',
    populationCredit: ['https://www.abs.gov.au/census/guide-census-data/mesh-block-counts/latest-release', '2021 인구 · 호주 통계청'],
    files: ['adelaide/map-data.js?v=split-networks', 'adelaide/population-data.js', 'recommendation.js?v=population'],
  }],
]);

const regionUrl = new URL(location.href);
const requestedRegion = regionUrl.searchParams.get('region');
const regionId = regions.has(requestedRegion) ? requestedRegion : 'gwanak';
const activeRegion = regions.get(regionId);
const regionSelect = document.getElementById('regionSelect');
regionSelect.value = regionId;
regionSelect.addEventListener('change', () => {
  if (regionSelect.value === 'gwanak') regionUrl.searchParams.delete('region');
  else regionUrl.searchParams.set('region', regionSelect.value);
  regionUrl.hash = '';
  location.assign(regionUrl);
});

if (!activeRegion.projectTools) {
  document.title = bilingual(activeRegion.name + ' 15분 생활권', 'Adelaide 15-minute city');
  const labels = {
    regionName: activeRegion.name,
    boundaryLabel: activeRegion.name + ' 경계',
    resetMap: activeRegion.name + ' 전체 보기',
    populationLegendTitle: 'Mesh Block 거주 인구',
    populationLegendYear: '2021년 · 명',
    coverageTitle: '인구구역별 15분 접근성',
    coverageSearchTip: '지도에서 색칠된 인구구역을 눌러도 진단을 볼 수 있어요.',
    coverageDiagnosisTitle: '이 인구구역 진단',
    gridMapLabel: '인구 지도',
    scenarioDemo: '애들레이드 예시 불러오기',
    recommendationNote: '애들레이드 시 전역에서 후보 1은 새로 15분 이내에 도달하는 인구가 가장 많은 곳을, 후보 2는 다른 주민에게도 혜택을 주는 곳을 우선해요. 지도에 표시한 점은 도로망에 연결된 가상 출입구예요.',
    mapDataNote: 'City of Adelaide를 분석합니다. 도로·시설은 OpenStreetMap, 경계·2021년 인구는 호주 통계청(ABS) 자료입니다. 일부 시설은 지도상 위치나 도로에 연결되는 대표 지점으로 계산해요.',
    bikeNote: '자전거 속도는 이동 조건에서 조절해요. 끌고 가는 구간과 도로까지의 연결에는 보행 속도를 적용하며, 경사·신호 대기는 계산하지 않아요.',
  };
  for (const [id, label] of Object.entries(labels)) document.getElementById(id).textContent = label;
  document.getElementById('mapRegion').setAttribute('aria-label', activeRegion.name + ' 생활권 지도');
  for (const id of ['agentToggle', 'walkMap', 'coverageReferences']) {
    document.getElementById(id).hidden = true;
  }
  for (const id of ['placeSearch', 'coverageSearch', 'scenarioOrigin']) {
    document.getElementById(id).placeholder = '시설명·도로명·주소 검색';
  }
}
localizePage();

function loadRegionScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(bilingual('파일을 불러오지 못했습니다: ', 'Could not load: ') + src));
    document.head.append(script);
  });
}

async function startRegion() {
  const files = english ? [...activeRegion.files, 'vendor/koroman.js'] : activeRegion.files;
  await Promise.all(files.map(loadRegionScript));
  await loadRegionScript('app.js?v=population-recommendations');
  // Paint saved roads before starting the optional online basemap.
  requestAnimationFrame(() => setTimeout(async () => {
    try {
      await loadRegionScript('vendor/maplibre-gl.js');
      await loadRegionScript('vendor/leaflet-maplibre-gl.js');
      installBasemap();
    } catch {
      document.getElementById('basemapStatus').hidden = false;
    }
  }, 0));
  await loadRegionScript('share-export.js?v=population-recommendations');
  if (activeRegion.projectTools) {
    await loadRegionScript('agent-config.js').catch(() => {});
    await loadRegionScript('agent.js?v=language');
  }
}

startRegion().catch(error => {
  const status = document.getElementById('mapStatus');
  status.textContent = bilingual(activeRegion.name + ' 지도를 불러오지 못했어요. ',
    `Could not load the ${labelText(activeRegion.name)} map. `) + error.message;
  status.hidden = false;
});
