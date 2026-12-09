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
  contacts: [['family','한국 가족 연락처'],['company','동행 담당자 연락처'],['local','미국 현지 담당자 연락처'],['insurance','여행자보험 연락처'],['airline','항공사 연락처']],
  translators: [
    {id:'papago',title:'파파고',subtitle:'한국어로 시작하기 편한 번역 앱',badge:'먼저 연습해 보세요',intro:'글자·음성·사진·대화 번역을 제공합니다. 한 문장씩 말한 뒤 번역 결과를 확인하는 방식으로 사용하세요.',steps:['앱을 열고 언어를 한국어와 영어로 설정합니다.','음성(마이크)을 누르고 짧게 말합니다. 결과를 읽고, 온라인에서는 스피커로 발음을 들을 수 있습니다.','상대방과 이야기할 때는 대화를 선택하고 각 언어의 마이크를 번갈아 누릅니다.','메뉴판은 이미지 기능에서 촬영하거나 사진을 불러옵니다.'],offline:'한국어·영어 언어팩을 미리 다운로드하면 지원 기기에서 오프라인 텍스트·음성 번역이 가능합니다. Android 음성은 추가 언어팩, RAM 4GB 이상·OS 14 이상이 필요합니다. iOS는 RAM 4GB 이상 안내입니다. 오프라인 대화·이미지 번역과 발음 듣기는 지원되지 않습니다. 기기에서 직접 시험하세요.',android:'https://play.google.com/store/apps/details?id=com.naver.labs.translator',ios:'https://apps.apple.com/kr/app/id1147874819',web:'https://papago.naver.com/',help:'https://help.naver.com/service/16448/contents/10663?lang=ko&osType=MOBILE',voice:'https://help.naver.com/service/16448/contents/17092?lang=ko&osType=MOBILE'},
    {id:'google',title:'구글 번역',subtitle:'대화와 카메라 번역을 함께',badge:'함께 준비할 앱',intro:'텍스트·사진·음성을 번역하고, 실시간 번역의 대화 기능으로 서로 다른 언어로 이야기할 수 있습니다. 메뉴 이름과 지원 범위는 기기·앱 버전에 따라 다릅니다.',steps:['한국어와 영어를 선택합니다.','마이크로 한 문장을 말하거나, 실시간 번역 / 대화 메뉴를 엽니다.','대화 모드에서 한 사람씩 말하고 번역 결과를 확인합니다. 이어폰 기능은 지원 여부를 먼저 확인하세요.','안내문은 카메라를 누르고 글자에 화면을 맞춥니다.'],offline:'언어 선택 화면에서 한국어·영어 다운로드가 제공되는지 확인하고 미리 내려받으세요. 다운로드한 언어의 텍스트 번역을 중심으로 대비하세요. 카메라 지원은 기기·언어에 따라 다르며, 오프라인 실시간 음성 통역을 보장하지 않습니다.',android:'https://play.google.com/store/apps/details?id=com.google.android.apps.translate',ios:'https://apps.apple.com/kr/app/id414706506',web:'https://translate.google.com/',help:'https://support.google.com/translate/answer/6142473?hl=ko',voice:'https://support.google.com/translate/answer/6142474?hl=ko'}
  ]
};

