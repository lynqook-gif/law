(()=>{const c={"title": "법인회계Master", "eyebrow": "PRIVATE SCHOOL ACCOUNTING", "line1": "사립학교 법인회계,", "line2": "수작업 대신 편하게.", "desc": "예산·결산부터 수입·지출까지, 반복되는 회계 업무를 간편하게 처리하세요.", "nav": [["홈", "tab:home"], ["예산 관리", "tab:acc"], ["지출 관리", "tab:sechul"], ["수입 관리", "tab:seip"], ["결산 관리", "tab:settle"], ["이사회", "tab:board"], ["문서등록대장", "tab:docreg"], ["업무편람", "tab:manual"]], "target": "header.app .title-row", "place": "prepend", "site": "law"};document.body.classList.add('desk-layout');const rail=document.createElement('aside');rail.className='desk-rail';rail.setAttribute('aria-label',c.title+' 메뉴');rail.innerHTML='<div class="desk-brand">교행<span>e</span></div><div class="desk-product">'+c.title+'</div><div class="desk-label">업무 메뉴</div><nav class="desk-menu" aria-label="주 메뉴"></nav><div class="desk-bottom"><div class="desk-mascot" role="img" aria-label="'+c.title+' 안내 캐릭터"></div><p>복잡한 업무도 차근차근.<br>교행e가 함께합니다.</p></div>';const nav=rail.querySelector('nav');c.nav.forEach(([label,action],i)=>{const el=document.createElement(action.startsWith('file:')?'a':'button');if(el.tagName==='BUTTON')el.type='button';else{el.href=action.slice(5);el.target='_blank';el.rel='noopener';}el.dataset.deskAction=action;el.innerHTML='<span class="desk-icon">'+String(i+1).padStart(2,'0')+'</span><span>'+label+'</span>';if(i===0){el.classList.add('selected');el.setAttribute('aria-current','page')}el.addEventListener('click',()=>{nav.querySelectorAll('.selected').forEach(x=>{x.classList.remove('selected');x.removeAttribute('aria-current')});el.classList.add('selected');el.setAttribute('aria-current','page');const [type,id,label]=action.split(':');if(type==='tab')document.querySelector('#tabs [data-tab="'+id+'"]')?.click();if(type==='click')document.getElementById(id)?.click();if(type==='anchor')document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'center'});if(type==='go')document.querySelector('[data-go="'+id+'"]:not(.desk-rail *)')?.click();if(type==='home')window.goHome?.();if(type==='page')window.showPage?.(id,label);});el.dataset.deskAction=action;nav.append(el)});document.body.prepend(rail);const hero=document.createElement('section');hero.className='desk-hero';hero.id='design-hero';hero.innerHTML='<div class="desk-copy"><div class="desk-eyebrow">'+c.eyebrow+'</div><h1>'+c.line1+'<br><span>'+c.line2+'</span></h1><p>'+c.desc+'</p><div class="desk-status">'+c.title+' · 업무를 위한 나만의 데스크</div></div><div class="desk-mascot" role="img" aria-label="'+c.title+' 컨셉의 교행e 캐릭터"></div>';const target=document.querySelector(c.target);if(c.place==='prepend')target.prepend(hero);else target.after(hero);
const workspace=document.createElement('div');workspace.className='desk-workheading';workspace.innerHTML='<div><p class="desk-crumb">'+c.title+' <span>/</span> <span class="desk-current"></span></p><h1></h1><p class="desk-workdesc"></p></div><span class="desk-worktag">'+c.title+'</span>';
if(c.site==='law')document.querySelector('main').prepend(workspace);
const descriptions={acc:'회계연도와 학교 정보를 입력하고 예산을 편성하세요.',sechul:'지출결의부터 지출부·현금출납부까지 이어서 관리하세요.',seip:'징수결의와 수입 내역을 정확하게 기록하세요.',settle:'한 해의 회계를 정리하고 결산 서류를 준비하세요.',board:'이사회 회의와 관련 서류를 한곳에서 작성하세요.',docreg:'생산·접수 문서를 한 대장에 등록하고, 엑셀로 내보내거나 불러오세요. 입력한 내용은 이 브라우저에만 저장됩니다.',manual:'2026 학교법인 업무편람의 서식을 상황별로 찾아 채우고, 본문을 찾아보세요.'};
function syncWorkspace(){
 let current='';
 if(c.site==='law'){
  const panel=document.querySelector('main > .panel.active');current=panel?.id.replace('panel-','')||'home';
  hero.hidden=current!=='home';workspace.hidden=current==='home';
  const label=c.nav.find(x=>x[1]==='tab:'+current)?.[0]||'법인회계';
  workspace.querySelector('h1').textContent=label;if(current==='manual')workspace.querySelector('h1').insertAdjacentHTML('beforeend','<span class="beta-badge">BETA</span>');workspace.querySelector('.desk-current').textContent=label;workspace.querySelector('.desk-workdesc').textContent=descriptions[current]||'';
  document.body.classList.toggle('desk-working',current!=='home');
 }else if(c.site==='gyobok-guide'){
  current=document.querySelector('.page:not([hidden])')?.dataset.page||'flow';hero.hidden=current!=='flow';
 }else if(c.site==='jeonbuk-gyohaeng'){
  hero.hidden=document.body.classList.contains('in-page');current=hero.hidden?document.querySelector('.panel.open')?.id||'':'';
 }
 nav.querySelectorAll('[data-desk-action]').forEach(el=>{
  const action=el.dataset.deskAction,chosen=c.site==='law'?action==='tab:'+current:c.site==='gyobok-guide'?action==='go:'+current:c.site==='jeonbuk-gyohaeng'?(current?action.startsWith('page:'+current+':'):action==='home'):el.classList.contains('selected');
  if(el.classList.contains('selected')!==chosen){el.classList.toggle('selected',chosen);if(chosen)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}
 });
}
const observed=c.site==='law'?document.querySelectorAll('main>.panel'):c.site==='gyobok-guide'?document.querySelectorAll('.page'):c.site==='jeonbuk-gyohaeng'?[document.body,...document.querySelectorAll('.panel')]:[];
const observer=new MutationObserver(syncWorkspace);observed.forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['class','hidden']}));syncWorkspace();
if(c.site==='law'){
 const hint=document.querySelector('#inputArea .hint');if(hint){const details=document.createElement('details');details.className='desk-help';const summary=document.createElement('summary');summary.textContent='인쇄 규칙과 미리보기 안내';hint.before(details);details.append(summary,hint);}
}

const bottom=rail.querySelector('.desk-bottom');bottom.innerHTML='<a class="desk-support" href="https://open.kakao.com/o/g4Tap2Ri" target="_blank" rel="noopener"><img src="design/assistant-face.png" alt="" width="42" height="42"><span><b>도움이 필요하신가요?</b><small>문의·건의하기 ↗</small></span></a>';
document.querySelectorAll('a[href*="open.kakao.com"]').forEach(a=>{if(a.closest('.desk-rail')||a.classList.contains('fab'))return;a.classList.add('desk-contact-link');const img=document.createElement('img');img.src='design/assistant-face.png';img.alt='';img.width=30;img.height=30;a.prepend(img)});

