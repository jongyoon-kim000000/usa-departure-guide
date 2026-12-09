'use strict';
(() => {
  const KEY = 'usa-departure-guide.v1';
  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const record = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const fresh = () => ({checks:{},stay:{},schedule:{...GUIDE.ticketDefaults},contacts:{},itineraryEdits:{},medicines:[],notes:'',prefs:{font:18,dark:false,pin:false,incomplete:false}});
  let state = fresh(), storageOK = true, toastTimer, confirmAction = null;
  function storageWarning(message) { $('#storage-warning').textContent = message; $('#storage-warning').hidden = false; }
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (!record(data)) throw new Error('Invalid saved data');
      for (const key of ['checks','stay','schedule','contacts','itineraryEdits','prefs']) if (record(data[key])) Object.assign(state[key],data[key]);
      if (typeof data.notes === 'string') state.notes = data.notes;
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
    $('#message-dialog').classList.remove('phrase-dialog');$('#dialog-title').textContent=title;$('#dialog-text').textContent=text;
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
    }).join('')+`<section class="card"><h2>실제 숙소 주소</h2><p>숙소 정보에서 입력한 주소를 함께 사용합니다.</p><div id="stay-contact-actions"></div><a href="#stay">숙소 주소 입력·수정</a></section>`;
    document.querySelectorAll('form[data-contact]').forEach(form=>{form.onsubmit=e=>e.preventDefault();form.oninput=e=>{const id=form.dataset.contact;if(!record(state.contacts[id]))state.contacts[id]={};state.contacts[id][e.target.name]=e.target.value;save();$('#call-'+id).innerHTML=state.contacts[id].phone?phoneLink(state.contacts[id].phone):'<p class="muted">전화번호를 입력해 주세요.</p>';};});
  }
  $('#medicine .card').insertAdjacentHTML('beforebegin', `<section class="card"><span class="tag green">병원에 가기 전 준비</span><h2>평소 드시는 약부터 확인하세요</h2><p>약 이름을 모르셔도 괜찮습니다. 현재 복용 중인 <strong>약봉투·약통·기존 처방전</strong>을 모아 병원이나 조제한 약국에 보여 주세요. 알약의 색이나 모양만으로 이름을 정하지 마세요.</p><ol><li>평소 다니는 병원에 전화해 여행용 처방과 영문 서류 발급에 필요한 준비물을 확인합니다.</li><li>신분증, 여권 또는 사본, 실제 여행 일정, 현재 복용약을 가져갑니다.</li><li>출발일부터 한국에 돌아오는 날까지 필요한 약과 지연에 대비할 여유분을 의사와 상의합니다. 실제 처방 일수는 진료 후 결정됩니다.</li><li>영문 처방전 또는 영문 의사 소견서에 성분명·함량·복용법을 적어 달라고 요청하고, 진단명 등 필요한 항목도 의료진과 확인합니다.</li><li>약국에서 영문 성분명을 확인하고, 이름과 함량을 알 수 있는 원래 약통·상자·라벨을 보관합니다. 소분 포장만 받았다면 약사에게 식별 가능한 포장과 약품 정보를 요청하세요.</li></ol></section><section class="notice important"><h2>병원에 이렇게 말씀하세요</h2><p>“12월 8일부터 24일까지 미국 여행 예정입니다. 지금 먹는 약을 체류 기간에 맞춰 준비하려고 합니다. 여행 기간에 필요한 약 처방이 가능한지, 영문 처방전이나 의사 소견서를 받을 수 있는지 확인해 주세요. 약의 영문 성분명, 함량, 복용법도 부탁드립니다.”</p>${copyButton('12월 8일부터 24일까지 미국 여행 예정입니다. 지금 먹는 약을 체류 기간에 맞춰 준비하려고 합니다. 여행 기간에 필요한 약 처방이 가능한지, 영문 처방전이나 의사 소견서를 받을 수 있는지 확인해 주세요. 약의 영문 성분명, 함량, 복용법도 부탁드립니다.','병원 요청 문구 복사')}<p>실제 체류 기간에 맞춰 말씀하세요. 미국 반입 가능 여부는 약의 성분별로 별도 확인해야 합니다.</p></section>`);
  $('#medicine-list').insertAdjacentHTML('beforebegin','<p class="notice important">약봉투에 적힌 제품명과 함량부터 옮겨 적으세요. 모르는 항목은 병원·약국에 확인한 뒤 입력합니다. 이 목록은 영문 처방전을 대신하지 않으며, 입력 내용은 이 기기 브라우저에만 저장됩니다.</p>');
  $('#medicine').insertAdjacentHTML('beforeend',`<section class="card" style="margin-top:24px"><h2>약과 서류는 기내 가방에</h2><p>분실에 대비해 필요한 복용약과 영문 서류를 기내에 휴대하세요. 냉장·액상·주사제 등은 약사와 항공사에 보관·검색 조건을 확인하세요.</p></section><section class="card"><h2>건강보험은 공단에 따로 확인</h2><p>해외 출국에 따른 급여정지와 보험료 면제·감면은 같은 의미가 아닙니다. 가입 형태, 체류 기간, 국내 피부양자 등에 따라 달라집니다. “출국하면 무조건 보험료 면제”로 생각하지 말고 동행 담당자와 국민건강보험공단에 적용 여부와 필요한 증빙을 확인하세요.</p>${external('https://www.nhis.or.kr/','국민건강보험공단 공식 홈페이지')}<p class="muted">2026.12.02 확인 · ${external('https://www.law.go.kr/lsInfoP.do?joNo=004100&lsId=002813','국민건강보험법 시행령')}</p></section>`);
  function renderMedicines() {
    $('#medicine-list').innerHTML=state.medicines.length?state.medicines.map((m,i)=>`<section class="card" data-medicine="${esc(m.id)}"><h3>복용약 ${i+1}</h3>${fields([['name','약 제품명 · 약봉투에 적힌 이름','text'],['ingredient','영문 성분명 · 약사에게 확인','text'],['strength','1정·1개당 함량 (예: 5mg)','text'],['frequency','하루 복용 횟수','number'],['quantity','준비한 수량 (정·개)','number']],m,'med-'+m.id)}<label class="field"><span>복용 방법 · 수량 단위 · 주의사항</span><textarea name="instructions" maxlength="1000">${esc(m.instructions||'')}</textarea></label><label class="check-row"><input name="prescription" type="checkbox"${m.prescription===true?' checked':''}>영문 처방전 준비 완료</label><button class="danger-button" data-remove-med="${esc(m.id)}">이 복용약 삭제</button></section>`).join(''):'<div class="card"><p>아직 등록한 복용약이 없습니다.<br>약봉투·약통을 확인한 뒤 아래 버튼으로 추가하세요.</p></div>';
    $('#medicine-list').querySelectorAll('input[type=number]').forEach(el=>{el.min=0;el.max=99999;el.step=1;});
  }
  // 공항 직원에게 보여 줄 약 목록(영문 라벨). 사용자가 '복용약 준비'에 적은 값만 쓰고 지어내지 않는다.
  function renderAirportMeds() {
    const meds=state.medicines.filter(m=>m.name||m.ingredient);
    $('#airport-med-list').innerHTML=meds.length?`<ul>${meds.map(m=>`<li><strong>${esc(m.name||m.ingredient)}</strong>${m.name&&m.ingredient?` · ${esc(m.ingredient)}`:''}${m.strength?` · ${esc(m.strength)}`:''}${m.frequency?` · ${esc(m.frequency)}x per day`:''}${m.quantity?` · qty ${esc(m.quantity)}`:''}</li>`).join('')}</ul>`:'<p lang="ko">아직 입력한 약이 없어요. <a href="#medicine">복용약 준비</a>에서 약 이름부터 적어 두세요.</p>';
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
    $('#place-cards').innerHTML=GUIDE.places.map(p=>`<article class="card photo-card">${photo(p.id,p.ko)}<div class="content"><span class="tag">${esc(p.location)}</span><h2>${p.ko}</h2><p class="english" lang="en">${esc(p.en)}</p><p class="pronunciation">읽기: ${esc(p.pron)}</p><p>${esc(p.desc)}</p><p class="address"${p.address?' lang="en"':''}>${esc(p.address||p.addressNote)}</p><div class="actions">${copyButton(p.en,'영어 이름 복사')}${p.needsConfirmation?'<span>지도는 위치 확인 후 이용하세요.</span>':external(maps(p.address?p.en+' '+p.address:p.mapQuery||p.en),'구글 지도 열기','button')}</div><p class="muted">${p.url?'2026.12.02 확인 · '+external(p.url,'공식 방문 안내'):'2026.12.05 받은 일정표 기준'}${p.id==='sixth'?' · 일정표 외 참고 장소':''}</p></div></article>`).join('');
    const h=GUIDE.hotel;
    $('#hotel-card').innerHTML=`<article class="card photo-card">${photo('hotel',h.ko+'가 입주한 건물')}<div class="content"><span class="tag yellow">일정표에 안내된 호텔 · 현금 결제 예정</span><h2>${h.ko}</h2><p class="english" lang="en">${h.en}</p><p class="address" lang="en">${h.address}</p><p>전화 ${h.phone}</p><div class="actions">${copyButton(h.en,'호텔명 복사')}${copyButton(h.address,'주소 복사')}${phoneLink(h.phone)}${external(maps(h.en+' '+h.address),'구글 지도 열기','button')}</div><p class="muted">2026.12.02 확인 · ${external(h.url,'Hilton 공식 호텔 정보')}</p></div></article>`;
  }
  $('#translator-cards').innerHTML=GUIDE.translators.map(t=>`<article class="card"><span class="tag green">${t.badge}</span><h2>${t.title}</h2><p><strong>${t.subtitle}</strong></p><p>${t.intro}</p><div class="actions">${external(t.android,'갤럭시·안드로이드 설치','button primary')}${external(t.ios,'아이폰 설치','button')}</div><div class="source-links">${external(t.web,'설치 없이 웹 번역 열기')}</div><h3>이 순서대로 해 보세요</h3><ol>${t.steps.map(s=>`<li>${s}</li>`).join('')}</ol><div class="notice important"><strong>인터넷이 없을 때</strong><p>${t.offline}</p></div><div class="source-links">${external(t.help,'공식 오프라인 사용 안내')}${external(t.voice,'공식 음성·대화 사용 안내')}</div></article>`).join('');
  function route(focus=false) {
    const pages=[...document.querySelectorAll('.page')];let [id,part]=(location.hash.slice(1)||'home').split('/');
    if(!pages.some(p=>p.id===id))id='home';
    pages.forEach(p=>p.hidden=p.id!==id);
    if(id==='home')renderLifeHome();
    if(id==='daily')renderDaily();
    if(id==='airport-meds')renderAirportMeds();
    if(id==='study')try{renderStudy();}catch{}
    const nav={daily:'daily',study:'daily',itinerary:'home',life:'life',help:'help',contacts:'help',baggage:'home',checklist:'home',notes:'home',reminder:'home',schedule:'home',translate:'home',archive:'home',entry:'home',medicine:'home','airport-meds':'home',stay:'places'}[id]||id;
    document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    document.title=$('#'+id+' h1').textContent.replace(/\s+/g,' ')+' | 미국 생활 도우미';
    if(focus){$('#settings').hidden=true;$('#settings-toggle').setAttribute('aria-expanded','false');window.scrollTo(0,0);$('#main').focus({preventScroll:true});}
    if(id==='life'&&part){const target=[...document.querySelectorAll('[data-life]')].find(el=>el.dataset.life===part);if(target){target.open=true;target.scrollIntoView();}}
    if(id==='study'&&part==='phone'){$('#phone-help').open=true;$('#phone-help').scrollIntoView();}
  }
  window.addEventListener('hashchange',()=>route(true));
  let dailyChoice=null,dailyStep=0,dailyDefault=0;
  function phraseCard(en,pron,ko) {
    return `<div class="show-officer"><p>${esc(ko)}</p><p class="pronunciation">${esc(pron)}</p><p lang="en"><strong>${esc(en)}</strong></p><div class="actions">${speakBtn(en)}<button type="button" data-show-phrase="${esc(JSON.stringify([en,pron,ko]))}">크게 보여주기</button></div></div>`;
  }
  function renderDaily() {
    const tip=GUIDE.daily[dailyChoice??dailyDefault];
    dailyStep=Math.min(dailyStep,tip.steps.length-1);
    $('#daily-guide').innerHTML=`<h2>${esc(tip.title)}</h2><p>${esc(tip.why)}</p><section class="card"><p id="daily-step-count">${dailyStep+1} / ${tip.steps.length} 단계</p><p id="daily-step" tabindex="-1">${esc(tip.steps[dailyStep])}</p><div class="actions"><button type="button" data-step="-1"${dailyStep===0?' disabled':''}>이전 단계</button><button type="button" data-step="1"${dailyStep===tip.steps.length-1?' disabled':''}>다음 단계</button></div></section><h2>이렇게 말해 보세요</h2>${phraseCard(tip.en,tip.pron,tip.ko)}<a class="button primary wide" href="${tip.href}">${esc(tip.link)}</a>${tip.source?`<p class="muted">확인한 날: 2026-12-09 · ${external(tip.source[0],tip.source[1])}</p>`:''}<p>도움이 필요하면 담당자에게 이 화면을 보여 주세요.</p>`;
    $('#daily-topics').innerHTML=GUIDE.daily.map((t,i)=>`<button type="button" data-daily-topic="${i}"${i===(dailyChoice??dailyDefault)?' aria-current="true"':''}>${esc(t.title)}</button>`).join('');
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-daily-today]')){dailyChoice=null;dailyStep=0;renderDaily();}
    const topic=e.target.closest('[data-daily-topic]');
    if(topic){dailyChoice=Number(topic.dataset.dailyTopic);dailyStep=0;renderDaily();$('#daily-topics').closest('details').open=false;$('#daily-step').focus();}
    const step=e.target.closest('[data-step]');
    if(step){const tip=GUIDE.daily[dailyChoice??dailyDefault];dailyStep=Math.max(0,Math.min(tip.steps.length-1,dailyStep+Number(step.dataset.step)));renderDaily();$('#daily-step').focus();}
    const show=e.target.closest('[data-show-phrase]');
    if(show){const [en,pron,ko]=JSON.parse(show.dataset.showPhrase);dialog('이 화면을 보여 주세요',`${en}\n\n${pron}\n\n${ko}`);$('#message-dialog').classList.add('phrase-dialog');}
  });
  function renderLifeHome() {
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
    const date=`${parts.year}-${parts.month}-${parts.day}`,day=Math.round((Date.parse(date+'T00:00:00Z')-Date.parse('2026-12-08T00:00:00Z'))/86400000);
    dailyDefault=Math.max(0,day-1)%GUIDE.daily.length;
    const tip=GUIDE.daily[dailyDefault];
    $('#daily-card').innerHTML=`<p class="tag">오늘은 이것 하나</p><h2>${esc(tip.title)}</h2><p>${esc(tip.ko)}</p><p class="pronunciation">${esc(tip.pron)}</p><a class="button primary wide" href="#daily" data-daily-today>한 단계씩 해 보기</a>`;
    $('#life-days').textContent=day<0?'미국 생활을 준비해요':day===15?'미국 16일째 · 귀국하는 날':`미국 ${day+1}일째`+(day<15?` · 귀국까지 ${15-day}일`:'');
    const today=GUIDE.itinerary.map((d,i)=>{
      const edit=record(state.itineraryEdits[i])?state.itineraryEdits[i]:{};
      return {date:typeof edit.date==='string'?edit.date:`2026-12-${String(i+8).padStart(2,'0')}`,title:typeof edit.title==='string'?edit.title:d.title,stops:typeof edit.details==='string'?edit.details.split('\n').filter(t=>t.trim()):d.stops.map(s=>s[0])};
    }).filter(d=>d.date===date);
    const card=$('#today-trip');card.hidden=day<0||day>15||!today.length;
    card.innerHTML=card.hidden?'':`<h2>참고 일정 · 확인 필요</h2><p>이전 여행 계획이에요. 오늘 갈 곳은 담당자와 확인하세요.</p>${today.map(d=>`<h3>${esc(d.title)}</h3><ul>${d.stops.slice(0,3).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`).join('')}<a class="button wide" href="#itinerary">자세히</a>`;
    $('#return-card').hidden=day<13||day>15;
  }
  function renderLife() {
    $('#life-phrases').innerHTML=GUIDE.life.map(([id,title,phrases])=>`<details class="card" name="life-situation" data-life="${id}"><summary>${esc(title)}</summary>${id==='pharmacy'?'<p>시브이에스(CVS)·월그린스(Walgreens) 같은 약국에서, 실제 증상에 맞는 문장만 보여 주세요. 약 선택과 복용법은 약사에게 확인하세요.</p>':''}${id==='ride'?'<a class="button wide" href="#stay">목적지로 쓸 숙소 주소</a>':''}${phrases.map(([en,pron,ko])=>phraseCard(en,pron,ko)).join('')}</details>`).join('');
  }
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')renderLifeHome();});
  setInterval(renderLifeHome,60000);
  function renderItinerary() {
    $('#itinerary-cards').innerHTML=GUIDE.itinerary.map((day,i)=>{
      const original={date:`2026-12-${String(i+8).padStart(2,'0')}`,title:day.title,details:day.stops.map(([ko,en])=>ko+(en?' ('+en+')':'')).join('\n'),stay:day.stay};
      const edits=record(state.itineraryEdits[i])?state.itineraryEdits[i]:{};
      const current={...original};
      for(const key of Object.keys(original))if(typeof edits[key]==='string')current[key]=edits[key];
      const changed=Object.keys(edits).length>0;
      return `<article class="card" data-day="${i}"><span class="tag" data-day-date>${esc(current.date)}</span> <span class="tag green" data-day-status>${changed?'내가 수정한 일정':'받은 일정표'}</span><h2 data-day-title>${esc(current.title)}</h2><div data-day-details>${changed?`<p style="white-space:pre-wrap">${esc(current.details)}</p>`:`<ul>${day.stops.map(([ko,en,query])=>`<li><strong>${esc(ko)}</strong>${en?`<br><span lang="en">${esc(en)}</span>`:''}${query?`<div>${external(maps(query),'지도 열기')}</div>`:''}</li>`).join('')}</ul>`}</div><p class="muted" data-day-stay>${esc(current.stay)}</p><details><summary>이 일정 수정하기</summary><form data-day-form="${i}">${fields([['date','날짜 (미국 현지)','date'],['title','일정 제목','text']],current,'day-'+i)}<label class="field"><span>방문 장소 · 할 일</span><textarea name="details" rows="6" maxlength="4000">${esc(current.details)}</textarea></label><label class="field"><span>이동 · 숙소</span><textarea name="stay" rows="3" maxlength="1000">${esc(current.stay)}</textarea></label><p class="muted" data-day-saved role="status">입력하면 자동 저장됩니다. 항공편 일정은 별도 메뉴에서 수정하세요.</p><button type="button" data-day-done>수정 마치기</button> <button type="button" data-day-reset="${i}">이 날의 원래 일정 복원</button></form></details></article>`;
    }).join('');
  }
  $('#itinerary-cards').addEventListener('submit',e=>e.preventDefault());
  $('#itinerary-cards').addEventListener('input',e=>{
    const form=e.target.closest('[data-day-form]');if(!form||!['date','title','details','stay'].includes(e.target.name))return;
    const card=form.closest('[data-day]');
    const edit=Object.fromEntries(new FormData(form));state.itineraryEdits[form.dataset.dayForm]=edit;save();
    card.querySelector('[data-day-date]').textContent=edit.date;
    card.querySelector('[data-day-title]').textContent=edit.title;
    card.querySelector('[data-day-details]').textContent=edit.details;
    card.querySelector('[data-day-details]').style.whiteSpace='pre-wrap';
    card.querySelector('[data-day-stay]').textContent=edit.stay;
    card.querySelector('[data-day-status]').textContent='내가 수정한 일정';
    card.querySelector('[data-day-saved]').textContent=storageOK?'이 기기에 저장했습니다.':'저장 실패 · 화면을 닫기 전에 내용을 복사해 주세요.';
  });
  $('#itinerary-cards').addEventListener('click',e=>{
    const done=e.target.closest('[data-day-done]');if(done){const detail=done.closest('details');detail.open=false;detail.querySelector('summary').focus();}
    const reset=e.target.closest('[data-day-reset]');if(reset)dialog('이 날의 원래 일정으로 되돌릴까요?','이 날에 수정한 내용만 지웁니다. 다른 날짜와 메모는 그대로 남습니다.',()=>{delete state.itineraryEdits[reset.dataset.dayReset];save();renderItinerary();toast('이 날의 원래 일정을 복원했습니다.');});
  });
  function renderTrip() {
    renderItinerary();
    $('#flight-cards').innerHTML=`<section class="card"><span class="tag">가는 편 · 첨부 항공권 기준</span><h2>12월 8일(화) 18:50</h2><p>인천(ICN) <strong>제1터미널</strong> 출발<br>12월 8일 16:50 댈러스(DFW) 터미널 D 도착</p><p><strong>KE5031 · 실제 운항 아메리칸항공(AA)</strong><br>인천에서는 아메리칸항공 탑승수속 카운터를 이용하세요. 모바일·웹 체크인은 운항 항공사에서 진행합니다.</p></section><section class="card"><span class="tag">오는 편 · 첨부 항공권 기준</span><h2>12월 23일(수) 11:05</h2><p>댈러스(DFW) 터미널 D 출발<br><strong>12월 24일(목) 17:35</strong> 인천 제2터미널 도착</p><p>KE0032 · 대한항공 운항</p></section><div class="notice important">각 시간은 해당 공항의 현지 시간입니다. 시간·터미널·수하물 허용량은 변경될 수 있으니 항공사에서 최종 확인하세요. 오전 10시는 비행기 출발 시각이 아닌 준비 완료 시각입니다.</div>`;
    $('#notes-text').value=state.notes;
    $('#notes-status').textContent=storageOK?'입력하면 이 기기에 자동 저장됩니다.':'저장 공간을 사용할 수 없습니다. 메모 복사로 따로 보관하세요.';
    const cal=new URL('https://calendar.google.com/calendar/render');
    cal.search=new URLSearchParams({action:'TEMPLATE',text:'미국 출국 준비 완료',dates:'20261208T010000Z/20261208T011500Z',ctz:'Asia/Seoul',details:'12월 8일(화) 오전 10시까지 여권·복용약·휴대전화·짐 준비 완료. 오후 6시 50분 인천 제1터미널 출발, KE5031(아메리칸항공 운항). 알림을 30분 전과 일정 시작 시간으로 설정해 주세요.'});
    $('#google-calendar').href=cal.href;
  }
  $('#notes-text').addEventListener('input',e=>{state.notes=e.target.value;save();$('#notes-status').textContent=storageOK?'저장되었습니다. 인터넷이 없어도 볼 수 있어요.':'저장 실패 · 메모를 복사해 따로 보관하세요.';});
  $('#copy-notes').onclick=()=>state.notes?copy(state.notes):toast('아직 적은 메모가 없습니다.');
  $('#clear-notes').onclick=()=>dialog('메모를 모두 지울까요?','준비물·일정·복용약은 그대로 남습니다.',()=>{state.notes='';save();$('#notes-text').value='';$('#notes-status').textContent=storageOK?'메모를 지웠습니다.':'이 화면의 메모만 지웠습니다. 저장 공간 확인이 필요합니다.';});
  $('#use-ticket').onclick=()=>dialog('항공권 일정으로 입력할까요?','현재 입력한 항공편·출국일·귀국일을 첨부 항공권 일정으로 바꿉니다. 다른 기록은 유지합니다.',()=>{Object.assign(state.schedule,GUIDE.ticketDefaults);save();$('#schedule-form').innerHTML=fields(GUIDE.scheduleFields,state.schedule,'schedule');updateSchedule();toast('항공권 일정으로 입력했습니다.');});

  let installPrompt;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#install-button').textContent='홈 화면에 앱 추가';});
  $('#install-button').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;return;}dialog('홈 화면에 추가','카카오톡에서 열었다면 메뉴에서 기본 브라우저로 여세요. 아이폰 Safari: 공유 → 홈 화면에 추가. Android Chrome: 메뉴 → 홈 화면에 추가 또는 앱 설치. HTTPS 배포 주소에서 이용할 수 있습니다. 같은 브라우저에서 온라인으로 한 번 열고 오프라인 준비 완료 표시를 확인하세요.');};
  let serviceRegistration, updatePending=false, refreshing=false;
  function workerRequest(worker,type) {
    return new Promise((resolve,reject)=>{if(!worker)return reject(new Error('No active worker'));const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();reject(new Error('Worker timeout'));},10000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data);};worker.postMessage({type},[channel.port2]);});
  }
  function cacheStatus(message) {$('#offline-status').textContent=message;$('#home-offline').textContent=message;}
  async function checkOfflineFiles() {
    const info=await workerRequest(serviceRegistration.active,'CHECK_CACHE');
    if(info.missing?.length)throw new Error('Missing cache files');
    cacheStatus('오프라인 준비 완료 · 일정·사진·메모를 인터넷 없이 볼 수 있어요.');
    $('#cache-detail').textContent=`필수 파일 ${info.count}개 저장 확인 · 버전 ${info.version}. 지도·번역 앱·외부 링크는 인터넷이 필요합니다.`;
  }
  function reloadForUpdate() {
    if(refreshing)return;
    if(document.activeElement?.matches('input,textarea,select')||!storageOK){updatePending=true;toast('새 버전이 준비됐습니다. 입력을 마친 뒤 업데이트를 눌러 주세요.');return;}
    refreshing=true;location.reload();
  }
  if('serviceWorker' in navigator){
    const hadController=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController)reloadForUpdate();});
    navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='REFRESH_GUIDE')reloadForUpdate();});
  }
  async function setupOffline() {
    if(!('serviceWorker' in navigator)||!['https:','http:'].includes(location.protocol)){cacheStatus('파일 실행 모드 · 설치 앱의 오프라인 저장은 배포 주소에서 지원합니다.');return;}
    cacheStatus('오프라인 저장 확인 중…');
    try{
      serviceRegistration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
      let timer;try{await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Cache setup timeout')),25000);})]);}finally{clearTimeout(timer);}
      await checkOfflineFiles();
      if(navigator.onLine)serviceRegistration.update().catch(()=>{});
    }catch{cacheStatus('오프라인 저장 미완료 · 인터넷에 연결하고 다시 확인을 눌러 주세요.');}
  }
  $('#offline-retry').onclick=async()=>{
    if(updatePending){refreshing=true;location.reload();return;}
    if(navigator.storage?.persist){try{await navigator.storage.persist();}catch{}}
    await setupOffline();
  };
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.onLine&&serviceRegistration)serviceRegistration.update().catch(()=>{});});
  // 공지판: notices.json(앱 버전과 별개)을 열 때마다 받아 홈 맨 위 노란 상자로 보여 준다. 오프라인이면 마지막으로 받은 공지를 보여 준다.
  const NOTICE_KEY='usa-departure-guide.notices.v1';
  // tip:true 항목은 날짜 없이 여러 개를 두고, 앱을 열 때마다 하나만 무작위로(직전에 본 것은 피해서) 보여 준다.
  const TIP_KEY='usa-departure-guide.lasttip.v1';let tipPick=null;
  const noticeLink=n=>record(n.link)&&n.link.text&&/^#[\w-]+$/.test(String(n.link.href))?`<a class="button" href="${esc(n.link.href)}">${esc(n.link.text)}</a>`:'';
  function showNotices(list){
    const today=koreaDate(),all=(Array.isArray(list)?list:[]).filter(n=>record(n)&&n.title&&(n.tip||typeof n.date==='string')&&(!n.date||n.date<=today)&&(!n.until||today<=n.until));
    const items=all.filter(n=>!n.tip).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3),tips=all.filter(n=>n.tip);
    if(tips.length){
      if(!tips.some(t=>t.title===tipPick)){
        let last='';try{last=localStorage.getItem(TIP_KEY)||'';}catch{}
        const pool=tips.length>1?tips.filter(t=>t.title!==last):tips;tipPick=pool[Math.floor(Math.random()*pool.length)].title;
        try{localStorage.setItem(TIP_KEY,tipPick);}catch{}
      }
      items.push(tips.find(t=>t.title===tipPick));
    }
    $('#notices').innerHTML=items.map(n=>`<div class="notice important">${n.tip?'<span class="tag">오늘의 준비 팁</span> ':''}<strong>${esc(n.title)}</strong>${n.body?`<p style="white-space:pre-wrap">${esc(n.body)}</p>`:''}${noticeLink(n)}${n.tip?'':`<p class="muted">${esc(n.date)}</p>`}</div>`).join('');
  }
  async function loadNotices(){
    try{showNotices(JSON.parse(localStorage.getItem(NOTICE_KEY)));}catch{}
    if(!navigator.onLine)return;
    try{const res=await fetch('./notices.json',{cache:'no-store'});if(!res.ok)throw new Error('notices '+res.status);const list=await res.json();showNotices(list);try{localStorage.setItem(NOTICE_KEY,JSON.stringify(list));}catch{}}catch{}
  }
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')loadNotices();});
  // 매일 공부: lessons.json(댈러스 시각 기준 하루 7칸)을 받아 홈 카드와 #study 화면에 그린다. 푸시는 worker가 칸 시각에 보낸다.
  let lessons=null;
  const lessonNow=()=>window.__LESSON_NOW__??Date.now(); // 시험이 시각을 바꿔 넣는 자리
  const slotMin=t=>+t.slice(0,2)*60+ +t.slice(3);
  const slotLabel=t=>(+t.slice(0,2)<12?'오전 ':'오후 ')+(+t.slice(0,2)%12||12)+'시';
  const KIND={english:'🗣 영어',phone:'📱 폰 사용법',culture:'🗽 미국 문화'};
  function lessonClock(){
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:lessons.tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(lessonNow()).map(x=>[x.type,x.value]));
    const min=(+p.hour%24)*60+ +p.minute;let idx=-1;lessons.slots.forEach((t,i)=>{if(slotMin(t)<=min)idx=i;});
    return {date:`${p.year}-${p.month}-${p.day}`,min,idx};
  }
  const speakBtn=text=>'speechSynthesis' in window&&typeof SpeechSynthesisUtterance==='function'?`<button type="button" class="button" data-speak="${esc(text)}">🔊 듣기</button>`:'';
  function lessonText(value) {
    let text=String(value??'');
    for(const [en,ko] of Object.entries(GUIDE.readings))text=text.split(en).join(en+' ('+ko+')');
    text=text.replaceAll('호텔 직원','함께 지내는 분').replaceAll('호텔 와이파이','숙소 와이파이').replaceAll('호텔 이름이 보이는 것','담당자가 알려 준 와이파이 이름').replaceAll('호텔 프런트','숙소 담당자');
    return esc(text);
  }
  function lessonHtml(l,time,brief){
    const head=`<span class="tag">${time?esc(time)+' · ':''}${KIND[l.kind]||''}</span><h3>${esc(l.title)}</h3>`;
    if(l.kind==='english'){
      const r=record(l.reply)?l.reply:null;
      return `${head}<p class="study-en" lang="en">${esc(l.en)}</p><p class="study-pron">${esc(l.pron)}</p><p>${esc(l.ko)}</p>${speakBtn(l.en)}${!brief&&r?`<p class="muted">상대가 이렇게 말해요</p><p class="study-en small" lang="en">${esc(r.en)}</p><p>${esc(r.pron)} · ${esc(r.ko)}</p>${speakBtn(r.en)}`:''}${!brief&&l.tip?`<p class="muted">${lessonText(l.tip)}</p>`:''}`;
    }
    if(brief)return `${head}<p><strong>${lessonText(l.body)}</strong></p>`;
    if(l.kind==='phone')return `${head}<p><strong>${lessonText(l.body)}</strong></p><ol>${(Array.isArray(l.steps)?l.steps:[]).map(s=>`<li>${lessonText(s)}</li>`).join('')}</ol>${l.note?`<p class="muted">${lessonText(l.note)}</p>`:''}`;
    return `${head}<p><strong>${lessonText(l.body)}</strong></p><p>${lessonText(l.text)}</p>`;
  }
  function renderStudy(){
    const card=$('#study-card'),cur=$('#study-now'),today=$('#study-today'),past=$('#study-past'),box=$('#study-past-box');
    card.hidden=true;
    if(!lessons){$('#phone-lessons').textContent='폰 사용법을 불러오는 중이에요…';cur.innerHTML='<p class="muted">공부 내용을 불러오는 중이에요…</p>';today.innerHTML=past.innerHTML='';box.hidden=true;return;}
    const {date,min,idx}=lessonClock(),days=record(lessons.days)?lessons.days:{},list=Array.isArray(days[date])?days[date]:[];
    const now=idx>=0?list[idx]:null,next=lessons.slots.find(t=>slotMin(t)>min);
    $('#phone-lessons').innerHTML=Object.values(days).flat().filter(l=>l?.kind==='phone').map(l=>`<details class="card"><summary>${esc(l.title)}</summary>${lessonHtml(l,'')}</details>`).join('');
    card.innerHTML=now?`${lessonHtml(now,'',true)}<a class="button primary wide" href="#study">오늘 공부 모두 보기</a>`:'';card.hidden=!now;
    cur.innerHTML=now?`<div class="card"><strong>지금 공부</strong>${lessonHtml(now,slotLabel(lessons.slots[idx]))}</div>`:`<p class="muted">${next?slotLabel(next)+'에 새 공부를 알려 드려요.':'오늘 공부는 여기까지예요. 내일 또 만나요.'}</p>`;
    today.innerHTML=lessons.slots.map((t,i)=>i===idx||!list[i]?'':i>idx?`<p class="muted">${slotLabel(t)}에 알려 드려요.</p>`:`<div class="card">${lessonHtml(list[i],slotLabel(t))}</div>`).join('')||'<p class="muted">오늘은 공부가 없어요.</p>';
    const old=Object.keys(days).filter(d=>d<date).sort().reverse();
    past.innerHTML=old.map(d=>`<h3>${+d.slice(5,7)}월 ${+d.slice(8)}일</h3>${(Array.isArray(days[d])?days[d]:[]).map((l,i)=>l?`<div class="card">${lessonHtml(l,slotLabel(lessons.slots[i]))}</div>`:'').join('')}`).join('');
    box.hidden=!old.length;
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-speak]');if(!b)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(b.dataset.speak);u.lang='en-US';u.rate=.85;u.onerror=()=>toast('소리가 나오지 않으면 한글 발음을 읽거나 크게 보여주기를 눌러 주세요.');speechSynthesis.speak(u);}catch{toast('한글 발음을 읽거나 크게 보여주기를 눌러 주세요.');}});
  async function loadLessons(){
    try{const res=await fetch('./lessons.json');if(!res.ok)throw new Error('lessons '+res.status);lessons=await res.json();renderStudy();}catch{if(!lessons)$('#study-now').innerHTML='<p class="muted">공부 내용을 불러오지 못했어요. 인터넷에 연결해 주세요.</p>';}
  }
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&lessons)try{renderStudy();}catch{}});
  // 알림 켜기: 버튼을 한 번 누르고 "허용"하면, 새 공지가 올라올 때 폰 알림이 온다(worker/ 참고). PUSH_URL이 비어 있으면 카드는 숨겨 둔다.
  const PUSH_URL='https://usa-guide-push.usa-guide-push.workers.dev';const PUSH_KEY='BE7cGtQHGJ4mnDtSpLSuvCoCd0nOVtGHC6ysJNciaazRqA4Bq48y6aMZrZPCBe-mqjN_33EFGfPoYP7-BpbCT0w';
  const pushCard=$('#push-card'),pushText=$('#push-text'),pushBtn=$('#push-on');
  const pushPost=(path,sub)=>fetch(PUSH_URL+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})});
  const keyBytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  async function setupPush(){
    if(!PUSH_URL||!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return;
    const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if(sub&&Notification.permission==='granted'){if(navigator.onLine)pushPost('/subscribe',sub).catch(()=>{});return;} // 이미 켜짐: 서버 목록만 새로 고침
    pushCard.hidden=false;
    if(Notification.permission==='denied'){pushText.textContent='알림이 막혀 있어요. 폰 설정 > 앱 > 이 앱 > 알림에서 켜 주세요.';pushBtn.hidden=true;}
  }
  pushBtn.onclick=async()=>{
    try{
      if(await Notification.requestPermission()!=='granted')throw new Error('permission');
      const sub=await (await navigator.serviceWorker.ready).pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(PUSH_KEY)});
      const res=await pushPost('/subscribe',sub);if(!res.ok)throw new Error('server '+res.status);
      pushCard.hidden=true;toast('알림이 켜졌어요. 새 소식이 있으면 폰에 알림이 와요.');
    }catch{pushText.textContent=Notification.permission==='denied'?'알림이 막혀 있어요. 폰 설정 > 앱 > 이 앱 > 알림에서 켜 주세요.':'알림을 켜지 못했어요. 인터넷에 연결하고 다시 눌러 주세요.';}
  };

  window.addEventListener('offline',()=>toast('오프라인입니다. 저장된 기본 안내를 이용하세요.'));
  window.addEventListener('online',()=>toast('인터넷에 연결되었습니다.'));
  applyPrefs();renderChecklist();renderContacts();updateStay();updateSchedule();renderMedicines();renderPlaces();renderTrip();renderLife();renderLifeHome();route();setupOffline();loadNotices();loadLessons();setupPush().catch(()=>{});
})();