// [상황 키, 표시 이름, [영어, 한글 발음, 뜻] 목록]. 진단이나 정해진 팁 비율은 안내하지 않는다.
GUIDE.life=[
 ['food','식당 · 주문과 계산',[
  ['Could I have this, please?','쿠드 아이 해브 디스, 플리즈?','이것으로 주세요.'],
  ['Could I have the check, please?','쿠드 아이 해브 더 체크, 플리즈?','계산서를 주세요.'],
  ['Is the tip included?','이즈 더 팁 인클루디드?','팁이 포함되어 있나요?'],
  ['Could I have a box for the leftovers?','쿠드 아이 해브 어 박스 포 더 레프트오버즈?','남은 음식을 담을 상자를 주시겠어요?'],
  ['Could I have some water, please?','쿠드 아이 해브 섬 워터, 플리즈?','물 좀 주시겠어요?']
 ]],
 ['shop','마트 · 편의점',[
  ['How much is this?','하우 머치 이즈 디스?','이것은 얼마인가요?'],
  ['Where can I find bottled water?','웨어 캔 아이 파인드 바틀드 워터?','생수는 어디에 있나요?'],
  ['Can I pay by card?','캔 아이 페이 바이 카드?','카드로 계산해도 되나요?'],
  ['Could I have a receipt, please?','쿠드 아이 해브 어 리시트, 플리즈?','영수증을 주세요.']
 ]],
 ['pharmacy','약국 · 증상 말하기',[
  ['Could I speak to a pharmacist?','쿠드 아이 스피크 투 어 파머시스트?','약사와 이야기할 수 있을까요?'],
  ['I have a headache.','아이 해브 어 헤데이크.','머리가 아파요.'],
  ['I have a sore throat.','아이 해브 어 소어 스로트.','목이 아파요.'],
  ['These are the medicines I take.','디즈 아 더 메디슨즈 아이 테이크.','제가 먹는 약들이에요.'],
  ['Can I take this with my other medicines?','캔 아이 테이크 디스 위드 마이 아더 메디슨즈?','이 약을 제가 먹는 다른 약과 함께 먹어도 되나요?']
 ]],
 ['ride','우버 · 택시',[
  ['Please take me to this address.','플리즈 테이크 미 투 디스 어드레스.','이 주소로 데려다주세요.'],
  ['Are you my Uber driver?','아 유 마이 우버 드라이버?','제가 부른 우버 기사님인가요?'],
  ['Could you stop here, please?','쿠드 유 스탑 히어, 플리즈?','여기 세워 주시겠어요?'],
  ['Could you help me with my bag?','쿠드 유 헬프 미 위드 마이 백?','가방 싣는 것을 도와주시겠어요?']
 ]],
 ['hotel','호텔 · 직원에게 부탁',[
  ['Could I have more towels, please?','쿠드 아이 해브 모어 타월즈, 플리즈?','수건을 더 주시겠어요?'],
  ['What is the Wi-Fi password?','왓 이즈 더 와이파이 패스워드?','와이파이 비밀번호가 무엇인가요?'],
  ['Could you clean my room, please?','쿠드 유 클린 마이 룸, 플리즈?','방 청소를 해 주시겠어요?'],
  ['Could I check out later?','쿠드 아이 체크 아웃 레이터?','좀 늦게 방을 비워도 될까요?'],
  ['Could you store my bags, please?','쿠드 유 스토어 마이 백즈, 플리즈?','짐을 맡아 주시겠어요?']
 ]],
 ['directions','길 묻기',[
  ['How do I get to this place?','하우 두 아이 겟 투 디스 플레이스?','이곳에 어떻게 가나요?'],
  ['Could you show me on the map?','쿠드 유 쇼 미 온 더 맵?','지도에서 보여 주시겠어요?'],
  ['Is it within walking distance?','이즈 잇 위딘 워킹 디스턴스?','걸어서 갈 만한 거리인가요?'],
  ['Where is the entrance?','웨어 이즈 디 엔트런스?','입구가 어디인가요?']
 ]],
 ['photo','사진 부탁하기',[
  ['Could you take a photo of us, please?','쿠드 유 테이크 어 포토 오브 어스, 플리즈?','저희 사진을 찍어 주시겠어요?'],
  ['Please press this button.','플리즈 프레스 디스 버튼.','이 버튼을 눌러 주세요.'],
  ['Could you take one more, please?','쿠드 유 테이크 원 모어, 플리즈?','한 장 더 찍어 주시겠어요?'],
  ['Thank you for your help.','땡큐 포 유어 헬프.','도와주셔서 감사합니다.']
 ]],
 ['restroom','화장실',[
  ['Where is the restroom?','웨어 이즈 더 레스트룸?','화장실이 어디인가요?'],
  ['May I use the restroom?','메이 아이 유즈 더 레스트룸?','화장실을 써도 될까요?'],
  ['Do I need a code for the restroom?','두 아이 니드 어 코드 포 더 레스트룸?','화장실에 들어가려면 비밀번호가 필요한가요?'],
  ['Is there another restroom nearby?','이즈 데어 어나더 레스트룸 니어바이?','근처에 다른 화장실이 있나요?']
 ]],
 ['repeat','못 알아들었을 때',[
  ['Could you say that again, slowly?','쿠드 유 세이 댓 어겐, 슬로울리?','천천히 다시 말씀해 주시겠어요?'],
  ['Could you write it down, please?','쿠드 유 라이트 잇 다운, 플리즈?','글로 적어 주시겠어요?'],
  ['I do not speak English well.','아이 두 낫 스피크 잉글리시 웰.','영어를 잘 못해요.'],
  ['May I use my translation app?','메이 아이 유즈 마이 트랜슬레이션 앱?','번역 앱을 써도 될까요?']
 ]]
];