const accountGroup=document.createElement('div');accountGroup.className='desk-accounting';accountGroup.setAttribute('role','group');accountGroup.setAttribute('aria-label','회계');accountGroup.innerHTML='<button type="button" class="desk-accounting-parent" aria-expanded="true" aria-controls="desk-accounting-children"><span class="desk-icon">03</span><span>법인회계</span><span class="desk-chevron" aria-hidden="true">⌄</span></button><div id="desk-accounting-children" class="desk-accounting-children"></div>';
const expenseButton=nav.querySelectorAll('button')[2],incomeButton=nav.querySelectorAll('button')[3];expenseButton.before(accountGroup);accountGroup.querySelector('.desk-accounting-children').append(expenseButton,incomeButton);expenseButton.querySelector('span:last-child').textContent='지출';incomeButton.querySelector('span:last-child').textContent='수입';
const contact=document.querySelector('.chatcta');if(contact){contact.querySelector('h3').textContent='더 편한 법인회계, 함께 만들어가요.';contact.querySelector('p').textContent='사용 중 불편한 점이나 필요한 기능을 알려주세요. 문의와 개선 의견은 카카오 오픈채팅으로 보내실 수 있습니다.';const portrait=contact.querySelector('.avatar img');if(portrait){portrait.src='design/assistant-face.png';portrait.alt='문의 안내 캐릭터'}contact.querySelector('.cta-btn')?.querySelector('img')?.remove();const link=contact.querySelector('.cta-btn');if(link)link.lastChild.textContent='문의·개선 의견 보내기 ↗';}

// One persistent support entry; keep author attribution without repeated calls to action.
document.querySelectorAll('footer.credit,footer#foot>.wrap').forEach(el=>{el.classList.add('desk-credit');el.innerHTML='<div>제작자: <b>정주고등학교 박지은</b></div><div>문의: <a href="mailto:ican6363@naver.com">ican6363@naver.com</a></div>'});
document.querySelectorAll('a[href*="open.kakao.com"]').forEach(a=>{if(a.closest('.desk-support,.desk-credit'))return;const card=a.closest('.chatcta,.askbox,.ls-cta');if(card){card.remove();return;}a.remove();});
document.querySelectorAll('.desk-contact-link img').forEach(img=>img.remove());
document.querySelectorAll('.chatcta,.askbox,.ls-cta').forEach(el=>el.remove());document.querySelectorAll('.bottom').forEach(el=>{if(!el.children.length)el.remove()});

const accountingParent=accountGroup.querySelector('.desk-accounting-parent');const accountingChildren=accountGroup.querySelector('.desk-accounting-children');
accountingParent.addEventListener('click',()=>{const expanded=accountingParent.getAttribute('aria-expanded')==='true';accountingParent.setAttribute('aria-expanded',String(!expanded));accountingChildren.hidden=expanded;});
const accountingSync=()=>{const current=document.querySelector('main>.panel.active')?.id;const active=current==='panel-sechul'||current==='panel-seip';accountingParent.classList.toggle('is-current',active);if(active){accountingChildren.hidden=false;accountingParent.setAttribute('aria-expanded','true')}};
new MutationObserver(accountingSync).observe(document.querySelector('main'),{attributes:true,subtree:true,attributeFilter:['class']});accountingSync();

const homeCards=document.getElementById('cards');if(homeCards){
 const cards=Array.from(homeCards.querySelectorAll('.mcard'));const finance=document.createElement('article');finance.className='mcard desk-finance-card';finance.innerHTML='<span class="ic">↔</span><h3>법인회계</h3><p>수입·지출 결의와 장부를 연결해 관리하세요.</p><div class="desk-card-actions"><button type="button" data-finance-target="sechul">지출 관리 →</button><button type="button" data-finance-target="seip">수입 관리 →</button></div>';
 cards[1].before(finance);cards[1].remove();cards[2].remove();
 const labels=[['예산 관리','본예산·추경 편성부터 총괄표까지.','예산 편성 시작 →'],['결산 관리','결산서 작성과 보고 자료를 한 번에.','결산 작성 시작 →'],['이사회','명단·회의 준비부터 회의록 작성까지.','이사회 업무 시작 →']];
 [cards[0],cards[3],cards[4]].forEach((card,i)=>{card.querySelector('h3').textContent=labels[i][0];card.querySelector('p').textContent=labels[i][1];card.querySelector('.arw').textContent=labels[i][2]});
 finance.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>document.querySelector('#tabs [data-tab="'+btn.dataset.financeTarget+'"]').click()));
 const heading=document.querySelector('#panel-home .sec-head h2');if(heading)heading.textContent='어떤 업무를 시작할까요?';const subtitle=document.querySelector('#panel-home .sec-head p');if(subtitle)subtitle.textContent='필요한 업무를 선택하고, 반복 작업은 도구에 맡기세요.';
}

nav.querySelector('[data-desk-action="tab:acc"] span:last-child').textContent='예산관리';nav.querySelector('[data-desk-action="tab:settle"] span:last-child').textContent='결산관리';nav.querySelector('[data-desk-action="tab:settle"] .desk-icon').textContent='04';nav.querySelector('[data-desk-action="tab:board"] .desk-icon').textContent='05';nav.querySelector('[data-desk-action="tab:docreg"] .desk-icon').textContent='06';

