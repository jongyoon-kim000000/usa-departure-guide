'use strict';
window.GUIDE = {
  checklist: [
    ['documents','필수 서류',['여권','항공권','비자 또는 ESTA 승인서','영문 처방전','현지 담당자 연락처','실제 숙소 주소']],
    ['clothes','의류',['가벼운 일상복','깨끗한 청·면 소재 의류','얇은 외투','긴팔 티셔츠','속옷','양말','편한 신발']],
    ['toiletries','세면도구',['샴푸','바디워시','칫솔','치약','면도기','개인 위생용품']],
    ['electronics','전자기기',['휴대전화','휴대전화 충전기','미국용 110V 변환 플러그','보조배터리','번역 앱','해외 로밍 또는 eSIM']],
    ['money','금전',['달러 현금','해외결제 가능 카드']],
    ['medicine','의약품',['혈압약 등 정기 복용약','개인 상비약','영문 처방전','약품별 복용 방법 확인']]
  ],
  questions: [
    ['What is the purpose of your visit?','방문 목적이 무엇인가요?','회사와 확인한 실제 방문 목적과 입국 자격에 맞게 설명하세요.'],
    ['How long will you stay?','얼마나 머물 예정인가요?','확정된 체류 기간과 귀국 예정일을 준비하세요.'],
    ['Where will you be staying?','어디에서 머무르나요?','참고 호텔이 아닌 실제 숙소의 이름·주소를 보여 주세요.'],
    ['Do you have a return ticket?','귀국 항공권이 있나요?','실제 예약된 귀국편 정보를 확인하세요.'],
    ['Where are you going after Dallas?','댈러스 다음에는 어디로 가나요?','휴스턴으로 가는 실제 이동편과 경로를 확인하세요.'],
    ['Who is your contact in the United States?','미국 현지 연락 담당자는 누구인가요?','담당자 이름과 연락 가능한 번호를 준비하세요.'],
    ['Do you have anything to declare?','신고할 물품이 있나요?','음식·약·면세 초과 물품 등 실제 소지품을 사실대로 설명하세요.']
  ],
  places: [
    {id:'dma',ko:'댈러스 미술관',en:'Dallas Museum of Art',pron:'댈러스 뮤지엄 오브 아트',location:'Dallas, Texas · 댈러스, 텍사스주',desc:'다양한 시대와 지역의 미술 작품을 만나는 미술관입니다. 방문일의 전시와 입장 안내를 확인하세요.',address:'1717 North Harwood Street, Dallas, TX 75201',url:'https://cms.dma.org/visit'},
    {id:'aquarium',ko:'댈러스 월드 아쿠아리움',en:'The Dallas World Aquarium',pron:'더 댈러스 월드 어퀘리엄',location:'Dallas, Texas · 댈러스, 텍사스주',desc:'수중 생물과 열대우림 생태계를 함께 살펴볼 수 있는 도심 관광지입니다.',address:'1801 North Griffin Street, Dallas, TX 75202',url:'https://dwazoo.com/about-dwa/'},
    {id:'sixth',ko:'식스 플로어 박물관',en:'The Sixth Floor Museum at Dealey Plaza',pron:'더 식스스 플로어 뮤지엄 앳 딜리 플라자',location:'Dallas, Texas · 댈러스, 텍사스주',desc:'존 F. 케네디 대통령과 1963년 사건의 역사를 살펴보는 박물관입니다.',address:'411 Elm Street, Dallas, TX 75202',url:'https://www.jfk.org/plan-your-visit/'},
    {id:'coppell',ko:'코펠 자연공원',en:'Coppell Nature Park',pron:'코펠 네이처 파크',location:'Coppell, Texas · 코펠, 텍사스주',desc:'숲과 초원, 개울 주변의 자연을 만날 수 있는 공원입니다. 왜건 휠 파크 단지 안에 있습니다.',address:'367 Freeport Parkway, Coppell, TX 75019',url:'https://www.coppellnaturepark.org/google-map'},
    {id:'cedar',ko:'시더 힐 주립공원',en:'Cedar Hill State Park',pron:'시더 힐 스테이트 파크',location:'Cedar Hill, Texas · 시더 힐, 텍사스주',desc:'조 풀 호수와 산책로, 옛 농장 풍경을 즐기는 주립공원입니다. 날씨에 따른 길 폐쇄와 예약 여부를 확인하세요.',address:'1570 West FM 1382, Cedar Hill, TX 75104',url:'https://tpwd.texas.gov/state-parks/cedar-hill'},
    {id:'caddo',ko:'캐도 국립초원',en:'Caddo National Grassland',pron:'캐도 내셔널 그래슬랜드',location:'Fannin County, Texas · 패닌 카운티, 텍사스주',desc:'여러 구역으로 나뉜 자연 지역입니다. 캐도 레이크 주립공원과는 다른 장소입니다.',address:'',addressNote:'단일 방문 주소 미확정. 방문 구역·입구를 공식 지도에서 먼저 정하세요. 지도 버튼은 장소명 검색입니다.',url:'https://tpwd.texas.gov/huntwild/hunt/wma/find_a_wma/list/?id=4'},
    {id:'chickasaw',ko:'치카소 국립휴양지',en:'Chickasaw National Recreation Area',pron:'치카소 내셔널 레크리에이션 에어리어',location:'Sulphur, Oklahoma · 설퍼, 오클라호마주',desc:'샘과 개울, 호수와 산책로가 있는 휴양지입니다. 아래 주소는 공원 전체가 아닌 Travertine Nature Center 방문 안내소입니다.',address:'1504 NE Perimeter Road, Sulphur, OK 73086',url:'https://www.nps.gov/chic/planyourvisit/travertine-information-and-nature-center.htm'}
  ],
  hotel: {id:'hotel',ko:'힐튼 가든 인 다운타운 댈러스',en:'Hilton Garden Inn Downtown Dallas',address:'1600 Pacific Avenue, Dallas, TX 75201, USA',phone:'+1 214-299-8982',url:'https://www.hilton.com/en/hotels/dalpagi-hilton-garden-inn-downtown-dallas/'},
  stayFields: [['name','숙소 이름','text'],['address','실제 숙소 영문 주소','text'],['phone','숙소 전화번호','tel'],['checkin','체크인 날짜','date'],['checkout','체크아웃 날짜','date']],
  scheduleFields: [['date','출국 날짜 · 한국','date'],['time','출국 시간 · 한국','time'],['airline','항공사','text'],['flight','항공편 번호','text'],['origin','출발 공항','text'],['destination','도착 공항','text'],['arrival','도착 예정 날짜·시간 · 미국 현지','datetime-local'],['host','현지 담당자 이름','text'],['returnDate','귀국 예정일','date']],
  contacts: [['family','한국 가족 연락처'],['company','회사 담당자 연락처'],['local','미국 현지 담당자 연락처'],['insurance','여행자보험 연락처'],['airline','항공사 연락처']],
  phrases: [
    ['Korean interpreter, please.','한국어 통역을 부탁합니다.'],
    ['Could you speak slowly, please?','천천히 말씀해 주시겠어요?'],
    ['Please take me to this address.','이 주소로 데려다주세요.'],
    ['I need medical help.','의료 도움이 필요합니다.'],
    ['Where is the baggage claim?','짐 찾는 곳이 어디인가요?'],
    ['Could you write it down, please?','적어 주시겠어요?']
  ],
  translators: [
    {id:'papago',title:'파파고',subtitle:'한국어로 시작하기 편한 번역 앱',badge:'먼저 연습해 보세요',intro:'글자·음성·사진·대화 번역을 제공합니다. 한 문장씩 말한 뒤 번역 결과를 확인하는 방식으로 사용하세요.',steps:['앱을 열고 언어를 한국어와 영어로 설정합니다.','음성(마이크)을 누르고 짧게 말합니다. 결과를 읽고, 온라인에서는 스피커로 발음을 들을 수 있습니다.','상대방과 이야기할 때는 대화를 선택하고 각 언어의 마이크를 번갈아 누릅니다.','메뉴판은 이미지 기능에서 촬영하거나 사진을 불러옵니다.'],offline:'한국어·영어 언어팩을 미리 다운로드하면 지원 기기에서 오프라인 텍스트·음성 번역이 가능합니다. Android 음성은 추가 언어팩, RAM 4GB 이상·OS 14 이상이 필요합니다. iOS는 RAM 4GB 이상 안내입니다. 오프라인 대화·이미지 번역과 발음 듣기는 지원되지 않습니다. 기기에서 직접 시험하세요.',android:'https://play.google.com/store/apps/details?id=com.naver.labs.translator',ios:'https://apps.apple.com/kr/app/id1147874819',web:'https://papago.naver.com/',help:'https://help.naver.com/service/16448/contents/10663?lang=ko&osType=MOBILE',voice:'https://help.naver.com/service/16448/contents/17092?lang=ko&osType=MOBILE'},
    {id:'google',title:'구글 번역',subtitle:'대화와 카메라 번역을 함께',badge:'함께 준비할 앱',intro:'텍스트·사진·음성을 번역하고, 실시간 번역의 대화 기능으로 서로 다른 언어로 이야기할 수 있습니다. 메뉴 이름과 지원 범위는 기기·앱 버전에 따라 다릅니다.',steps:['한국어와 영어를 선택합니다.','마이크로 한 문장을 말하거나, 실시간 번역 / 대화 메뉴를 엽니다.','대화 모드에서 한 사람씩 말하고 번역 결과를 확인합니다. 이어폰 기능은 지원 여부를 먼저 확인하세요.','안내문은 카메라를 누르고 글자에 화면을 맞춥니다.'],offline:'언어 선택 화면에서 한국어·영어 다운로드가 제공되는지 확인하고 미리 내려받으세요. 다운로드한 언어의 텍스트 번역을 중심으로 대비하세요. 카메라 지원은 기기·언어에 따라 다르며, 오프라인 실시간 음성 통역을 보장하지 않습니다.',android:'https://play.google.com/store/apps/details?id=com.google.android.apps.translate',ios:'https://apps.apple.com/kr/app/id414706506',web:'https://translate.google.com/',help:'https://support.google.com/translate/answer/6142473?hl=ko',voice:'https://support.google.com/translate/answer/6142474?hl=ko'}
  ]
};
