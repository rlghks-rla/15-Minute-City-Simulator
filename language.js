'use strict';

const english = (() => {
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested === 'en' || requested === 'ko') return requested === 'en';
  try { return localStorage.getItem('p-project-language') === 'en'; }
  catch { return false; }
})();
const numberLocale = english ? 'en-AU' : 'ko-KR';
const bilingual = (korean, translation) => english ? translation : korean;

// The Korean interface is the source for fixed labels. Keep identifiers and input values separate.
const englishLabels = new Map(Object.entries({
  '관악구 15분 생활권 v2': 'Gwanak 15-minute city v2',
  '처음 화면으로 돌아가기': 'Return to the initial view',
  '관악구': 'Gwanak', '애들레이드': 'Adelaide', '15분 생활권': '15-minute city',
  '지역': 'Region', '언어': 'Language', '한국어': 'Korean',
  '이동수단': 'Travel mode', '도보': 'Walk', '자전거': 'Cycle', '지도 기능': 'Analysis',
  '생활권 탐색': 'Explore', '사각지대': 'Access gaps', '개선안 비교': 'Compare sites',
  '검색과 결과': 'Search and results', '출발지 검색': 'Search for a starting point',
  '아파트·시설명이나 주소 검색': 'Apartment, place or address', '검색': 'Search',
  '지도에서 출발지를 찍어도 15분 생활권이 열려요.': 'You can also select a starting point on the map.',
  '검토할 지역 검색': 'Search for a study area', '난향동 예시 불러오기': 'Load Nanhyang-dong example',
  '지도에서 검토할 지점을 고르려면 아래 ‘출발지’를 눌러 주세요.': 'Choose “Start” below to select the study location on the map.',
  '추가할 시설 유형': 'Facility type to add', '후보 추천': 'Recommend sites',
  '후보 1은 검토 지역의 신규 수혜 인구로 비교해요. 후보 2는 다른 주민에게도 혜택을 주는 부지를 우선하고, 그런 곳이 없으면 대체 부지를 찾아요. 후보 간 직선거리 250m 이상을 우선해요.': 'Site 1 prioritises residents who would gain access in the study area. Site 2 prioritises additional residents or identifies an alternative site. Sites at least 250 m apart are preferred.',
  '지도에 지정할 위치': 'Location to place on the map', '출발지': 'Start', '후보 1': 'Site 1', '후보 2': 'Site 2',
  '지도에서 후보 1의 가상 출입구를 찍어 주세요.': 'Select a hypothetical entrance for Site 1 on the map.',
  '후보 지우기': 'Clear sites', '진단할 장소 검색': 'Search for a place to assess',
  '지도에서 거주 격자를 눌러도 진단을 볼 수 있어요.': 'Select a populated cell on the map to see its assessment.',
  '지우기': 'Clear', '진단할 격자': 'Cell to assess', '지도에서 볼 시설 유형': 'Facility type on the map',
  '이동 조건': 'Travel settings', '평지 기준 보행 속도': 'Walking speed on flat ground', '자전거 속도': 'Cycling speed',
  '계단 제외': 'Avoid stairs', '계단 포함': 'Stairs allowed',
  'OpenStreetMap에 등록된 계단을 경로에서 제외해요.': 'This excludes stairs mapped in OpenStreetMap from the route.',
  '기본 속도는 서울시 주행조사(2022) 기준입니다. 끌고 가는 구간과 도로까지의 연결에는 보행 속도를 적용하며, 경사·신호 대기는 별도로 계산하지 않습니다.': 'The default speed comes from Seoul’s 2022 cycling survey. Walking speed applies when dismounting or connecting to the road network. Cycling times omit slope and traffic-signal delays.',
  '도보 15분 내 생활시설': 'Facilities within a 15-minute walk', '계산 중': 'Calculating',
  '시설 유형과 15분 내 도달 가능한 시설 수': 'Facility types and counts within 15 minutes',
  '전체': 'All', '상업': 'Shopping', '의료': 'Health', '교육·보육': 'Education & childcare',
  '문화·여가': 'Culture & recreation', '행정·복지': 'Public & social services',
  '격자별 15분 접근성': '15-minute access by grid cell',
  '주거지 근처 보행망의 대표 지점을 출발점으로 적용했어요. 점선으로 표시한 연결 경로': 'This analysis starts from a representative point on the walking network near the homes. The dashed link is',
  '서울시 도보 네트워크': 'Seoul pedestrian network', '연결로 로드뷰': 'Street view of the link',
  '레이더에서 분야를 누르고 지도에 표시할 시설을 골라 주세요.': 'Select a category in the radar chart, then choose a facility type to map.',
  '진단할 시설 분야': 'Facility categories to assess', '이 격자 진단': 'Cell assessment',
  '대표 서비스 선정 기준': 'How services were selected',
  '장보기·진료·돌봄 등 분야별 대표 서비스를 살펴봐요. 문화·여가는 공원·놀이터, 도서관, 문화시설, 생활체육을 보고 행정·복지에는 경찰시설을 포함해요. 같은 종류의 시설은 여러 곳이 있어도 1종으로 세어요.': 'The assessment covers key services such as groceries, healthcare and childcare. Culture and recreation includes parks, playgrounds, libraries, cultural venues and sports facilities. Public and social services includes police facilities. Each service type is counted once.',
  '선정과 집계에 참고할 자료': 'References for selection and measurement', '서울시 보행일상권 계획': 'Seoul Walkable Neighbourhood Plan',
  '송혜승·엄선용(2021)': 'Song & Eom (2021)', 'Biraghi 외(2025)': 'Biraghi et al. (2025)',
  '시설 추가 전후 비교': 'Before and after adding a facility', '결과 저장과 재현': 'Save and reproduce results',
  '비교표와 분석 조건을 CSV로 저장해요': 'Save the comparison and analysis settings to CSV', 'CSV 저장': 'Export CSV',
  '저장한 CSV의 조건으로 다시 계산해요': 'Recalculate using the settings in a saved CSV', 'CSV 불러오기': 'Import CSV',
  '출발지에서 기존 시설과 각 후보의 가상 출입구까지 걸리는 시간을 비교해요.': 'Compare travel times from the starting point to existing facilities and each proposed entrance.',
  '15분 도달 인구': 'Residents with access within 15 minutes', '후보별 개선 효과 지도': 'Map of gains by proposed site',
  '함께 보기': 'Both sites', '후보 1만': 'Site 1 only', '후보 2만': 'Site 2 only', '후보별 입지 비교': 'Site comparison',
  'OpenStreetMap, P-실무 시설·출입구 조사와 심평원 의료시설 자료를 사용합니다. 출입구와 기준일은 시설 상세에서 확인할 수 있어요.': 'Sources include OpenStreetMap, the course survey of facilities and entrances, and HIRA healthcare records. See facility details for entrances and reference dates.',
  '관악구 생활권 지도': 'Gwanak accessibility map', '출발 지점을 선택할 수 있는 지도': 'Map for selecting a starting point',
  '출발지 선택': 'Choose a starting point', '도보 · 1.4 m/s · 계단 포함': 'Walk · 1.4 m/s · Stairs allowed',
  '배경 지도를 불러올 수 없어 저장된 도로망을 표시합니다.': 'The basemap is unavailable. Showing the saved road network.',
  '지도 레이어': 'Map layers', '일반 지도': 'Base map', '격자 지도': 'Population grid', '보행 통행량': 'Foot traffic',
  '격자 인구 범례': 'Population legend', '100m 격자 인구': 'Population per 100 m cell', '2024년 · 명': '2024 · people',
  '보행 통행량 범례': 'Foot traffic legend', '도로별 보행 통행량': 'Foot traffic by road segment',
  '통신사 자료 · 도보 추정': 'Mobile network data · estimated walking trips', '보행시간 범례': 'Walking time legend',
  '5분 이내': 'Within 5 min', '5–10분': '5–10 min', '10–15분': '10–15 min', '관악구 경계': 'Gwanak boundary',
  '격자 분석 범례': 'Access analysis legend', '관악구 전체 보기': 'Fit Gwanak',
  'AI에게 물어보기': 'Ask AI', '닫기': 'Close', '질문 입력': 'Enter a question',
  '이곳에 질문하세요.': 'Ask a question…', '전송': 'Send', '답변 중지': 'Stop response',
  '지도를 사용하려면 브라우저에서 JavaScript를 켜 주세요.': 'Enable JavaScript in your browser to use the map.',

  '격자': 'grid cell', '인구구역': 'Mesh Block', '애들레이드 경계': 'Adelaide boundary',
  '애들레이드 전체 보기': 'Fit Adelaide', '애들레이드 생활권 지도': 'Adelaide accessibility map',
  'Mesh Block 거주 인구': 'Population by Mesh Block', '2021년 · 명': '2021 · people',
  '인구구역별 15분 접근성': '15-minute access by Mesh Block',
  '지도에서 색칠된 인구구역을 눌러도 진단을 볼 수 있어요.': 'Select a shaded Mesh Block on the map to see its assessment.',
  '이 인구구역 진단': 'Mesh Block assessment', '인구 지도': 'Population map',
  'City of Adelaide를 분석합니다. 도로·시설은 OpenStreetMap, 경계·2021년 인구는 호주 통계청(ABS) 자료입니다. 일부 시설은 지도상 위치나 도로에 연결되는 대표 지점으로 계산해요.': 'Study area: City of Adelaide. Roads and facilities are from OpenStreetMap. The boundary and 2021 population are from the Australian Bureau of Statistics (ABS). Some facilities use their mapped location or a representative link to the road network.',
  '자전거 속도는 이동 조건에서 조절해요. 끌고 가는 구간과 도로까지의 연결에는 보행 속도를 적용하며, 경사·신호 대기는 계산하지 않아요.': 'Adjust cycling speed under Travel settings. Walking speed applies when dismounting or connecting to the road network. Cycling times omit slope and traffic-signal delays.',
  '시설명·도로명·주소 검색': 'Facility, street or address', 'SGIS 인구 · 한국에스리': 'SGIS population · Esri Korea',
  '애들레이드 예시 불러오기': 'Load Adelaide example',
  '애들레이드 시 전역에서 후보 1은 새로 15분 이내에 도달하는 인구가 가장 많은 곳을, 후보 2는 다른 주민에게도 혜택을 주는 곳을 우선해요. 지도에 표시한 점은 도로망에 연결된 가상 출입구예요.': 'Across the City of Adelaide, Site 1 maximises the number of residents gaining access within 15 minutes. Site 2 prioritises residents Site 1 does not serve. The points are proposed entrances connected to the road network.',
  '애들레이드 시의 신규 15분 도달 인구를 계산하는 중이에요.': 'Calculating how many Adelaide residents would gain access within 15 minutes.',
  '검토한 위치에서 새로 15분 안에 도달하는 인구가 확인되지 않았어요.': 'None of the evaluated entrances would give residents new access within 15 minutes.',
  '도로망을 불러오는 중이에요.': 'Loading the route network…',
  '도로망을 불러오지 못했어요. 위치를 다시 선택해 주세요.': 'The route network could not be loaded. Select a location to try again.',
  '후보별 신규 도달 Mesh Block': 'Mesh Blocks newly served by proposed sites',
  '예시에 필요한 출발지 데이터를 찾을 수 없어요.': 'The starting point for the example could not be found.',
  '2021 인구 · 호주 통계청': '2021 population · ABS', '행정 경계': 'Administrative boundary',
  'OpenStreetMap 기여자': 'OpenStreetMap contributors',

  '병원급 진료': 'Hospital care', '공원·놀이터': 'Parks & playgrounds', '공원': 'Park', '놀이터': 'Playground',
  '시장': 'Market', '장보기': 'Groceries', '마트': 'Supermarket', '식료품점': 'Grocery store', '채소·과일가게': 'Fresh produce shop',
  '편의점': 'Convenience store', '의원급 진료': 'Primary care', '의원': 'Medical practice', '의원·클리닉': 'Clinic',
  '치과': 'Dentist', '치과의원': 'Dental clinic', '한의원': 'Korean medicine clinic', '병원': 'Hospital',
  '종합병원': 'General hospital', '상급종합': 'Tertiary hospital', '상급종합병원': 'Tertiary hospital',
  '약국': 'Pharmacy', '보건소·보건지소': 'Public health centres', '보건소': 'Public health centre', '보건지소': 'Branch health centre',
  '학교': 'School', '어린이집·유치원': 'Childcare & kindergarten', '보육시설': 'Childcare centre', '유치원': 'Kindergarten',
  '아동 돌봄': 'Child services', '돌봄시설': 'Care facility', '도서관': 'Library', '문화시설': 'Cultural venue',
  '생활체육': 'Community sports', '체육시설': 'Sports facility', '운동장': 'Sports ground',
  '주민센터·행정기관': 'Community centres & government offices', '주민센터': 'Community centre', '행정기관': 'Government office',
  '복지시설': 'Social services facility', '경찰시설': 'Police facility', '우체국': 'Post office',
  '학원': 'Private academy', '교습소': 'Tutoring centre', '평생교육시설': 'Adult education centre', '요양병원': 'Long-term care hospital',
  '치과병원': 'Dental hospital', '한방병원': 'Korean medicine hospital', '정신병원': 'Psychiatric hospital', '영화관': 'Cinema',
  '공연장': 'Performance venue', '금융기관': 'Financial institution', '음식점': 'Restaurant', '카페': 'Café', '백화점': 'Department store',
  '쇼핑센터': 'Shopping centre', '운동시설': 'Fitness facility', '자연보호공간': 'Nature reserve', '제과점': 'Bakery', '생활용품점': 'Household goods store',
  '세탁소': 'Laundry', '소방시설': 'Fire station', '공공시설': 'Public facility', '주민공동시설': 'Community facility',
  '지하철 출입구': 'Subway entrance', '지도 위치': 'Map location', '아파트 단지': 'Apartment complex', '공동주택': 'Multi-unit housing',
  '지명': 'Locality', '교통시설': 'Transport facility', '지도 장소': 'Mapped place', '상점': 'Shop', '관광·숙박': 'Tourism & accommodation',
  '건물': 'Building', '철도·지하철': 'Rail & subway', '자연 지명': 'Natural feature', '사무시설': 'Office', '역사 장소': 'Historic site',
  '등록 건물': 'Registered building', '도로명주소': 'Street address',
  '기존 입구 기록 · 현재 통행 미확인': 'Recorded entrance · current access unverified', '시설 대표 위치 기준': 'Based on the representative facility location',
  '시설 대표 위치 기준 · 출입구 미확인': 'Representative location · entrance unverified',
  '지도상 시설 위치 기준 · 출입구와 이용 조건 확인 필요': 'Mapped location · confirm the entrance and access conditions',
  'OpenStreetMap 시설 위치 또는 도로망 연결 지점 기준': 'Based on the OpenStreetMap location or a link to the road network',
  'P-실무 수집 자료': 'Course project survey', '건강보험심사평가원 · 2026-09-30 기준': 'Health Insurance Review and Assessment Service · 30 Sep 2026',
  '지도 데이터 파일을 찾을 수 없습니다. 저장한 폴더 전체를 함께 열어 주세요.': 'Map data could not be found. Open the page from the complete saved folder.',
  '관악구 안은 5m 격자, 구 밖은 보정한 AWS 약 30m 표고를 사용해요.': 'Elevation uses a 5 m grid in Gwanak and adjusted AWS elevation data at about 30 m outside the district.',
  '현재 도로망에 맞는 경사 자료가 없어 일정한 보행 속도로 계산해요.': 'Slope data is unavailable for this network. Walking speed is held constant.',
  '1,000명 이상': '1,000+ people', '500–999명': '500–999 people', '100–499명': '100–499 people',
  '1–99명': '1–99 people', '0명': '0 people', '값 없음': 'No data', '인구값 없음': 'Population unavailable',
  '15분 이내': 'Within 15 min', '15분 초과': 'Over 15 min', '새로 15분 이내': 'Newly within 15 min',
  '15분 내 수록 시설 없음': 'No mapped facility within 15 min', '시설 경로 산출 불가': 'Facility route unavailable',
  '도로망 연결 미확인': 'Road connection unverified', '후보 1 신규 도달': 'New access from Site 1',
  '후보 2 신규 도달': 'New access from Site 2', '두 후보 공통': 'New access from either site',
  'CAMUS Lab · 보행 추정 통행': 'CAMUS Lab · estimated walking trips',
  '6,000건 이상': '6,000+ trips', '2,000–5,999건': '2,000–5,999 trips', '500–1,999건': '500–1,999 trips', '1–499건': '1–499 trips',
  '현재': 'Existing', '경로 없음': 'No route', '격자 인구 데이터 파일이 필요해요.': 'Population data is required.',
  '보행 통행량 데이터 파일이 필요해요.': 'Foot traffic data is required.', '1분 미만': 'Under 1 min', '출발': 'Start', '도착': 'End',
  '출입구 조사 기록': 'Entrance survey records', '산출 불가': 'Unavailable',
  '이 조건으로 도달 가능한 수록 시설이 없어요.': 'No mapped facilities are reachable under these settings.',
  '출발 위치를 검색하거나 지도를 클릭해 보세요.': 'Search for a starting point or click the map.',
  '출발 위치를 검색하거나 지도를 클릭해 주세요.': 'Search for a starting point or click the map.',
  '도로 자료 경계에 가까워 일부 도달 구간이 잘릴 수 있어요.': 'Nearby roads beyond the data boundary may be missing from the result.',
  '지도에서 장소를 찾았어요. 이 이동 조건의 진입로가 확인되지 않아, 실제 출입구를 지도에서 찍으면 계산할 수 있어요.': 'The place was found. Select its entrance on the map to calculate a route under these travel settings.',
  '이 위치에서 계단을 피할 수 있는 연결로를 찾지 못했어요. 다른 출발점을 선택해 주세요.': 'No step-free connection was found here. Select another starting point.',
  '수록 시설과 등록된 출입구를 기준으로 계산했어요.': 'The analysis uses mapped facilities and recorded entrances.',
  '일부 시설 유형은 도로망에 연결된 수록 출입구가 없어 도달 여부를 확인하기 어려워요.': 'Access is unknown for facility types without a mapped entrance connected to the road network.',
  '대표 서비스와 지도에서 선택한 시설 유형에 모두 15분 안에 도달할 수 있어요.': 'All key services and the selected facility type are reachable within 15 minutes.',
  '현재 이동 조건으로 수록 시설까지 연결되는 경로를 찾지 못했어요.': 'No route to a mapped facility was found under these settings.',
  '구간은 자전거를 끌고 가는 시간으로 계산해요.': 'This link is timed at walking speed with the bicycle.',
  '구간의 이동시간도 포함해요.': 'The travel time includes this link.',
  '계단 없이 도보망까지 닿는 경로를 확인하지 못했어요. 이 격자의 인구는 접근성 집계에서 제외해요.': 'No step-free link to the walking network was found. This cell is excluded from the access totals.',
  '이 격자에서 도로망까지 통행 가능한 연결 경로를 확인하지 못했어요. 이 격자의 인구는 접근성 집계에서 제외해요.': 'No usable link to the road network was found. This area is excluded from the access totals.',
  '점수는 분야별 대표 서비스 중 15분 안에 도달하는 종류의 비율이에요.': 'The score is the share of key service types reachable within 15 minutes in each category.',
  '격자 인구 데이터 파일을 불러오지 못했어요.': 'Population data could not be loaded.',
  '거주 인구가 확인된 격자가 없어요.': 'No areas with a recorded residential population were found.',
  '대표 위치가 속한 거주 격자 1개': 'One populated area contains the representative location',
  '이 장소와 겹치는 거주 격자를 확인하지 못했어요.': 'No populated cells overlap this place.',
  '이 장소의 대표 위치에서 거주 격자를 확인하지 못했어요.': 'No populated area was found at this place’s representative location.',
  '지도에서 다른 격자를 선택했어요': 'Another area was selected on the map',
  '거주 인구가 확인된 격자를 선택해 주세요.': 'Select an area with a recorded residential population.',
  '도로망 연결 불가': 'No road connection', '후보별 신규 도달 격자': 'Grid cells newly served by proposed sites',
  '지도에서 검토할 지역을 찍거나 시설명·주소를 검색해 주세요.': 'Select a study location on the map or search for a facility or address.',
  '검토할 지점을 현재 도로망에 연결할 수 없어요.': 'The study location could not be connected to the current network.',
  '후보 추천에 필요한 격자 또는 부지 자료를 불러오지 못했어요.': 'Population or parcel data for site recommendations could not be loaded.',
  '이 시설 유형은 도로망에 연결된 기존 시설 자료가 없어 추천을 계산할 수 없어요.': 'Recommendations require an existing facility of this type connected to the network.',
  '검토 지역의 사각지대와 후보 필지를 비교하는 중이에요.': 'Comparing access gaps and proposed parcels in the study area.',
  '필지 자료를 불러오지 못했어요.': 'Parcel data could not be loaded.',
  '면적·용도지역 등 부지 기준을 충족하고 도로망에 연결되는 후보를 찾지 못했어요.': 'No connected site met the area, zoning and other site criteria.',
  '이 출발지의 15분 검토 지역에서 도로망에 연결된 거주 격자를 찾지 못했어요.': 'No populated cells in the 15-minute study area could be connected to the network.',
  '후보를 계산하는 중 문제가 생겼어요. 후보 추천을 다시 눌러 주세요.': 'Could not calculate the sites. Select Recommend sites to try again.',
  '비교 항목': 'Metric', '필지 자료 불러오는 중': 'Loading parcel data', '필지 자료 불러오기 실패': 'Parcel data unavailable',
  '수록 필지 없음': 'No parcel on record', '여러 필지에 걸침': 'Overlaps multiple parcels', '신규 15분 도달': 'New access within 15 min',
  '100m 내 통행 최다 구간': 'Busiest recorded segment within 100 m', '통행량 자료 없음': 'No foot traffic data',
  '집계된 구간 없음': 'No counted segment', '필지·지목': 'Parcel and land category', '지목 미확인': 'Land category unknown',
  '후보 위치 재검토': 'Review site location', '필지 도형 면적': 'Mapped parcel area', '용도지역': 'Zoning', '중첩 자료 없음': 'No recorded overlap',
  '도로 필지 접면': 'Road frontage', '도로 필지 자체': 'Road parcel', '확인 불가': 'Unknown', '인접 경계 미확인': 'No frontage confirmed',
  '개발제한구역': 'Greenbelt', '중첩 있음': 'Overlaps', '중첩 없음': 'No overlap', '건축물대장 주용도': 'Primary use on building register',
  '추가 확인 필요': 'Further checks needed', '검토 지역 신규 도달': 'New access in the study area', '해당 후보에서만 신규 도달': 'New access from this site only',
  '답': 'Paddy', '대': 'Building lot', '종교용지': 'Religious site', '전': 'Cropland', '도로': 'Road',
  '묘지': 'Cemetery', '임야': 'Forest land', '잡종지': 'Miscellaneous land', '구거': 'Drainage channel', '학교용지': 'School site',
  '하천': 'Watercourse', '주차장': 'Car park', '주유소용지': 'Fuel station site', '체육용지': 'Sports site', '수도용지': 'Water supply site', '제방': 'Embankment', '철도용지': 'Railway land',
  '제1종일반주거지역': 'Type 1 general residential zone', '제2종일반주거지역': 'Type 2 general residential zone',
  '제2종일반주거지역(7층)': 'Type 2 general residential zone (7 storeys)',
  '제2종일반주거지역(7층이하)': 'Type 2 general residential zone (up to 7 storeys)',
  '제3종일반주거지역': 'Type 3 general residential zone', '준주거지역': 'Semi-residential zone',
  '일반상업지역': 'General commercial zone', '근린상업지역': 'Neighbourhood commercial zone',
  '녹지지역': 'Green space zone', '자연녹지지역': 'Natural green space zone', '준공업지역': 'Semi-industrial zone',
  '단독주택': 'Single-family housing', '제1종근린생활시설': 'Type 1 neighbourhood facility',
  '제2종근린생활시설': 'Type 2 neighbourhood facility', '근린생활시설': 'Neighbourhood facility', '노유자시설': 'Care facility for children or older people',
  '숙박시설': 'Accommodation', '교육연구시설': 'Education and research', '업무시설': 'Office', '자동차관련시설': 'Motor vehicle facility',
  '종교시설': 'Religious facility', '의료시설': 'Healthcare facility', '창고시설': 'Warehouse', '관광휴게시설': 'Tourist rest facility',
  '문화및집회시설': 'Cultural and assembly venue', '판매시설': 'Retail facility', '교육연구및복지시설': 'Education, research and welfare',
  '위험물저장및처리시설': 'Hazardous materials storage and handling', '방송통신시설': 'Broadcasting and telecommunications', '공장': 'Factory',
  '분뇨.쓰레기처리시설': 'Sewage and waste treatment', '위락시설': 'Entertainment venue', '수련시설': 'Training facility',
  '동물및식물관련시설': 'Animal and plant facility', '국방,군사시설': 'Defence facility',
  '출발지를 먼저 검색하거나 지도를 클릭해 주세요.': 'Search for a starting point or select one on the map.',
  '지정 부지 비교': 'Compare selected sites',
  '후보별 인구 효과를 표시했어요. 특정 지점에서 걸리는 시간도 보려면 출발지를 선택해 주세요.': 'The map shows how many residents gain access. Choose a starting point to see travel times as well.',
  '장소는 찾았어요. 현재 이동 조건으로 확인된 진입로가 없어 실제 출입구를 지도에서 선택해 주세요.': 'The place was found. Select its actual entrance on the map to check access under the current settings.',
  '출발지를 현재 이동 조건의 도로망에 연결할 수 없어요. 다른 출발지를 선택해 주세요.': 'This starting point cannot be connected to the current network. Choose another starting point.',
  '이 시설 유형으로 연결되는 기존 경로가 없어요.': 'No existing route to this facility type was found.',
  '가상 출입구에 연결되는 경로가 없어요.': 'No route connects to the proposed entrance.',
  '새 경로 연결': 'New route available', '기존 시설과 같은 시간': 'Same time as the existing facility',
  '수록된 이름이나 주소를 찾지 못했어요.': 'No matching name or address was found.',
  '수록된 장소나 주소를 찾지 못했어요. 지도에서 격자를 직접 선택할 수도 있어요.': 'No matching place or address was found. You can also select an area on the map.',
  '지도에서 새 출발지를 찍어 주세요.': 'Select a new starting point on the map.',
  '수록된 장소를 검색하거나 지도에서 출발지를 직접 선택해 주세요.': 'Search for a mapped place or select a starting point on the map.',
  '난향동 예시에 필요한 출발지 데이터를 찾을 수 없어요.': 'The starting point for the Nanhyang-dong example could not be found.',
  '수록된 시설명이나 주소를 입력하거나 지도에서 위치를 직접 선택해 주세요.': 'Enter a mapped facility name or address, or select a location on the map.',

  '관악구 15분 생활권 · 개선안 비교 결과': 'Gwanak 15-minute city · Site comparison results',
  '저장 시각': 'Saved at', '[분석 조건]': '[Analysis settings]', '검토 지역': 'Study area', '없음': 'None',
  '후보 선정 방식': 'Site selection method', '자동 추천(면적·용도지역·도로 접면 기준 적용)': 'Automatic recommendation (area, zoning and frontage criteria)',
  '자동 추천(신규 15분 도달 인구 기준)': 'Automatic recommendation (new access within 15 minutes)',
  '사용자 지정': 'Manually selected', '생활권 기준': 'Travel time limit', '[데이터 기준]': '[Data sources]',
  '인구': 'Population', '필지·부지': 'Parcels and sites', '지적도 · 도시계획(용도지역) · 건축물대장': 'Cadastre · planning zones · building register',
  '시설': 'Facilities', '집계 제외 인구': 'Population excluded',
  'OpenStreetMap · P-실무 시설·출입구 조사 · 심평원 의료시설 (시설별 기준일은 지도 시설 상세 참고)': 'OpenStreetMap · course survey of facilities and entrances · HIRA healthcare records (see facility details for dates)',
  '[시설 추가 전후 비교]': '[Before and after adding a facility]', '[15분 도달 인구]': '[Residents with access within 15 minutes]',
  '참고': 'Note', '[후보별 입지 비교]': '[Site comparison]', '[재현]': '[Reproduce analysis]', '불러오는 방법': 'How to import',
  '지도 앱의 개선안 비교 탭에서 "CSV 불러오기"로 이 파일을 열면 같은 조건으로 다시 계산돼요.': 'Open this file with Import CSV under Compare sites to reproduce the analysis.',
  '저장된 조건으로 자동 추천을 다시 계산했어요. 저장 당시와 같은 후보가 나왔어요.': 'The saved settings produced the same site recommendations.',
  '자동 추천 결과가 저장 당시와 달라(데이터 변경 가능성) 저장된 후보 위치로 다시 계산했어요.': 'The recommendations changed. The analysis was recalculated with the saved site locations.',
  '저장된 조건과 후보 위치로 다시 계산했어요.': 'Recalculated with the saved settings and site locations.',
  '먼저 검토할 지역을 정해 주세요.': 'Choose a study area first.',
  '분석 링크를 복사했어요. 같은 주소의 지도에서 열면 같은 조건으로 다시 계산돼요.': 'Link copied. Open it in the map to reproduce the analysis.',
  '자동 복사가 막혀 있어요. 주소창의 링크를 직접 복사해 주세요.': 'Automatic copying is unavailable. Copy the address from the browser.',
  '비교할 후보가 없어요. 후보 추천을 누르거나 지도에서 후보를 찍어 주세요.': 'Select Recommend sites or place a site on the map before exporting.',
  'CSV를 만들지 못했어요. 잠시 후 다시 눌러 주세요.': 'Could not create the CSV. Please try again.',
  '결과를 CSV로 저장했어요. 분석 조건·데이터 기준·재현 코드가 함께 들어 있어요.': 'CSV saved with settings, data sources and the reproduction code.',
  '✓ 저장 완료': '✓ Saved', '이 CSV에서 재현 코드를 찾지 못했어요.': 'No reproduction code was found in this CSV.',
  '링크의 분석 조건을 불러왔어요.': 'Loaded analysis settings from the link.',

  '에이전트 API 키가 설정되지 않았어요. dist/agent-config.js 파일에 발급받은 키를 넣어주세요 (agent-config.example.js 참고).': 'The AI assistant needs a Gemini API key in dist/agent-config.js. See agent-config.example.js.',
  '현재 지도 자료에서 답을 확인하지 못했어요. 확인할 시설 유형이나 장소명·주소를 알려주세요.': 'The current map data did not resolve the question. Enter a facility type, place name or address.',
  '근거 데이터를 가져오지 못했어요. 다시 시도해 주세요.': 'Data to verify the answer could not be retrieved. Try again.',
  '답변을 중지했어요.': 'Response stopped.', '응답이 너무 오래 걸려요. 잠시 후 다시 시도해 주세요.': 'The response is taking too long. Try again shortly.',
  '지금 요청이 많아요. 잠시 후 다시 시도해 주세요.': 'Too many requests. Try again shortly.',
  '지금 AI 서버가 혼잡해요. 잠시 후 다시 시도해 주세요.': 'The AI server is busy. Try again shortly.',
  'AI 연결에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.': 'Could not connect to the AI service. Try again shortly.',
  '인터넷 연결을 확인하고 다시 시도해 주세요.': 'Check your internet connection and try again.',
  '오류가 발생했어요. 다시 시도해 주세요.': 'Something went wrong. Try again.',
  '질문 이해 중': 'Reading your question', '답변 정리 중': 'Preparing the answer', '데이터 다시 확인 중': 'Checking the data again',
  '데이터 분석 중': 'Analysing map data', '장소 검색 중': 'Searching for places', '지도에서 검색할 수 있는 장소 확인 중': 'Looking up searchable places',
  '개선이 시급한 격자 찾는 중': 'Finding priority grid cells', '혜택이 부족한 인구 밀집 격자 분석 중': 'Analysing populated cells with access gaps',
  '15분 생활권 진단 중': 'Assessing 15-minute access', '가장 가까운 시설까지 경로 계산 중': 'Calculating a route to the nearest facility',
  '출발지부터 목적지까지 경로 계산 중': 'Calculating the route', '지하철 출입구까지 도보시간 계산 중': 'Calculating walking time to subway entrances',
  '지도에 지하철 출입구 표시 중': 'Showing subway entrances', '분야별 부족도 집계 중': 'Summarising access gaps by category',
  '지도에 후보 표시 중': 'Showing proposed sites', '화면 조작 중': 'Updating the map', '화면 상태 확인 중': 'Checking map settings',
  '후보 부지 찾는 중': 'Finding proposed sites', '두 후보 시나리오 비교 중': 'Comparing the two sites', '후보 부지 계산 중': 'Calculating candidate sites',
  '다른 AI 모델로 다시 시도 중': 'Retrying with another AI model', '다른 AI 모델로 다시 질문 중': 'Asking a different AI model',
  '응답이 늦어 다른 AI 모델로 전환 중': 'Switching AI models after a delayed response',
  '아파트별 대표 격자의 생활시설 접근성 확인 중': 'Checking facility access for the apartment complexes',
  '아파트 대표 격자의 생활시설 접근성 비교 중': 'Comparing facility access for the apartment complexes',
  'PDF로 저장': 'Save as PDF', 'Word로 저장': 'Save as Word',
  '보고서를 만들지 못했어요. 잠시 후 다시 눌러 주세요.': 'Could not create the report. Try again shortly.',
}));