const releaseDialog=document.createElement('dialog');releaseDialog.className='desk-release';releaseDialog.setAttribute('aria-labelledby','desk-release-title');releaseDialog.innerHTML='<div class="desk-release-head"><div><small>변경 내역</small><h2 id="desk-release-title">업데이트 안내</h2></div><button type="button" class="desk-release-close" aria-label="업데이트 안내 닫기">✕</button></div><div class="desk-release-body"><time datetime="2026-12-25">2026. 12. 25.</time><h3>업무편람 메뉴를 시험판(BETA)으로 열었어요</h3><ul><li>학교법인 업무편람 부록 서식을 업무·상황별로 골라 한 번에 채우고 한글 파일(.hwpx)로 받아요.</li><li>법인 이름·임원·날짜 같은 공통 내용은 한 번만 넣으면 고른 서식에 같이 들어가요. 엑셀로 올려도 돼요.</li><li>시험 중인 메뉴예요. 제출 전에 원문과 최신 서식을 꼭 확인하고, 이상한 점은 위 문의·건의로 알려 주세요.</li></ul><time datetime="2026-12-06">2026. 12. 6.</time><h3>2027년 보험 요율을 넣고, 첫 화면을 가볍게 했어요</h3><ul><li>법인전입금 요율 산정 기본값을 2027년으로 바꿨어요: 사학연금 교원 5.294%·직원 9%(학교마다 교원·직원 선택), 재해보상 0.4086%, 장기요양 13.90%(건강보험 3.595%는 그대로).</li><li>첫 화면이 빨리 열려요. 문서등록대장은 메뉴를 누를 때 불러와요.</li><li>엑셀 기능이 인터넷 없이도 돼요.</li><li>결산 화면 회계연도 예시를 지난해로, 결산 양식 파일 이름을 "법인회계_결산"으로 바꿨어요.</li></ul><time datetime="2026-12-05">2026. 12. 5.</time><h3>2027학년도 사학기관(법인회계) 지침을 반영했어요</h3><ul><li>서식·과목·계산 기준을 맞춰 봤어요. 2026과 같아서 계산은 그대로예요.</li><li>회계연도 예시를 2027로, 이사회 안내 문구를 조금 고쳤어요.</li><li>요율 기본값은 2026년 사학연금·건강보험 고지 요율이에요. 2027년 요율이 나오면 바꿀게요.</li></ul><time datetime="2026-11-25">2026. 11. 25.</time><h3>사이트를 새 모습으로 바꿨어요</h3><ul><li>화면을 깔끔하게 정리했어요.</li><li>위쪽 메뉴에서 지출·수입을 바로 골라요.</li><li>계산·저장·인쇄는 그대로예요. 예전 화면이 보이면 Ctrl+F5를 눌러 주세요.</li></ul><time datetime="2026-11-24">2026. 11. 24.</time><h3>바로가기를 교행e 카드로 바꿨어요</h3><ul><li>사이트 바로가기를 교행e 카드로 바꿨어요.</li></ul><time datetime="2026-11-23">2026. 11. 23.</time><h3>작은 오류를 고쳤어요</h3><ul><li>산출기초의 △ 감액 표시를 빼기로 계산해요.</li><li>26.3.5처럼 두 자리 연도 날짜도 알아봐요.</li><li>엑셀에서 주민번호·사업자번호 앞 0이 빠지지 않아요.</li></ul><time datetime="2026-11-23">2026. 11. 23.</time><h3>계산 오류를 고치고 저장을 보강했어요</h3><ul><li>산출기초에서 "1인당", "3개월분" 같은 숫자가 금액에 섞이던 오류를 고쳤어요.</li><li>법인전입금 탭도 자동 저장돼요.</li><li>주민번호·계좌번호는 이 컴퓨터에 저장하지 않아요.</li><li>엑셀은 열 순서가 달라도 올라가요.</li></ul><time datetime="2026-11-16">2026. 11. 16.</time><h3>사이트 바로가기에 급식췍·재물콕 추가</h3><ul><li>교행e 사이트 바로가기에 <b>급식췍</b>(바코드로 급식 체크)과 <b>재물콕</b>(휴대폰으로 재물조사)을 넣었어요.</li><li>바로가기마다 사이트에 맞는 그림을 붙였어요.</li></ul><time datetime="2026-10-25">2026. 10. 25.</time><h3>디자인 일괄 수정</h3><ul><li>교행e 도구 5개(전북교행길라잡이·법인회계Master·본예산 길라잡이·식단표 편집기·교복길라잡이) 화면을 같은 모양으로 정리했어요.</li><li>글씨를 더 크고 또렷하게, 메뉴와 선택한 칸을 알아보기 쉽게 바꿨어요.</li><li>문의·건의는 카카오 오픈채팅으로 받아요.</li><li>기능과 입력해 둔 자료는 그대로예요.</li></ul><time datetime="2026-10-15">2026. 10. 15.</time><h3>문서등록대장 추가</h3><ul><li>왼쪽 메뉴 06 문서등록대장에서 생산·접수 문서를 한 대장에 등록하고 엑셀로 내보내요.</li><li>전북교행길라잡이에 있던 도구를 이곳으로 옮겼어요.</li></ul><time datetime="2026-10-12">2026. 10. 12.</time><h3>디자인 수정</h3><ul>'+["최상위 메뉴를 홈·예산관리·법인회계·결산관리·이사회로 정리했습니다.", "법인회계 하위에서 지출·수입을 선택할 수 있습니다.", "이사회 탭과 홈 업무 카드의 배치를 정리했습니다."].map(t=>'<li>'+t+'</li>').join('')+'</ul><div class="desk-release-history"></div></div>';
document.body.append(releaseDialog);const history=releaseDialog.querySelector('.desk-release-history');const source=document.querySelector('.news');if(source){const copy=source.cloneNode(true);copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));copy.removeAttribute('id');history.append(copy);source.classList.add('desk-release-source');}
const releaseButton=document.createElement('button');releaseButton.type='button';releaseButton.className='desk-update-button';releaseButton.innerHTML='<span aria-hidden="true">↻</span><span>업데이트 안내</span>';releaseButton.addEventListener('click',()=>releaseDialog.showModal());releaseDialog.querySelector('.desk-release-close').addEventListener('click',()=>releaseDialog.close());releaseDialog.addEventListener('click',e=>{if(e.target===releaseDialog){const r=releaseDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)releaseDialog.close()}});

document.querySelectorAll('.news').forEach(el=>{if(!el.closest('.desk-release'))el.classList.add('desk-release-source')});

const homeIconPaths=['<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 6V3h8v3M8 11h8M8 15h4"/>','<path d="M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4"/>','<path d="M4 21h17M7 17v-5m5 5V7m5 10V3"/>','<path d="m3 9 9-6 9 6H3Zm2 0v11m5-11v11m4-11v11m5-11v11M3 21h18"/>'];
document.querySelectorAll('#cards>.mcard .ic').forEach((icon,i)=>{icon.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+homeIconPaths[i]+'</svg>';});

const homeUpdates=document.createElement('section');homeUpdates.className='desk-home-updates';homeUpdates.setAttribute('aria-labelledby','desk-home-updates-title');homeUpdates.innerHTML='<header><div><small>서비스 소식</small><h2 id="desk-home-updates-title">업데이트 안내</h2><p>새로 추가된 기능과 개선 내용을 확인하세요.</p></div><button type="button" class="desk-all-updates">전체 내역 보기 ↗</button></header><div class="desk-home-update-latest"><time datetime="2026-12-25">2026. 12. 25.</time><div><h3>업무편람 메뉴를 시험판(BETA)으로 열었어요</h3><ul></ul></div></div>';
const previewList=homeUpdates.querySelector('ul');releaseDialog.querySelectorAll('.desk-release-body>ul:first-of-type>li').forEach(li=>previewList.append(li.cloneNode(true)));homeUpdates.querySelector('.desk-all-updates').addEventListener('click',()=>releaseDialog.showModal());
if(c.site==='law'){const shortcuts=document.getElementById('cards');shortcuts.classList.add('desk-home-shortcuts');document.querySelector('#panel-home .sec-head')?.classList.add('desk-home-shortcuts');shortcuts.before(homeUpdates);}
if(c.site==='jeonbuk-gyohaeng'){const shortcuts=document.querySelector('#menu .menu2');shortcuts.classList.add('desk-home-shortcuts');shortcuts.before(homeUpdates);document.querySelector('#menu .qhead')?.classList.add('desk-home-shortcuts');document.querySelector('#menu .qlist')?.classList.add('desk-home-shortcuts');}
if(c.site==='gyobok-guide'){const shortcuts=document.querySelector('[data-page="flow"] .reflinks');shortcuts.classList.add('desk-home-shortcuts');shortcuts.before(homeUpdates);}
if(c.site==='food'){homeUpdates.classList.add('desk-food-updates');const compact=document.createElement('details');compact.className='desk-food-update-summary';compact.innerHTML='<summary>업데이트 안내 <span>새 화면과 개선 사항 확인하기</span></summary>';compact.append(homeUpdates);document.getElementById('design-hero').after(compact);}

