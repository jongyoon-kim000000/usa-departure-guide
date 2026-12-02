'use strict';
(() => {
  const KEY = 'usa-departure-guide.v1';
  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const record = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const fresh = () => ({checks:{},stay:{},schedule:{},contacts:{},medicines:[],prefs:{font:18,dark:false,pin:false,incomplete:false}});
  let state = fresh(), storageOK = true, toastTimer, confirmAction = null;
  function storageWarning(message) { $('#storage-warning').textContent = message; $('#storage-warning').hidden = false; }
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (!record(data)) throw new Error('Invalid saved data');
      for (const key of ['checks','stay','schedule','contacts','prefs']) if (record(data[key])) Object.assign(state[key],data[key]);
      if (Array.isArray(data.medicines)) state.medicines = data.medicines.filter(record).map((m,i) => ({...m,id:String(m.id || `restored-${i}`)}));
    }
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    storageOK = false;
    storageWarning('저장 공간을 사용할 수 없거나 기존 저장 정보가 손상되었습니다. 기존 데이터는 덮어쓰지 않습니다. 지금 입력한 정보는 이 화면에서만 유지됩니다. 다른 일반 브라우저로 열어 주세요.');
  }
  function save() {
    if (!storageOK) return;
    try {localStorage.setItem(KEY,JSON.stringify(state));}
    catch {storageOK=false;storageWarning('기기에 저장하지 못했습니다. 지금 입력한 정보는 화면에 있지만 종료하면 사라질 수 있습니다. 저장 공간과 브라우저 설정을 확인하세요.');}
  }
  function toast(text) {clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,3200);}
  function dialog(title,text,action=null,copyText='') {
    $('#dialog-title').textContent=title;$('#dialog-text').textContent=text;
    $('#dialog-confirm').hidden=!action;confirmAction=action;
    $('#manual-copy').hidden=!copyText;$('#manual-copy').value=copyText;
    $('#message-dialog').showModal();
    if(copyText){$('#manual-copy').focus();$('#manual-copy').select();}
  }
  $('#dialog-close').onclick=()=>$('#message-dialog').close();
  $('#dialog-confirm').onclick=()=>{if(confirmAction)confirmAction();$('#message-dialog').close();confirmAction=null;};
  async function copy(text) {
    try {if(!navigator.clipboard)throw new Error();await navigator.clipboard.writeText(text);toast('복사했습니다. 필요한 곳에 붙여 넣으세요.');}
    catch {
      const area=document.createElement('textarea');area.value=text;area.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(area);area.select();
      let ok=false;try{ok=document.execCommand('copy');}catch{}area.remove();
      if(ok)toast('복사했습니다.');else dialog('직접 복사해 주세요','아래 글자를 길게 눌러 전체 선택 후 복사하세요.',null,text);
    }
  }
  const external=(url,text,cls='')=>`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
  const maps=(query)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
  const copyButton=(text,label)=>`<button type="button" data-copy="${esc(text)}">${esc(label)}</button>`;
  function phoneLink(phone) {const clean=String(phone).trim().replace(/[\s().-]/g,'');return /^\+?\d{3,18}$/.test(clean)?`<a class="button" href="tel:${clean}">전화 걸기</a>`:'<p class="muted">국가번호와 숫자로 전화번호를 입력하세요.</p>';}
  function addressActions(address) {return address?`<div class="actions">${copyButton(address,'주소 복사')}${external(maps(address),'지도 열기','button')}</div>`:'';}
  function fields(spec,values,prefix) {return spec.map(([name,label,type])=>`<label class="field" for="${prefix}-${name}"><span>${esc(label)}</span><input id="${prefix}-${name}" name="${name}" type="${type}" maxlength="250" value="${esc(typeof values[name]==='string'?values[name]:'')}"${type==='tel'?' placeholder="예: +1 214 555 0123"':''}></label>`).join('');}
  const items=GUIDE.checklist.flatMap(([group,,names])=>names.map((name,i)=>({id:`${group}-${i}`,name})));
  function updateProgress() {
    const count=items.filter(item=>state.checks[item.id]===true).length,total=items.length,pct=Math.round(count/total*100);
    $('#home-count').textContent=`${count} / ${total}개 완료`;$('#list-count').textContent=`${count} / ${total}개 완료`;
    $('#home-percent').textContent=$('#list-percent').textContent=pct+'%';
    for(const id of ['#home-progress','#list-progress']){$(id).max=total;$(id).value=count;}
  }
  function renderChecklist() {
    $('#checklist-groups').innerHTML=GUIDE.checklist.map(([group,title,names])=>{
      const count=names.filter((_,i)=>state.checks[`${group}-${i}`]===true).length;
      const rows=names.map((name,i)=>{const id=`${group}-${i}`,done=state.checks[id]===true;return `<label class="check-row ${done?'done':''}"${state.prefs.incomplete&&done?' hidden':''}><input type="checkbox" data-check="${id}"${done?' checked':''}><span>${esc(name)}</span></label>`;}).join('');
      return `<section class="card checklist-card" data-group="${group}"${state.prefs.incomplete&&count===names.length?' hidden':''}><div class="group-title"><h2>${title}</h2><span>${count} / ${names.length}</span></div>${rows}</section>`;
    }).join('');
    $('#all-done').hidden=!(state.prefs.incomplete&&items.every(x=>state.checks[x.id]===true));
    updateProgress();
  }
  $('#checklist-groups').addEventListener('change',e=>{const id=e.target.dataset.check;if(!id)return;state.checks[id]=e.target.checked;save();renderChecklist();const target=$(`[data-check="${id}"]`);if(target?.closest('label').hidden)$('#incomplete-only').focus({preventScroll:true});else target?.focus({preventScroll:true});});
  $('#incomplete-only').onchange=e=>{state.prefs.incomplete=e.target.checked;save();renderChecklist();};
  $('#reset-checklist').onclick=()=>dialog('체크 표시를 모두 지울까요?','준비물 체크만 초기화합니다. 일정, 숙소, 연락처, 복용약은 그대로 남습니다.',()=>{state.checks={};save();renderChecklist();toast('준비물 체크를 초기화했습니다.');});
  function applyPrefs() {
    state.prefs.font=[18,20,22,24].includes(Number(state.prefs.font))?Number(state.prefs.font):18;
    document.documentElement.style.fontSize=state.prefs.font+'px';
    document.body.classList.toggle('dark',!!state.prefs.dark);document.body.classList.toggle('large',state.prefs.font>18);
    $('#dark-mode').checked=!!state.prefs.dark;$('#pin-important').checked=!!state.prefs.pin;$('#incomplete-only').checked=!!state.prefs.incomplete;
    $('#pinned').hidden=!state.prefs.pin;$('#font-level').textContent=`${state.prefs.font}px`;
    $('#font-down').disabled=state.prefs.font<=18;$('#font-up').disabled=state.prefs.font>=24;
  }
  $('#settings-toggle').onclick=()=>{const hidden=!$('#settings').hidden;$('#settings').hidden=hidden;$('#settings-toggle').setAttribute('aria-expanded',String(!hidden));};
  for(const [id,delta] of [['#font-down',-2],['#font-up',2]])$(id).onclick=()=>{state.prefs.font=Math.min(24,Math.max(18,state.prefs.font+delta));applyPrefs();save();};
  for(const [id,key] of [['#dark-mode','dark'],['#pin-important','pin']])$(id).onchange=e=>{state.prefs[key]=e.target.checked;applyPrefs();save();};
  $('#stay-form').innerHTML=fields(GUIDE.stayFields,state.stay,'stay');
  $('#schedule-form').innerHTML=fields(GUIDE.scheduleFields,state.schedule,'schedule');
  function updateStay() {
    const s=state.stay;
    $('#stay-actions').innerHTML=(s.name?`<div class="actions">${copyButton(s.name,'숙소명 복사')}</div>`:'')+addressActions(s.address)+(s.phone?`<div class="actions">${phoneLink(s.phone)}</div>`:'')+(!s.name&&!s.address?'<p class="muted">실제 숙소가 아직 입력되지 않았습니다.</p>':'')+(s.checkin&&s.checkout&&s.checkout<s.checkin?'<p class="notice danger">체크아웃 날짜가 체크인보다 빠릅니다. 날짜를 확인하세요.</p>':'');
    const contact=$('#stay-contact-actions');if(contact)contact.innerHTML=s.address?`<p class="address">${esc(s.address)}</p>${addressActions(s.address)}`:'<p>실제 숙소 주소가 아직 없습니다.</p>';
  }
  function koreaDate() {const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const part=t=>parts.find(p=>p.type===t).value;return `${part('year')}-${part('month')}-${part('day')}`;}
  function updateSchedule() {
    const s=state.schedule;let label='출국일을 입력해 주세요';
    if(/^\d{4}-\d{2}-\d{2}$/.test(s.date||'')) {const diff=Math.round((Date.parse(s.date+'T00:00:00Z')-Date.parse(koreaDate()+'T00:00:00Z'))/86400000);if(Number.isFinite(diff))label=diff===0?'D-Day · 오늘 출국':diff>0?`D-${diff} · 출국까지 ${diff}일`:`D+${-diff} · 출국일 이후`;}
    $('#dday').textContent=label;
    $('#schedule-summary').innerHTML=`<h2>저장된 일정</h2><dl>${GUIDE.scheduleFields.map(([name,title])=>`<dt>${title}</dt><dd>${esc(s[name]||'아직 입력하지 않았습니다')}</dd>`).join('')}</dl>${s.returnDate&&s.date&&s.returnDate<s.date?'<p class="notice danger">귀국 예정일이 출국일보다 빠릅니다. 확인해 주세요.</p>':''}`;
  }
  document.querySelectorAll('form[data-store]').forEach(form=>{form.onsubmit=e=>e.preventDefault();form.addEventListener('input',e=>{if(!e.target.name)return;state[form.dataset.store][e.target.name]=e.target.value;save();form.dataset.store==='stay'?updateStay():updateSchedule();});});
  function renderContacts() {
    $('#contact-forms').innerHTML=GUIDE.contacts.map(([id,title])=>{
      const c=record(state.contacts[id])?state.contacts[id]:{};
      return `<section class="card"><h2>${title}</h2><form data-contact="${id}">${fields([['name','이름 또는 기관명','text'],['phone','전화번호','tel']],c,'contact-'+id)}</form><div class="actions" id="call-${id}">${c.phone?phoneLink(c.phone):'<p class="muted">전화번호를 입력하면 전화 버튼이 나타납니다.</p>'}</div></section>`;
    }).join('')+`<section class="card"><h2>실제 숙소 주소</h2><p>숙소 정보에서 입력한 주소를 함께 사용합니다.</p><div id="stay-contact-actions"></div><a href="#stay">숙소 주소 입력·수정</a></section><section class="card"><h2>실제 근무지 주소</h2><label class="field"><span>영문 근무지 주소</span><textarea id="work-address" maxlength="500">${esc(state.contacts.workAddress||'')}</textarea></label><div id="work-actions">${addressActions(state.contacts.workAddress)}</div></section>`;
    document.querySelectorAll('form[data-contact]').forEach(form=>{form.onsubmit=e=>e.preventDefault();form.oninput=e=>{const id=form.dataset.contact;if(!record(state.contacts[id]))state.contacts[id]={};state.contacts[id][e.target.name]=e.target.value;save();$('#call-'+id).innerHTML=state.contacts[id].phone?phoneLink(state.contacts[id].phone):'<p class="muted">전화번호를 입력해 주세요.</p>';};});
    $('#work-address').oninput=e=>{state.contacts.workAddress=e.target.value;save();$('#work-actions').innerHTML=addressActions(e.target.value);};
  }
  $('#medicine .card').insertAdjacentHTML('beforebegin', `<section class="card"><span class="tag green">병원에 가기 전 준비</span><h2>평소 드시는 약부터 확인하세요</h2><p>약 이름을 모르셔도 괜찮습니다. 현재 복용 중인 <strong>약봉투·약통·기존 처방전</strong>을 모아 병원이나 조제한 약국에 보여 주세요. 알약의 색이나 모양만으로 이름을 정하지 마세요.</p><ol><li>평소 다니는 병원에 전화해 장기 출장용 처방과 영문 서류 발급에 필요한 준비물을 확인합니다.</li><li>신분증, 여권 또는 사본, 실제 출장 일정, 현재 복용약을 가져갑니다.</li><li>약 3개월 체류라면 필요한 처방 일수를 의사와 상의합니다. 3개월은 정확히 90일과 같지 않을 수 있으며, 실제 처방 가능 기간은 진료 후 결정됩니다.</li><li>영문 처방전 또는 영문 의사 소견서에 성분명·함량·복용법을 적어 달라고 요청하고, 진단명 등 필요한 항목도 의료진과 확인합니다.</li><li>약국에서 영문 성분명을 확인하고, 이름과 함량을 알 수 있는 원래 약통·상자·라벨을 보관합니다. 소분 포장만 받았다면 약사에게 식별 가능한 포장과 약품 정보를 요청하세요.</li></ol></section><section class="notice important"><h2>병원에 이렇게 말씀하세요</h2><p>“미국 장기 출장 예정입니다. 지금 먹는 약을 체류 기간에 맞춰 준비하려고 합니다. 약 3개월분 처방이 가능한지, 영문 처방전이나 의사 소견서를 받을 수 있는지 확인해 주세요. 약의 영문 성분명, 함량, 복용법도 부탁드립니다.”</p>${copyButton('미국 장기 출장 예정입니다. 지금 먹는 약을 체류 기간에 맞춰 준비하려고 합니다. 약 3개월분 처방이 가능한지, 영문 처방전이나 의사 소견서를 받을 수 있는지 확인해 주세요. 약의 영문 성분명, 함량, 복용법도 부탁드립니다.','병원 요청 문구 복사')}<p>실제 체류 기간에 맞춰 말씀하세요. 미국 반입 가능 여부는 약의 성분별로 별도 확인해야 합니다.</p></section>`);
  $('#medicine-list').insertAdjacentHTML('beforebegin','<p class="notice important">약봉투에 적힌 제품명과 함량부터 옮겨 적으세요. 모르는 항목은 병원·약국에 확인한 뒤 입력합니다. 이 목록은 영문 처방전을 대신하지 않으며, 입력 내용은 이 기기 브라우저에만 저장됩니다.</p>');
  $('#medicine').insertAdjacentHTML('beforeend',`<section class="card" style="margin-top:24px"><h2>약과 서류는 기내 가방에</h2><p>분실에 대비해 필요한 복용약과 영문 서류를 기내에 휴대하세요. 냉장·액상·주사제 등은 약사와 항공사에 보관·검색 조건을 확인하세요.</p></section><section class="card"><h2>건강보험은 공단에 따로 확인</h2><p>해외 출국에 따른 급여정지와 보험료 면제·감면은 같은 의미가 아닙니다. 가입 형태, 체류 기간, 해외 업무 여부, 국내 피부양자 등에 따라 달라집니다. “출국하면 무조건 보험료 면제”로 생각하지 말고 회사 담당자와 국민건강보험공단에 적용 여부와 필요한 증빙을 확인하세요.</p>${external('https://www.nhis.or.kr/','국민건강보험공단 공식 홈페이지')}<p class="muted">2026.12.02 확인 · ${external('https://www.law.go.kr/lsInfoP.do?joNo=004100&lsId=002813','국민건강보험법 시행령')}</p></section>`);
  function renderMedicines() {
    $('#medicine-list').innerHTML=state.medicines.length?state.medicines.map((m,i)=>`<section class="card" data-medicine="${esc(m.id)}"><h3>복용약 ${i+1}</h3>${fields([['name','약 제품명 · 약봉투에 적힌 이름','text'],['ingredient','영문 성분명 · 약사에게 확인','text'],['strength','1정·1개당 함량 (예: 5mg)','text'],['frequency','하루 복용 횟수','number'],['quantity','준비한 수량 (정·개)','number']],m,'med-'+m.id)}<label class="field"><span>복용 방법 · 수량 단위 · 주의사항</span><textarea name="instructions" maxlength="1000">${esc(m.instructions||'')}</textarea></label><label class="check-row"><input name="prescription" type="checkbox"${m.prescription===true?' checked':''}>영문 처방전 준비 완료</label><button class="danger-button" data-remove-med="${esc(m.id)}">이 복용약 삭제</button></section>`).join(''):'<div class="card"><p>아직 등록한 복용약이 없습니다.<br>약봉투·약통을 확인한 뒤 아래 버튼으로 추가하세요.</p></div>';
    $('#medicine-list').querySelectorAll('input[type=number]').forEach(el=>{el.min=0;el.max=99999;el.step=1;});
  }
  $('#medicine-list').oninput=e=>{const card=e.target.closest('[data-medicine]');if(!card||!e.target.name)return;const med=state.medicines.find(m=>m.id===card.dataset.medicine);if(!med)return;if(e.target.type==='number'&&!e.target.validity.valid){e.target.setCustomValidity('0 이상의 정수를 입력해 주세요.');e.target.reportValidity();e.target.setCustomValidity('');return;}med[e.target.name]=e.target.type==='checkbox'?e.target.checked:e.target.value;save();};
  $('#add-medicine').onclick=()=>{const id=globalThis.crypto?.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2);state.medicines.push({id,name:'',frequency:'',quantity:'',instructions:'',prescription:false});save();renderMedicines();$(`[data-medicine="${id}"] input`).focus();};
  document.addEventListener('click',e=>{
    const copier=e.target.closest('[data-copy]');if(copier)copy(copier.dataset.copy);
    const remove=e.target.closest('[data-remove-med]');if(remove)dialog('이 복용약을 삭제할까요?','선택한 복용약 기록만 지웁니다.',()=>{state.medicines=state.medicines.filter(m=>m.id!==remove.dataset.removeMed);save();renderMedicines();});
  });
  function photo(id,alt) {
    const img=(window.GUIDE_IMAGES||{})[id];
    if(!img)return `<div class="empty-photo">사진 자료 확인 대기<br><span>${esc(alt)}</span></div>`;
    return `<figure><img class="place-photo" src="assets/images/${esc(img.file)}" alt="${esc(alt)}" loading="lazy" width="800" height="500"><figcaption class="photo-credit">${esc(img.caption||'장소 참고 사진 · 첨부 이미지 아님')}<br>${external(img.page,img.author)} · ${img.licenseUrl?external(img.licenseUrl,img.license):esc(img.license)}<br>표시 크기 조정 · 카드에 맞게 일부 잘림</figcaption></figure>`;
  }
  function renderPlaces() {
    $('#place-cards').innerHTML=GUIDE.places.map(p=>`<article class="card photo-card">${photo(p.id,p.ko)}<div class="content"><span class="tag">${esc(p.location)}</span><h2>${p.ko}</h2><p class="english" lang="en">${p.en}</p><p class="pronunciation">읽기: ${p.pron}</p><p>${p.desc}</p><p class="address"${p.address?' lang="en"':''}>${esc(p.address||p.addressNote)}</p><div class="actions">${copyButton(p.en,'영어 이름 복사')}${external(maps(p.address?p.en+' '+p.address:p.en+' Fannin County Texas'),'구글 지도 열기','button')}</div><p class="muted">2026.12.02 확인 · ${external(p.url,'공식 방문 안내')}</p></div></article>`).join('');
    const h=GUIDE.hotel;
    $('#hotel-card').innerHTML=`<article class="card photo-card">${photo('hotel',h.ko+'가 입주한 건물')}<div class="content"><span class="tag yellow">참고 호텔 · 예약 확인 아님</span><h2>${h.ko}</h2><p class="english" lang="en">${h.en}</p><p class="address" lang="en">${h.address}</p><p>전화 ${h.phone}</p><div class="actions">${copyButton(h.en,'호텔명 복사')}${copyButton(h.address,'주소 복사')}${phoneLink(h.phone)}${external(maps(h.en+' '+h.address),'구글 지도 열기','button')}</div><p class="muted">2026.12.02 확인 · ${external(h.url,'Hilton 공식 호텔 정보')}</p></div></article>`;
  }
  $('#entry-questions').innerHTML=GUIDE.questions.map(([en,ko,hint])=>`<article class="card"><p class="phrase-en" lang="en">${en}</p><h2>${ko}</h2><p>${hint}</p>${copyButton(en,'영어 질문 복사')}</article>`).join('');
  $('#travel-phrases').innerHTML=GUIDE.phrases.map(([en,ko])=>`<article class="card"><p class="phrase-en" lang="en">${en}</p><p>${ko}</p>${copyButton(en,'영어 문장 복사')}</article>`).join('');
  $('#translator-cards').innerHTML=GUIDE.translators.map(t=>`<article class="card"><span class="tag green">${t.badge}</span><h2>${t.title}</h2><p><strong>${t.subtitle}</strong></p><p>${t.intro}</p><div class="actions">${external(t.android,'갤럭시·안드로이드 설치','button primary')}${external(t.ios,'아이폰 설치','button')}</div><div class="source-links">${external(t.web,'설치 없이 웹 번역 열기')}</div><h3>이 순서대로 해 보세요</h3><ol>${t.steps.map(s=>`<li>${s}</li>`).join('')}</ol><div class="notice important"><strong>인터넷이 없을 때</strong><p>${t.offline}</p></div><div class="source-links">${external(t.help,'공식 오프라인 사용 안내')}${external(t.voice,'공식 음성·대화 사용 안내')}</div></article>`).join('');
  function route(focus=false) {
    const pages=[...document.querySelectorAll('.page')];let id=location.hash.slice(1)||'home';
    if(!pages.some(p=>p.id===id))id='home';
    pages.forEach(p=>p.hidden=p.id!==id);
    const nav={company:'home',schedule:'home',translate:'home',entry:'baggage',medicine:'baggage',stay:'places'}[id]||id;
    document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    document.title=$('#'+id+' h1').textContent.replace(/\s+/g,' ')+' | 출국 가이드';
    if(focus){$('#settings').hidden=true;$('#settings-toggle').setAttribute('aria-expanded','false');window.scrollTo(0,0);$('#main').focus({preventScroll:true});}
  }
  window.addEventListener('hashchange',()=>route(true));
  let installPrompt;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#install-button').textContent='홈 화면에 앱 추가';});
  $('#install-button').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;return;}dialog('홈 화면에 추가','카카오톡에서 열었다면 메뉴에서 기본 브라우저로 여세요. 아이폰 Safari: 공유 → 홈 화면에 추가. Android Chrome: 메뉴 → 홈 화면에 추가 또는 앱 설치. HTTPS 배포 주소에서 이용할 수 있습니다. 같은 브라우저에서 온라인으로 한 번 열고 오프라인 준비 완료 표시를 확인하세요.');};
  async function setupOffline() {
    if(!('serviceWorker' in navigator)||!['https:','http:'].includes(location.protocol)){$('#offline-status').textContent='파일 실행: 기본 안내·입력 기능을 사용할 수 있습니다. 홈 화면 추가와 오프라인 재방문은 HTTPS 배포 후 지원됩니다.';return;}
    try{await navigator.serviceWorker.register('./sw.js');let timer;try{await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Offline setup timeout')),20000);})]);}finally{clearTimeout(timer);}$('#offline-status').textContent='오프라인 준비 완료 · 지도·설치 링크·실시간 번역에는 인터넷이 필요합니다.';}
    catch{$('#offline-status').textContent='오프라인 저장 실패 · 인터넷 연결 상태에서 다시 열어 주세요.';}
  }
  window.addEventListener('offline',()=>toast('오프라인입니다. 저장된 기본 안내를 이용하세요.'));
  window.addEventListener('online',()=>toast('인터넷에 연결되었습니다.'));
  applyPrefs();renderChecklist();renderContacts();updateStay();updateSchedule();renderMedicines();renderPlaces();route();setupOffline();
})();
