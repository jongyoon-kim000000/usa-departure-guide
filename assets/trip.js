'use strict';
// Only travel logistics from the supplied itinerary: no passenger, booking or ticket identifiers.
GUIDE.ticketDefaults={date:'2026-12-08',time:'18:50',airline:'아메리칸항공(AA) 운항 · 대한항공 공동운항',flight:'KE5031',origin:'인천(ICN) 제1터미널',destination:'댈러스 포트워스(DFW) 터미널 D',arrival:'2026-12-08T16:50',returnDate:'2026-12-24'};
GUIDE.itinerary=[
 {date:'12월 8일(화)',title:'댈러스 도착 · 호텔 휴식',stops:[['16:50 댈러스 공항 도착','',''],['호텔 체크인 및 휴식','Hilton Garden Inn Downtown Dallas','Hilton Garden Inn Downtown Dallas 1600 Pacific Avenue']],stay:'우버 이동 · 힐튼 가든 인 다운타운 댈러스 · 현금 결제 예정'},
 {date:'12월 9일(수)',title:'댈러스 도심 둘러보기',stops:[['자이언트 아이볼','Giant Eyeball','Giant Eyeball Dallas'],['댈러스 월드 아쿠아리움','Dallas World Aquarium','Dallas World Aquarium'],['리유니언 타워','Reunion Tower','Reunion Tower Dallas']],stay:'우버 이동 · 동일 호텔'},
 {date:'12월 10일(목)',title:'미술관과 도심 공원',stops:[['댈러스 미술관','Dallas Museum of Art','Dallas Museum of Art'],['클라이드 워렌 파크','Klyde Warren Park','Klyde Warren Park Dallas']],stay:'우버 이동 · 동일 호텔'},
 {date:'12월 11일(금)',title:'호수 · 운하 · 자연 산책',stops:[['배크먼 레이크 파크','Bachman Lake Park','Bachman Lake Park Dallas'],['라스 콜리나스 만달레이 운하 산책로','Mandalay Canal Walk at Las Colinas','Mandalay Canal Walk at Las Colinas Irving'],['코펠 자연공원','Coppell Nature Park','Coppell Nature Park Texas']],stay:'우버 이동 · 동일 호텔'},
 {date:'12월 12일(토)',title:'디어필드 파크',stops:[['디어필드 파크 · 정확한 위치는 담당자 확인','Deerfield Park','']],stay:'우버 이동 · 동일 호텔 · 동명 장소가 있어 주소 미확정'},
 {date:'12월 13일(일)',title:'자유 일정',stops:[['자유 일정 및 스포츠 경기 관람 · 관람 가능 시','','']],stay:'우버 이동 · 동일 호텔'},
 {date:'12월 14일(월)',title:'시더 힐 주립공원',stops:[['시더 힐 주립공원','Cedar Hill State Park','Cedar Hill State Park Texas']],stay:'우버 이동 · 동일 호텔'},
 {date:'12월 15일(화)',title:'캐도 국립초원',stops:[['캐도 국립초원 · 방문 구역 먼저 확인','Caddo National Grassland','Caddo National Grassland Fannin County Texas']],stay:'우버 이동 · 동일 호텔'},
 {date:'12월 16일(수)',title:'캐머런 파크',stops:[['캐머런 파크 · 정확한 위치는 담당자 확인','Cameron Park','']],stay:'우버 이동 · 동일 호텔 · 동명 장소가 있어 주소 미확정'},
 {date:'12월 17일(목)',title:'치카소로 이동',stops:[['댈러스 출발 → 치카소 국립휴양지','Chickasaw National Recreation Area','Chickasaw National Recreation Area Oklahoma'],['치카소 문화센터','Chickasaw Cultural Center','Chickasaw Cultural Center Sulphur Oklahoma']],stay:'우버 이동 · 호텔 이동 · 호텔명 확인 필요 · 현금 결제 예정'},
 {date:'12월 18일(금)',title:'오클라호마시티',stops:[['오클라호마시티로 이동','',''],['센테니얼 랜드 런 기념비','Centennial Land Run Monument','Centennial Land Run Monument Oklahoma City'],['브릭타운 수상택시','Bricktown Water Taxi','Bricktown Water Taxi Oklahoma City']],stay:'우버 이동 · 호텔 이동 · 호텔명 확인 필요 · 현금 결제 예정'},
 {date:'12월 19일(토)',title:'서부의 역사 만나기',stops:[['국립 카우보이·서부 문화유산 박물관','National Cowboy & Western Heritage Museum','National Cowboy and Western Heritage Museum Oklahoma City']],stay:'우버 이동 · 동일 호텔'},
 {date:'12월 20일(일)',title:'톨그래스 프레리 보호구역',stops:[['조셉 H. 윌리엄스 톨그래스 프레리 보호구역','Joseph H. Williams Tallgrass Prairie Preserve','Joseph H. Williams Tallgrass Prairie Preserve Oklahoma']],stay:'우버 이동 · 동일 호텔 · 장거리 이동편과 복귀편을 미리 확인'},
 {date:'12월 21일(월)',title:'댈러스로 돌아오기',stops:[['오클라호마 출발 → 댈러스 복귀 및 휴식','',''],['힐튼 가든 인 다운타운 댈러스','Hilton Garden Inn Downtown Dallas','Hilton Garden Inn Downtown Dallas']],stay:'우버 이동 · 힐튼 가든 인 다운타운 댈러스 · 현금 결제 예정'},
 {date:'12월 22일(화)',title:'자유 일정 · 귀국 준비',stops:[['댈러스 자유 일정 및 귀국 준비','','']],stay:'우버 이동 · 동일 호텔'},
 {date:'12월 23일(수)',title:'귀국편 탑승',stops:[['호텔 체크아웃 → 댈러스 공항 이동','',''],['11:05 댈러스 출발 · KE0032','','']],stay:'우버 이동 · 12월 24일(목) 17:35 한국 도착'}
];
const addedPlaces=[
 ['eye','자이언트 아이볼','Giant Eyeball','자이언트 아이볼','댈러스 일정','Giant Eyeball Dallas'],
 ['reunion','리유니언 타워','Reunion Tower','리유니언 타워','댈러스 일정','Reunion Tower Dallas'],
 ['klyde','클라이드 워렌 파크','Klyde Warren Park','클라이드 워렌 파크','댈러스 일정','Klyde Warren Park Dallas'],
 ['bachman','배크먼 레이크 파크','Bachman Lake Park','배크먼 레이크 파크','댈러스 일정','Bachman Lake Park Dallas'],
 ['mandalay','만달레이 운하 산책로','Mandalay Canal Walk at Las Colinas','만달레이 커낼 워크 앳 라스 콜리나스','댈러스 근교 일정','Mandalay Canal Walk at Las Colinas Irving'],
 ['deerfield','디어필드 파크','Deerfield Park','디어필드 파크','도시·주소 확인 필요',''],
 ['cameron','캐머런 파크','Cameron Park','캐머런 파크','도시·주소 확인 필요',''],
 ['cultural','치카소 문화센터','Chickasaw Cultural Center','치카소 컬처럴 센터','오클라호마 일정','Chickasaw Cultural Center Sulphur Oklahoma'],
 ['centennial','센테니얼 랜드 런 기념비','Centennial Land Run Monument','센테니얼 랜드 런 모뉴먼트','오클라호마시티 일정','Centennial Land Run Monument Oklahoma City'],
 ['bricktown','브릭타운 수상택시','Bricktown Water Taxi','브릭타운 워터 택시','오클라호마시티 일정','Bricktown Water Taxi Oklahoma City'],
 ['cowboy','국립 카우보이·서부 문화유산 박물관','National Cowboy & Western Heritage Museum','내셔널 카우보이 앤 웨스턴 헤리티지 뮤지엄','오클라호마시티 일정','National Cowboy and Western Heritage Museum Oklahoma City'],
 ['tallgrass','조셉 H. 윌리엄스 톨그래스 프레리 보호구역','Joseph H. Williams Tallgrass Prairie Preserve','조셉 에이치 윌리엄스 톨그래스 프레리 프리저브','오클라호마 일정','Joseph H. Williams Tallgrass Prairie Preserve Oklahoma']
];
for(const [id,ko,en,pron,location,mapQuery] of addedPlaces)GUIDE.places.push({id,ko,en,pron,location,desc:'받은 여행 일정표에 포함된 방문 예정 장소입니다. 날짜별 순서는 여행 일정에서 확인하세요.',address:'',addressNote:mapQuery?'상세 영문 주소는 지도에서 확인하세요. 지도 버튼은 장소명 검색입니다.':'같은 이름의 장소가 여러 곳입니다. 동행 담당자에게 정확한 도시와 주소를 확인하세요.',mapQuery,needsConfirmation:!mapQuery});