const previousUpdates=document.createElement('div');previousUpdates.className='desk-home-update-history';previousUpdates.innerHTML='<h3>이전 업데이트</h3>'+releaseDialog.querySelector('.desk-release-history').innerHTML;homeUpdates.append(previousUpdates);

const relatedSites=[["전북교행길라잡이", "https://jeonbuk-gyohaeng.pages.dev/"],["본예산 길라잡이", "https://lynqook-gif.github.io/budget-guide/"],["식단표 편집기", "https://lynqook-gif.github.io/food/"],["교복길라잡이", "https://gyobok-guide.lynqook.workers.dev/"],["급식췍", "https://lynqook-gif.github.io/meal-check/"],["재물콕", "https://jaemul.lynqook.workers.dev/"]];const related=document.createElement('section');related.className='law-sites gy-sites';related.innerHTML='<h3>교행e 사이트 바로가기</h3><div><a href="https://jeonbuk-gyohaeng.pages.dev/" target="_blank" rel="noopener"><img class="site-icon" src="design/shortcuts/portal.svg" width="40" height="40" alt=""><span class="site-copy"><strong>전북교행길라잡이</strong><small>행정 계산기·도구 모음</small></span><span class="site-arrow" aria-hidden="true">↗</span></a><a href="https://lynqook-gif.github.io/budget-guide/" target="_blank" rel="noopener"><img class="site-icon" src="design/shortcuts/budget.svg" width="40" height="40" alt=""><span class="site-copy"><strong>본예산 길라잡이</strong><small>본예산 편성 일정·공문</small></span><span class="site-arrow" aria-hidden="true">↗</span></a><a href="https://lynqook-gif.github.io/food/" target="_blank" rel="noopener"><img class="site-icon" src="design/shortcuts/food.svg" width="40" height="40" alt=""><span class="site-copy"><strong>식단표 편집기</strong><small>식단표 작성·인쇄</small></span><span class="site-arrow" aria-hidden="true">↗</span></a><a href="https://gyobok-guide.lynqook.workers.dev/" target="_blank" rel="noopener"><img class="site-icon" src="design/shortcuts/uniform.svg" width="40" height="40" alt=""><span class="site-copy"><strong>교복길라잡이</strong><small>교복 학교주관구매 안내</small></span><span class="site-arrow" aria-hidden="true">↗</span></a><a href="https://lynqook-gif.github.io/meal-check/" target="_blank" rel="noopener"><img class="site-icon" src="design/shortcuts/meal-check.svg" width="40" height="40" alt=""><span class="site-copy"><strong>급식췍</strong><small>급식 체크</small></span><span class="site-arrow" aria-hidden="true">↗</span></a><a href="https://jaemul.lynqook.workers.dev/" target="_blank" rel="noopener"><img class="site-icon" src="design/shortcuts/inventory.svg" width="40" height="40" alt=""><span class="site-copy"><strong>재물콕</strong><small>휴대폰으로 재물조사</small></span><span class="site-arrow" aria-hidden="true">↗</span></a></div>';homeUpdates.after(related);
if(c.site==='jeonbuk-gyohaeng'){document.querySelectorAll('.quick2').forEach(box=>{const heading=box.querySelector('h4,h3');if(heading)heading.textContent='교행e 사이트 바로가기';box.querySelectorAll('a').forEach(a=>a.remove());relatedSites.forEach(([label,url])=>{const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.innerHTML='<span>'+label+'</span><span aria-hidden="true">↗</span>';box.append(link)});});}
})();