GUIDE.life.unshift(['dorm','기숙사 · 함께 생활하기',[
 ['What time is breakfast?','왓 타임 이즈 브렉퍼스트?','아침 식사는 몇 시인가요?'],
 ['Where can I do my laundry?','웨어 캔 아이 두 마이 론드리?','빨래는 어디에서 하나요?'],
 ['Where should I put the trash?','웨어 슈드 아이 풋 더 트래시?','쓰레기는 어디에 버리나요?'],
 ['Could you show me how to use this?','쿠드 유 쇼 미 하우 투 유즈 디스?','이것을 쓰는 방법을 보여 주시겠어요?'],
 ['Who can I ask for help?','후 캔 아이 애스크 포 헬프?','누구에게 도움을 청하면 될까요?']
]]);
// 알림의 날짜·시간·공부 원본은 유지하고, 생활 안내에서 한 가지씩 반복한다.
GUIDE.daily=[
 {title:'기숙사 주소부터 확인해요',why:'밖에 나갔다가 돌아올 때 보여 줄 주소예요.',steps:['기숙사 담당자에게 영어 주소를 적어 달라고 부탁하세요.','아래 숙소 주소 버튼을 누르세요.','담당자와 함께 현재 기숙사 이름과 주소를 확인해 넣으세요. 예전 호텔 주소라면 그대로 쓰지 마세요.'],en:'Could you write down this address?',pron:'쿠드 유 라이트 다운 디스 어드레스?',ko:'이곳 주소를 적어 주시겠어요?',href:'#stay',link:'숙소 주소 확인하기'},
 {title:'식사 시간을 물어봐요',why:'기숙사마다 식사 장소와 시간이 달라요.',steps:['같이 지내는 분이나 담당자에게 아래 문장을 보여 주세요.','아침 식사 시간과 장소를 확인하세요.','아래 메모장에 시간과 장소를 적어 달라고 부탁하세요.'],en:'What time is breakfast?',pron:'왓 타임 이즈 브렉퍼스트?',ko:'아침 식사는 몇 시인가요?',href:'#notes',link:'메모장 열기'},
 {title:'와이파이를 연결해 봐요',why:'와이파이는 인터넷을 연결하는 방법이에요. 처음에는 담당자와 같이 해 보세요.',steps:['담당자에게 기숙사 와이파이 이름과 비밀번호를 물어보세요.','톱니바퀴 모양의 설정 앱을 누르세요.','연결을 누른 뒤 와이파이를 누르세요.','와이파이를 켜고, 담당자가 알려 준 이름을 누르세요.','비밀번호를 넣고 연결을 누르세요. 화면이 다르면 담당자에게 보여 주세요.'],en:'What is the Wi-Fi password?',pron:'왓 이즈 더 와이파이 패스워드?',ko:'와이파이 비밀번호가 무엇인가요?',href:'#contacts',link:'도움받을 연락처',source:['https://www.samsung.com/us/support/answer/ANS10002546/','삼성전자 연결 안내']},
 {title:'빨래는 처음에 같이 해 봐요',why:'세탁기는 기숙사마다 쓰는 방법이 달라요.',steps:['담당자에게 빨래하는 장소와 이용 가능한 시간을 물어보세요.','세제 넣는 곳과 시작 버튼을 직접 보여 달라고 부탁하세요.','처음 한 번은 옆에서 함께 해 보세요. 모르는 버튼을 여러 번 누르지 않아도 괜찮아요.'],en:'Could you show me how to use this?',pron:'쿠드 유 쇼 미 하우 투 유즈 디스?',ko:'이것을 쓰는 방법을 보여 주시겠어요?',href:'#life/dorm',link:'기숙사에서 할 말'},
 {title:'쓰레기 버리는 곳을 물어봐요',why:'함께 쓰는 공간은 기숙사 안내에 맞추면 돼요.',steps:['담당자에게 아래 문장을 보여 주세요.','음식물과 다른 쓰레기를 어디에 버리는지 확인하세요.','버릴 수 있는 시간과 분리 방법도 물어보세요.'],en:'Where should I put the trash?',pron:'웨어 슈드 아이 풋 더 트래시?',ko:'쓰레기는 어디에 버리나요?',href:'#life/dorm',link:'기숙사에서 할 말'},
 {title:'우버는 차를 확인하고 타요',why:'기사님 말만 듣고 타지 말고, 앱과 실제 차를 함께 확인해요.',steps:['처음에는 동행자와 함께 우버를 부르세요.','앱에 나온 차 번호와 실제 차 번호를 맞춰 보세요.','차 모양과 기사 사진도 맞는지 보세요. 다르면 타지 말고 동행자에게 물어보세요.','맞는 차에 탄 뒤 안전띠를 매세요.'],en:'Please take me to this address.',pron:'플리즈 테이크 미 투 디스 어드레스.',ko:'이 주소로 데려다주세요.',href:'#stay',link:'돌아갈 숙소 주소',source:['https://www.uber.com/us/en/ride/safety/tips/','우버 공식 안전 안내']},
 {title:'계산할 때는 금액부터 봐요',why:'화면이 낯설면 서두르지 않아도 돼요.',steps:['계산서의 총금액을 동행자와 함께 확인하세요.','팁 칸을 모르겠으면 아래 문장을 직원에게 보여 주세요.','직원의 답을 못 알아들으면 동행자나 번역 앱으로 확인한 뒤 결제하세요.'],en:'Is the tip included?',pron:'이즈 더 팁 인클루디드?',ko:'팁이 포함되어 있나요?',href:'#life/food',link:'식당에서 할 말'},
 {title:'모르는 전화는 잠깐 멈춰요',why:'급히 돈이나 비밀번호를 달라는 말을 혼자 판단하지 마세요.',steps:['모르는 사람이 돈이나 문자로 온 인증번호를 달라고 하면 알려 주지 마세요.','전화를 끊고, 문자에 있는 주소도 누르지 마세요.','아래 연락처에서 가족이나 담당자에게 먼저 물어보세요.'],en:'I will check with my family.',pron:'아이 윌 체크 위드 마이 패밀리.',ko:'가족에게 확인해 볼게요.',href:'#contacts',link:'가족·담당자에게 연락',source:['https://consumer.ftc.gov/articles/how-avoid-scam','미국 소비자 보호기관 안내']},
 {title:'짧은 인사부터 해 봐요',why:'긴 문장을 외우지 않아도 돼요. 아침에 한마디만 말해 보세요.',steps:['아침에 같이 지내는 분을 만나면 아래 인사를 해 보세요.','한글 발음을 천천히 읽어 보세요.','상대 말을 못 알아들으면 말하기 화면에서 천천히 말해 달라고 부탁하세요.'],en:'Good morning.',pron:'굿 모닝.',ko:'좋은 아침이에요.',href:'#life/repeat',link:'못 알아들었을 때'}
];
GUIDE.readings={
 'How are you?':'하우 아 유? · 잘 지내세요?', 'Good, thank you.':'굿, 땡큐. · 잘 지내요, 고마워요.',
 'On your left':'온 유어 레프트 · 왼쪽으로 지나갈게요', 'Can I pet your dog?':'캔 아이 펫 유어 도그? · 강아지를 쓰다듬어도 되나요?',
 'Please wait to be seated':'플리즈 웨이트 투 비 시티드 · 자리 안내를 기다려 주세요', 'No ice, please.':'노 아이스, 플리즈. · 얼음은 빼 주세요.',
 'Thank you':'땡큐 · 고맙습니다', 'Sorry':'쏘리 · 미안합니다', 'restroom':'레스트룸 · 화장실',
 'Women':'위민 · 여자', 'Men':'멘 · 남자', 'Happy Holidays':'해피 할러데이즈 · 즐거운 연말 보내세요', 'Merry Christmas':'메리 크리스마스 · 즐거운 성탄절 보내세요',
 'Where to?':'웨어 투? · 어디로 갈까요?', 'Korean':'코리언 · 한국어', 'Uber':'우버 · 차를 부르는 앱'
};