function labelText(text) {
  return english ? (englishLabels.get(text) ?? text) : text;
}

function localizePage() {
  document.documentElement.lang = english ? 'en' : 'ko';
  if (english) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const key = node.data.trim().replace(/\s+/g, ' ');
      const translation = englishLabels.get(key);
      if (translation) node.data = node.data.replace(/\S[\s\S]*\S|\S/u, () => translation);
    }
    for (const node of document.querySelectorAll('[aria-label], [placeholder], [title]')) {
      for (const attribute of ['aria-label', 'placeholder', 'title']) {
        if (node.hasAttribute(attribute)) node.setAttribute(attribute, labelText(node.getAttribute(attribute)));
      }
    }
    document.title = labelText(document.title);
  }

  const select = document.getElementById('languageSelect');
  select.value = english ? 'en' : 'ko';
  select.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', select.value);
    try { localStorage.setItem('p-project-language', select.value); } catch { /* The URL also persists it. */ }
    location.assign(url);
  });
}

function placeText(text) {
  if (!english || typeof text !== 'string' || !/[가-힣]/u.test(text)) return text;
  const translated = labelText(text);
  if (translated !== text || !window.koroman) return translated;
  const withExit = text.replace(/([가-힣]+)역(?:\s*(\d+)번 출구)?/gu,
    (_, station, exit) => `${window.koroman.romanize(station)} Station${exit ? ` Exit ${exit}` : ''}`);
  return withExit.replace(/[가-힣]+/gu, word => {
    const name = labelText(word);
    const romanized = name === word ? window.koroman.romanize(word) : name;
    return romanized.charAt(0).toUpperCase() + romanized.slice(1);
  }).replace(/^([a-z])/u, letter => letter.toUpperCase());
}