/* BRAND-20261024 */
/* Presentation layer only. Preserve original handlers and DOM IDs. */
(()=>{
 const site="law";
 const titles={portal:'전북교행길라잡이',law:'법인회계Master',food:'식단표 편집기',looks:'교복길라잡이',budget:'본예산 길라잡이'};
 const chat='https://open.kakao.com/o/g4Tap2Ri';
 document.body.classList.add('brand-'+site);
 let rail=document.querySelector('.desk-rail');
 if(site==='budget'){
  rail=document.createElement('aside');rail.className='brand-rail desk-rail';rail.setAttribute('aria-label','본예산 길라잡이 메뉴');rail.innerHTML='<div class="desk-brand"></div><nav class="desk-menu" aria-label="주 메뉴"></nav><div class="desk-bottom"></div>';document.body.prepend(rail);
  const home=document.getElementById('home'),view=document.getElementById('view');
  const back=document.getElementById('switchBtn')||[...document.querySelectorAll('button')].find(x=>/처음|홈으로|다시 선택/.test(x.textContent));
  const nav=rail.querySelector('nav');
  [['홈',()=>{if(!view.hidden&&back)back.click();home.scrollIntoView({behavior:'smooth'})}],['학교 유형 선택',()=>{if(!view.hidden&&back)back.click();document.querySelector('.pickcard')?.scrollIntoView({behavior:'smooth',block:'center'})}],['편성 절차',()=>{(view.hidden?document.querySelector('.pickcard'):document.querySelector('.budget-workspace'))?.scrollIntoView({behavior:'smooth',block:'start'})}],['공문 문안',()=>{(view.hidden?document.querySelector('.pickcard'):document.querySelector('.budget-current .budget-doc-column'))?.scrollIntoView({behavior:'smooth',block:'start'})}],['붙임 서식',()=>{(view.hidden?document.querySelector('.pickcard'):document.querySelector('.budget-current .attach'))?.scrollIntoView({behavior:'smooth',block:'center'})}]].forEach(([label,action],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span class="desk-icon">'+String(i+1).padStart(2,'0')+'</span><span>'+label+'</span>';if(i===0)b.classList.add('selected');b.addEventListener('click',action);nav.append(b)});
  const hero=home.querySelector('.hero');hero.replaceChildren();const copy=document.createElement('div');copy.innerHTML='<div class="desk-eyebrow">교행e와 함께하는 예산 편성</div><h1>새 학년도 예산,<br>차근차근 준비하세요.</h1><p class="brand-budget-desc">학교 유형을 선택하고 편성 절차와 공문 문안을 확인하세요.</p>';const mascot=document.createElement('div');mascot.className='brand-budget-mascot';mascot.setAttribute('role','img');mascot.setAttribute('aria-label','교행e 예산 안내 캐릭터');hero.append(copy,mascot);
 }
 if(!rail)return;
 const logo=rail.querySelector('.desk-brand');logo.replaceChildren();const img=document.createElement('img');img.src='design/brand-logo.png';img.alt='교행e';img.width=158;img.height=79;logo.append(img);
 const bar=document.createElement('div');bar.className='brand-topbar';const title=document.createElement('strong');title.textContent=titles[site];const help=document.createElement('a');help.href=chat;help.target='_blank';help.rel='noopener';help.textContent='문의·건의 ↗';bar.append(title,help);rail.after(bar);
 const bottom=rail.querySelector('.desk-bottom');bottom.replaceChildren();const support=document.createElement('a');support.className='desk-support';support.href=chat;support.target='_blank';support.rel='noopener';support.innerHTML='<span><b>카카오 오픈채팅 문의</b></span>';bottom.append(support);
 const nav=rail.querySelector('.desk-menu');
 const label=el=>el?.querySelector('span:last-child')?.textContent.trim()||el?.textContent.trim();
 function before(text,caption){const node=[...nav.querySelectorAll('button,a')].find(el=>label(el)===text);if(!node)return;const h=document.createElement('div');h.className='brand-menu-group';h.textContent=caption;node.before(h)}
 if(site==='portal'){before('업무 계산기','업무 도구');before('실무 지침','업무 참고');const updates=document.querySelector('#menu>.desk-home-updates'),cards=document.querySelector('#menu .menu2');if(updates&&cards)cards.after(updates)}
 if(site==='law'){const parent=nav.querySelector('.desk-accounting-parent');if(parent)parent.querySelector('span:nth-child(2)').textContent='수입·지출';const settle=[...nav.querySelectorAll('button')].find(x=>label(x)==='결산관리');const group=nav.querySelector('.desk-accounting');if(settle&&group)group.before(settle);before('예산관리','예산·결산');before('수입·지출','회계 업무');before('이사회','문서 업무');const cards=document.getElementById('cards'),updates=document.querySelector('#panel-home .desk-home-updates');if(cards&&updates)cards.after(updates)}
 if(site==='looks'){
  const source=document.querySelector('[data-go="basedata"]:not(.desk-rail *)');
  if(source){const b=document.createElement('button');b.type='button';b.innerHTML='<span class="desk-icon">02</span><span>기초자료 입력</span>';b.addEventListener('click',()=>{source.click();nav.querySelectorAll('.selected').forEach(x=>x.classList.remove('selected'));b.classList.add('selected')});nav.querySelector('button')?.after(b)}
  before('기초자료 입력','업무 준비');before('나라장터 입찰','업체 선정');before('서식 다운로드','서식·점검');
 }
 if(site==='food'){
  const find=[...nav.querySelectorAll('button')].find(x=>label(x)==='음식 찾기');const upload=document.getElementById('importBtn');
  if(upload){const b=document.createElement('button');b.type='button';b.innerHTML='<span class="desk-icon">↥</span><span>파일 불러오기</span>';b.addEventListener('click',()=>{[...nav.querySelectorAll('button')].find(x=>label(x)==='식단표 작성')?.click();upload.click()});find?.after(b)}
  before('식단표 작성','식단 작성');before('파일 불러오기','파일 관리');before('인쇄 / PDF','출력');
  const home=document.getElementById('desk-food-home'),launch=document.createElement('div');launch.className='brand-launches';
  [['식단표 작성','기간과 요일을 정하고 식단을 작성하세요.','식단표 작성'],['파일 불러오기','엑셀이나 백업 파일로 이어서 작성하세요.','파일 불러오기'],['엑셀 서식 받기','빈 양식을 받아 식단을 준비하세요.','엑셀 서식 받기']].forEach(([t,desc,target],i)=>{const b=document.createElement('button');b.type='button';b.className='brand-launch';b.innerHTML='<span>0'+(i+1)+'</span><strong>'+t+'</strong><small>'+desc+'</small>';b.addEventListener('click',()=>[...nav.querySelectorAll('button')].find(x=>label(x)===target)?.click());launch.append(b)});home?.prepend(launch);
 }
 if(site==='budget')before('편성 절차','예산 편성');
 // Match the approved photo using existing navigation actions; business handlers remain in source HTML.
 const paths={calc:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8v4H8zM8 14h1m3 0h1m3 0h1M8 18h1m3 0h1m3 0h1"/>',doc:'<path d="M14 2H5v20h14V7zM14 2v6h5M8 12h8M8 16h8M8 19h5"/>',folder:'<path d="M3 6h7l2 3h9v12H3zM3 6V3h7l2 3h8v3"/>',book:'<path d="M3 4c3-1 6-1 9 1 3-2 6-2 9-1v16c-3-1-6-1-9 1-3-2-6-2-9-1zM12 5v16"/>',link:'<path d="m10 14 4-4M8 16l-2 2a4 4 0 0 1-6-6l6-6a4 4 0 0 1 6 0M16 8l2-2a4 4 0 0 1 6 6l-6 6a4 4 0 0 1-6 0" transform="translate(1 0) scale(.9)"/>',money:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v5c0 4 16 4 16 0V5M4 10v5c0 4 16 4 16 0v-5M4 15v4c0 4 16 4 16 0v-4"/>',school:'<path d="m3 9 9-7 9 7v13H3zM9 22v-7h6v7M6 10h2m8 0h2M6 13h2m8 0h2"/>',people:'<circle cx="8" cy="7" r="3"/><circle cx="17" cy="8" r="2.5"/><path d="M2 21v-5c0-5 12-5 12 0v5zM16 13c4 0 6 2 6 5v3h-5"/>',meal:'<path d="M4 2v7m3-7v7m3-7v7M4 7h6M7 9v13M17 2c-4 4-4 10 0 10h3V2zM18 12v10"/>'};
 Object.assign(paths,{compass:'<circle cx="12" cy="12" r="10"/><path d="m16 8-2 6-6 2 2-6z"/>',shirt:'<path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4c0 4-8 4-8 0z"/>',barcode:'<path d="M3 7V3h4m10 0h4v4M3 17v4h4m10 0h4v-4M6 7v10M9 7v10M12 7v10M16 7v10M18 7v10"/>',inventory:'<path d="m3 6 8-4 8 4-8 4zM3 6v11l8 4V10m8-4v6M7 4l8 4m0 10 3 3 4-5"/>'});
 const relatedSiteIcon=href=>{try{const url=new URL(href);const key=url.hostname+url.pathname.replace(/\/+$/,'');return ({'jeonbuk-gyohaeng.pages.dev':'portal','law.lynqook.workers.dev':'law','lynqook-gif.github.io/budget-guide':'budget','lynqook-gif.github.io/food':'food','gyobok-guide.lynqook.workers.dev':'uniform','lynqook-gif.github.io/meal-check':'meal-check','jaemul.lynqook.workers.dev':'inventory'})[key]||''}catch{return ''}};
 const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.doc)+'</svg>';
 nav.querySelectorAll('button,a').forEach(button=>{const holder=button.querySelector('.desk-icon');if(!holder)return;const name=label(button);holder.innerHTML=icon(/계산|예산|결산/.test(name)?'calc':/도구|파일|백업|등록대장/.test(name)?'folder':/사이트/.test(name)?'link':/지침/.test(name)?'book':/수입|지출/.test(name)?'money':/이사회|업체/.test(name)?'people':/학교/.test(name)?'school':/음식|식단/.test(name)?'meal':'doc');holder.setAttribute('aria-hidden','true')});
 const colors=[['#287de6','#e8f2ff'],['#159b78','#e3f7ef'],['#e98a15','#fff1df'],['#8654d5','#f0e9ff']];
 function cards(items){const box=document.createElement('div');box.className='photo-home-cards';items.forEach(([title,desc,symbol,action],i)=>{const b=document.createElement('button');b.type='button';b.className='photo-home-card';b.style.setProperty('--photo-color',colors[i%4][0]);b.style.setProperty('--photo-tint',colors[i%4][1]);b.innerHTML='<span class="photo-home-icon">'+icon(symbol)+'</span><strong>'+title+'</strong><small>'+desc+'</small><span class="photo-home-arrow">→</span>';b.addEventListener('click',action);box.append(b)});return box}
 if(site==='portal'){
  const h=document.querySelector('#design-hero h1');if(h)h.innerHTML='교육행정 업무,<br><span>한곳에서.</span>';
  const p=document.querySelector('#design-hero .desk-copy>p');if(p)p.textContent='계산기 · 도구 · 실무 지침을 쉽고 빠르게 찾아보세요.';
  const names=['업무 계산기','도구함','실무 지침','자주 쓰는 사이트'];document.querySelectorAll('#menu .menu2 .mcard .t').forEach((el,i)=>el.textContent=names[i]);
  document.querySelector('#menu .menu2 .c2 .tile')?.replaceChildren();const folder=document.querySelector('#menu .menu2 .c2 .tile');if(folder)folder.innerHTML=icon('folder');
 }
 if(site==='law'){
  const h=document.querySelector('#design-hero h1');if(h)h.innerHTML='법인회계,<br><span>한눈에 정리하세요.</span>';
  const p=document.querySelector('#design-hero .desk-copy>p');if(p)p.textContent='예산부터 결산, 이사회까지 학교법인 회계업무를 쉽고 정확하게.';
  const source=document.getElementById('cards');source?.classList.add('photo-native-cards');
  const activate=id=>()=>document.querySelector('#tabs [data-tab="'+id+'"]')?.click();
  source?.before(cards([['예산관리','본예산·추경 편성과 총괄표 작성','doc',activate('acc')],['수입·지출','결의서 작성부터 장부 정리까지','money',activate('sechul')],['결산관리','결산서 작성과 보고 자료 확인','calc',activate('settle')],['이사회','명단·회의 서식과 회의록 관리','people',activate('board')]]));
 }
 if(site==='food'){
  const h=document.querySelector('#design-hero h1');if(h)h.innerHTML='건강한 한 끼,<br><span>편리한 식단 작성.</span>';
  const invoke=name=>()=>[...nav.querySelectorAll('button')].find(x=>label(x)===name)?.click();
  document.querySelector('.brand-launches')?.before(cards([['식단표 작성','달력형 식단표를 쉽게 작성하세요.','meal',invoke('식단표 작성')],['파일 불러오기','기존 엑셀·백업 파일로 이어서 작성하세요.','folder',invoke('파일 불러오기')],['엑셀 서식 받기','바로 사용할 수 있는 빈 양식입니다.','doc',invoke('엑셀 서식 받기')]]));
 }
 if(site==='looks'){
  const h=document.querySelector('#design-hero h1');if(h)h.innerHTML='교복 구매,<br><span>절차부터 서식까지.</span>';
  const home=document.querySelector('[data-page="home"] .homepage');
  const go=id=>()=>{const source=document.querySelector('[data-go="'+id+'"]:not(.desk-rail *)');source?.click()};
  home?.prepend(cards([['한 번에 끝내기','공문 문안을 복사하고 붙임 서식까지 준비하세요.','doc',go('docs')],['기초자료 입력','학교·일정·금액을 한 번에 입력하세요.','folder',go('basedata')],['추진 절차','단계별 업무와 준비사항을 확인하세요.','calc',go('flow')],['입찰·계약 안내','나라장터 입찰·수의계약 안내','people',go('g2b')]]));
  const docs=[...nav.querySelectorAll('button')].find(b=>label(b)==='공문 예시');if(docs){docs.querySelector('span:last-child').textContent='한 번에 끝내기';nav.querySelector('button')?.after(docs)}
  document.querySelectorAll('[data-page="docs"] h1,[data-page="docs"]>.phead h2').forEach(el=>el.textContent='한 번에 끝내기');
 }
 if(site==='budget'){document.querySelectorAll('.pickcard').forEach(card=>{const span=document.createElement('span');span.className='photo-choice-icon';span.innerHTML=icon('school');span.setAttribute('aria-hidden','true');card.prepend(span)})}
 document.querySelectorAll('.desk-related-sites a').forEach(link=>{
   const name=relatedSiteIcon(link.href);
   if(!name)return;
   const label=link.querySelector('span').textContent;
   const image=document.createElement('img');
   image.alt=label;
   image.src='design/shortcut-icons/'+name+'.webp?v=card1';
   image.srcset=image.src+' 1x, design/shortcut-icons/'+name+'@2x.webp?v=card1 2x';
   link.setAttribute('aria-label',label);
   link.classList.add('photo-related-card');
   link.prepend(image);
 });
 document.querySelectorAll('.desk-home-update-history').forEach(history=>{const details=document.createElement('details');details.className='photo-history';const summary=document.createElement('summary');summary.textContent='이전 업데이트 보기';history.before(details);details.append(summary,history)});
 const homeNotice=site==='budget'?document.querySelector('#home .news'):document.querySelector('.desk-home-updates');
 if(homeNotice){
  const paired=document.createElement('div');paired.className='photo-home-bottom';homeNotice.before(paired);paired.append(homeNotice);
  const heading=homeNotice.querySelector('header h2,h3');if(heading)heading.textContent='공지사항';
  const small=homeNotice.querySelector('header small');if(small)small.textContent='업데이트 안내';
  homeNotice.querySelectorAll('.desk-home-update-latest ul').forEach(ul=>{const details=document.createElement('details');details.className='photo-notice-details';const summary=document.createElement('summary');summary.textContent='변경 내용 보기';ul.before(details);details.append(summary,ul)});
  const instructions={portal:['업무 계산기·도구함에서 필요한 업무를 선택하세요.','자료를 입력하거나 엑셀 파일을 불러오세요.','결과를 확인하고 필요한 파일로 저장하세요.'],law:['예산·수입·지출 등 필요한 업무를 고르세요.','기초자료를 입력하거나 엑셀 파일을 올리세요.','미리보기에서 확인하고 인쇄하거나 파일로 받으세요.'],food:['식단표 작성에서 기간과 요일을 정하세요.','식단을 입력하거나 엑셀·백업 파일을 불러오세요.','중복을 확인하고 엑셀·PDF로 저장하세요.'],looks:['한 번에 끝내기에서 필요한 공문을 찾아보세요.','기초자료를 입력하면 문안에 반영됩니다.','제목·본문을 복사하고 붙임 서식을 준비하세요.'],budget:['공립학교·사립학교 중 학교 유형을 선택하세요.','학교 정보와 학년도를 입력하고 단계를 확인하세요.','공문 문안을 복사하고 붙임 서식을 준비하세요.']};
  const guide=document.createElement('section');guide.className='photo-quick-guide';guide.innerHTML='<h2>사용 방법</h2><ol>'+instructions[site].map((t,i)=>'<li><b>'+(i+1)+'</b><span>'+t+'</span></li>').join('')+'</ol>';paired.append(guide);
 }
 const approvedBanner=site==='budget'?document.querySelector('#home>.hero'):document.getElementById('design-hero');
 approvedBanner?.classList.add('photo-live-hero');
 if(site==='portal'){const search=document.querySelector('.hero2 .hsearch');if(search&&approvedBanner)approvedBanner.append(search)}
 if(site==='looks'){const roles=document.querySelector('.roleswitch');if(roles)bar.append(roles)}
 // Source footer content is not a business function. Keep author, use only Kakao for contact.
 document.querySelectorAll('footer.credit,footer#foot>.wrap,footer .desk-credit,.desk-credit').forEach(el=>{el.classList.add('brand-credit');el.replaceChildren(document.createTextNode('제작자: 정주고등학교 박지은'))});
 document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{const p=a.closest('p,div');if(p&&p.textContent.trim().length<85&&!p.querySelector('input,button')){p.textContent='';p.hidden=true}else a.remove()});
})();

/* Readable suite: remove old banner mode, preserve original controls. */
(()=>{
 const hero=document.getElementById('design-hero');hero?.classList.remove('photo-live-hero','photo-fixed-hero');
 const eyebrow=hero?.querySelector('.desk-eyebrow');if(eyebrow)eyebrow.textContent='학교 행정, 교행e와 함께';
 document.querySelectorAll('.photo-notice-details').forEach(x=>x.open=true);
 const nav=document.querySelector('.desk-menu');
 if(document.body.classList.contains('brand-looks')&&nav){
  const docs=nav.querySelector('[data-desk-action="go:docs"]');
  if(docs){docs.querySelector('span:last-child').textContent='한 번에 끝내기';nav.querySelector('button')?.after(docs);}
 }
})();

/* MOBILE-20261026 */
/* Presentation only: fold existing navigation without replacing its actions. */
(() => {
  const rail = document.querySelector('.desk-rail');
  const bar = document.querySelector('.brand-topbar');
  if (!rail || !bar) return;
  const mobile = matchMedia('(max-width:800px)');
  rail.id ||= 'gyohaeng-navigation';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'mobile-menu-toggle';
  toggle.setAttribute('aria-controls', rail.id);
  toggle.innerHTML = '<span aria-hidden="true">☰</span><span>메뉴</span>';
  const backdrop = document.createElement('button');
  backdrop.type = 'button';
  backdrop.className = 'mobile-menu-backdrop';
  backdrop.tabIndex = -1;
  backdrop.setAttribute('aria-label', '메뉴 닫기');
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'mobile-menu-close';
  closeButton.textContent = '메뉴 닫기 ×';
  rail.prepend(closeButton);
  bar.prepend(toggle);
  rail.after(backdrop);
  const roles = bar.querySelector('.roleswitch');
  const roleAnchor = roles ? document.createComment('desktop role controls') : null;
  if (roles) roles.before(roleAnchor);
  let opened = false;
  function setOpen(value, restoreFocus = false) {
    opened = mobile.matches && value;
    document.body.classList.toggle('mobile-menu-open', opened);
    toggle.setAttribute('aria-expanded', String(opened));
    toggle.setAttribute('aria-label', opened ? '메뉴 닫기' : '메뉴 열기');
    rail.inert = mobile.matches && !opened;
    if (restoreFocus) toggle.focus();
    if (opened) closeButton.focus();
  }
  function syncViewport() {
    setOpen(false);
    if (roles) {
      if (mobile.matches) rail.querySelector('.desk-bottom')?.before(roles);
      else roleAnchor.after(roles);
    }
  }
  toggle.addEventListener('click', () => setOpen(!opened));
  closeButton.addEventListener('click', () => setOpen(false, true));
  backdrop.addEventListener('click', () => setOpen(false, true));
  rail.addEventListener('click', event => {
    const action = event.target.closest('.desk-menu button,.desk-menu a');
    if (action && !action.classList.contains('desk-accounting-parent')) setOpen(false, true);
  });
  document.addEventListener('keydown', event => {
    if (!opened) return;
    if (event.key === 'Escape') { event.preventDefault(); setOpen(false, true); }
    if (event.key === 'Tab') {
      const items = [...rail.querySelectorAll('button,a[href],input,select,[tabindex="0"]')]
        .filter(el => !el.disabled && el.getClientRects().length);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  });
  mobile.addEventListener('change', syncViewport);
  syncViewport();
})();

/* 화면 전용 미니멀 구성 */
(() => {
  const contactUrl = 'https://open.kakao.com/o/g4Tap2Ri';
  const tabs = document.querySelector('#tabs');
  const main = document.querySelector('main');
  const go = id => tabs.querySelector('[data-tab="' + id + '"]').click();
  const header = document.createElement('header');
  header.className = 'law-top noprint';
  header.innerHTML = `
    <div class="law-width law-top-inner">
      <a class="law-logo" href="#panel-home" data-law-tab="home" aria-label="교행e 홈"><img src="design/brand-logo.webp" alt="교행e"></a>
      <button class="law-hamburger" type="button" aria-expanded="false" aria-controls="law-nav" aria-label="메뉴 열기"><span aria-hidden="true">☰</span> 메뉴</button>
      <nav id="law-nav" aria-label="주 메뉴">
        <button type="button" data-law-tab="home">홈</button>
        <button type="button" data-law-tab="acc">예산관리</button>
        <button type="button" data-law-tab="settle">결산관리</button>
        <button type="button" data-law-tab="sechul">지출</button>
        <button type="button" data-law-tab="seip">수입</button>
        <button type="button" data-law-tab="board">이사회</button>
        <button type="button" data-law-tab="docreg">문서등록대장</button>
        <button type="button" data-law-tab="manual">업무편람<span class="beta-badge">BETA</span></button>
      </nav>
      <a class="law-pill law-contact" href="${contactUrl}" target="_blank" rel="noopener">문의·건의 ↗</a>
    </div>`;
  document.body.prepend(header);
  document.body.classList.add('law-minimal');
  const nav = header.querySelector('nav');
  const hamburger = header.querySelector('.law-hamburger');
  function setMenu(open) {
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }
  hamburger.addEventListener('click', () => setMenu(hamburger.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('click', event => {
    const item = event.target.closest('[data-law-tab]');
    if (!item) return;
    event.preventDefault();
    go(item.dataset.lawTab);
    if (hamburger.getAttribute('aria-expanded') === 'true') hamburger.focus();
    setMenu(false);
    window.scrollTo(0, 0);
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (hamburger.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      hamburger.focus();
    }
  });
  function syncNavigation() {
    const id = main.querySelector(':scope > .panel.active')?.id.slice(6) || 'home';
    nav.querySelectorAll('[data-law-tab]').forEach(item => {
      if (item.dataset.lawTab === id) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
  }
  const observer = new MutationObserver(syncNavigation);
  main.querySelectorAll(':scope > .panel').forEach(panel =>
    observer.observe(panel, {attributes: true, attributeFilter: ['class']}));
  syncNavigation();

  // 화면용 제목·버튼의 장식만 감싸고, 인쇄 시 원래 글자를 표시합니다.
  const decorations = 'h2,h3,h4,button,label,summary,.doc-toolbar .t,.board-toolbar .t,.hint,.desc,.note,.doc-guide,#kindInfo';
  const documentContent = '.paper,.doc,[contenteditable],.law-decoration,.fc-icon';
  const leadingDecoration = /^(\s*)((?:(?:\p{Extended_Pictographic}|[⬇⬆])\uFE0F?[ \t]*)+)/u;
  function wrapDecoration(node) {
    const parent = node.parentElement;
    if (!parent?.closest(decorations) || parent.closest(documentContent)) return;
    const prefix = node.data.match(leadingDecoration);
    if (!prefix || /^[⚠❗❌✅✔]/u.test(prefix[2])) return;
    const remainingText = node.data.slice(prefix[0].length);
    if (!remainingText.trim() && !node.nextElementSibling?.textContent.trim()) return;
    const icon = document.createElement('span');
    icon.className = 'law-decoration';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = prefix[2];
    node.after(icon, remainingText);
    node.data = prefix[1];
  }
  function wrapDecorations(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      wrapDecoration(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(documentContent)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(wrapDecoration);
  }
  wrapDecorations(main);
  new MutationObserver(records => {
    records.forEach(record => {
      if (record.type === 'characterData') wrapDecoration(record.target);
      else record.addedNodes.forEach(wrapDecorations);
    });
  }).observe(main, {childList:true, subtree:true, characterData:true});

  const hero = document.querySelector('#design-hero');
  hero.classList.remove('photo-live-hero');
  hero.innerHTML = `
    <h1>교행e의 법인회계Master</h1>
    <p>예산부터 결산, 이사회까지 학교법인 회계업무를 한곳에서.</p>
    <div class="law-actions">
      <button type="button" class="law-pill law-primary">예산관리 시작</button>
      <a class="law-pill" href="#law-guide">사용 방법</a>
    </div>`;
  hero.querySelector('button').addEventListener('click', () => { go('acc'); window.scrollTo(0, 0); });
  document.querySelector('.photo-quick-guide').id = 'law-guide';

  const notice = document.querySelector('.desk-home-updates');
  const allUpdates = notice.querySelector('.desk-all-updates');
  allUpdates.textContent = '전체 보기 ↗';
  const recent = document.createElement('ul');
  recent.className = 'law-recent';
  [...document.querySelectorAll('.desk-release-body > time')].slice(0, 5).forEach(date => {
    const item = document.createElement('li');
    item.append(date.cloneNode(true), date.nextElementSibling.textContent);
    recent.append(item);
  });
  notice.replaceChildren(notice.querySelector('header'), recent);

  const shortcuts = document.querySelector('.law-sites');
  if (shortcuts) notice.closest('.photo-home-bottom').after(shortcuts);
  // 2026-12-07 문의는 위 문의·건의 버튼 하나만 → 아래 크레딧 줄은 제작자만

})();

/* 2026-12-18 교행e캘박 다운로드 안내 (작은 안내 칸, 크레딧 줄 바로 위 · 인쇄 때 숨김) */
(function () {
  if (document.getElementById('calbak-dl')) return;
  var URL = 'https://github.com/lynqook-gif/gyohaenge-calbak/releases/latest/download/Gyohaenge-Calbak-Setup.exe';
  var css = '' +
    '.calbak-dl{box-sizing:border-box;display:flex;align-items:center;gap:12px;flex-wrap:wrap;width:min(100% - 32px,1110px);margin:20px auto 12px;padding:12px 16px;' +
    'border:1px solid #d3dfea;border-left:4px solid #85CED1;border-radius:10px;background:#f5f9fc;color:#1e3a5f;font-size:14px;line-height:1.5;text-align:left}' +
    '.calbak-dl *{box-sizing:border-box}' +
    '.calbak-dl-ic{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:9px;background:#1e3a5f;color:#85CED1}' +
    '.calbak-dl-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.calbak-dl-tx{flex:1 1 260px;min-width:0}' +
    '.calbak-dl-tx b{font-weight:800;color:#1e3a5f}' +
    '.calbak-dl-tx .calbak-dl-sub{color:#4a5d73}' +
    '.calbak-dl-tx small{display:block;margin-top:2px;font-size:12.5px;color:#5b6b7d}' +
    '.calbak-dl-btn{flex:none;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:8px;background:#1e3a5f;color:#fff !important;font-weight:700;font-size:13.5px;text-decoration:none !important;white-space:nowrap}' +
    '.calbak-dl-btn:hover,.calbak-dl-btn:focus-visible{background:#2a6c98}' +
    '.calbak-dl-btn:focus-visible{outline:2px solid #85CED1;outline-offset:2px}' +
    '@media (max-width:560px){.calbak-dl{gap:10px;padding:12px}.calbak-dl-btn{width:100%;justify-content:center}}' +
    '@media print{.calbak-dl{display:none !important}}';
  var st = document.createElement('style'); st.id = 'calbak-dl-style'; st.textContent = css;
  document.head.appendChild(st);
  var box = document.createElement('aside');
  box.id = 'calbak-dl'; box.className = 'calbak-dl no-print'; box.setAttribute('aria-label', '교행e캘박 다운로드');
  box.innerHTML =
    '<span class="calbak-dl-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></span>' +
    '<span class="calbak-dl-tx"><b>교행e캘박 받기</b> <span class="calbak-dl-sub">— 학교 일정을 바탕화면 달력으로 (Windows 10·11, 무료)</span>' +
    '<small>처음 설치 때 \'Windows의 PC 보호\' 창이 뜨면 \'추가 정보 → 실행\'을 누르세요. 이후 업데이트는 자동입니다.</small></span>' +
    '<a class="calbak-dl-btn" href="' + URL + '" rel="noopener">⬇ 교행e캘박 다운로드</a>';
  // 놓을 자리: data-calbak-anchor가 있으면 그 앞, 없으면 '제작자:' 크레딧 줄을 감싼 바닥글 앞, 그것도 없으면 맨 아래
  var anchor = document.querySelector('[data-calbak-anchor]');
  if (!anchor) {
    var cands = document.querySelectorAll('footer, .credit, .cr, .design-author-credit, [class*="credit"], div, span');
    for (var i = cands.length - 1; i >= 0; i--) {
      var el = cands[i];
      if (el.closest('dialog,[hidden],template')) continue;
      if (/^\s*제작자\s*:/.test(el.textContent || '') && el.children.length < 6) { anchor = el.closest('footer') || el; break; }
    }
  }
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor);
  else document.body.appendChild(box);
})();
