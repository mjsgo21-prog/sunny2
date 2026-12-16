const el=id=>document.getElementById(id);
function menu(open){
 el('links').classList.toggle('open',open);
 el('toggle').setAttribute('aria-expanded',open);
}
el('toggle').onclick=()=>menu(!el('links').classList.contains('open'));
el('links').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function scrollState(){
 el('toplink').style.display=scrollY>260?'block':'none';
 el('progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
 let current='';
 document.querySelectorAll('section').forEach(s=>{if(s.getBoundingClientRect().top<150)current='#'+s.id});
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===current));
}
addEventListener('scroll',scrollState);scrollState();
// 한국 표준시, 월별 일정
const now=()=>new Date(Date.now()+32400000).toISOString();
let month=now().slice(0,7),follow=true;
function show(){
 if(follow)month=now().slice(0,7);
 el('month').textContent=month.replace('-','년 ')+'월';
 let html='';
 for(const c of courses){
 const rows=c.sessions.filter(r=>r[0].startsWith(month)).sort();
 if(!rows.length)continue;
 html+='<div class="course">'+(c.draft?'<mark>운영 협의용 계획안</mark>':'')+'<h3>'+c.title+'</h3><strong>'+c.subtitle+'</strong><br>'+c.place+'<p>'+c.description+'</p>';
 for(const [date,start,end,title,result] of rows){
 const t=now().slice(0,16);
 const status=t<date+'T'+start?'진행 예정':t<date+'T'+end?'진행 중':'일정 종료';
 const day='일월화수목금토'[new Date(date).getUTCDay()];
 html+='<div class="row"><b>'+date.slice(5).replace('-','.')+' ('+day+')<br>'+start+'–'+end+'</b><div><strong>'+title+'</strong><br><mark>'+status+'</mark></div><div>'+result+'</div></div>';
 }
 html+='</div>';
 }
 el('schedule').innerHTML=html||'<p>등록된 강의 일정이 없습니다.</p><button id="last">최근 등록 일정 보기</button>';
 if(el('last'))el('last').onclick=()=>{const last=courses.flatMap(c=>c.sessions.map(r=>r[0])).sort().pop();if(last){follow=false;month=last.slice(0,7);show()}};
}
function shiftMonth(n){
 follow=false;
 const d=new Date(month+'-01T00:00Z');d.setUTCMonth(d.getUTCMonth()+n);
 month=d.toISOString().slice(0,7);show();
}
el('prev').onclick=()=>shiftMonth(-1);
el('next').onclick=()=>shiftMonth(1);
el('today').onclick=()=>{follow=true;show()};
show();setInterval(show,30000);
// 프로필에서 선별한 출강 이력
const work=[
 ['도서관','2026.04','세종도서관','AI 캡컷 활용 숏폼 영상 크리에이터'],
 ['학교','2026.04','동국대학교 학생지원팀','대학생·대학원생 퍼스널 브랜딩 및 AI 숏폼 제작'],
 ['도서관','2026.03','군포산본도서관','AI 콘텐츠마케팅 과정'],
 ['기업','2026.02','동은정공','제미나이와 젠스파크 활용 스마트워크'],
 ['기업','2026.01','한국남부발전','신입사원 생성형 AI 업무 효율화'],
 ['평생교육','2025.11','안성시평생학습관','AI 영화영상 제작과 AI 콘텐츠마케팅'],
 ['학교','2025.10','동탄 호연초등학교','6학년 미디어 창작 교육']
];
function filter(key,all=false){
 const rows=work.filter(r=>key==='전체'||key===r[0]);
 el('list').innerHTML=rows.slice(0,all?rows.length:4).map(r=>'<div class="row">'+r.slice(1).map(v=>'<span>'+v+'</span>').join('')+'</div>').join('');
 el('more').hidden=rows.length<=4;
 el('more').textContent=all?'접기 −':'더 보기 ＋';
 el('more').onclick=()=>filter(key,!all);
 for(const b of el('filters').children)b.setAttribute('aria-pressed',b.textContent===key);
}
for(const label of new Set(['전체',...work.map(r=>r[0])])){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>filter(label);el('filters').append(b);
}
filter('전체');
const email='kyseong3@naver.com';
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(email);el('copy').textContent='복사 완료'}catch{prompt('아래 주소를 복사해 주세요.',email)}};
el('request').onsubmit=e=>{
 e.preventDefault();
 const body=Array.from(new FormData(e.target),([k,v])=>k+' : '+v).join('\n');
 location.href='mailto:'+email+'?subject='+encodeURIComponent('강의 의뢰')+'&body='+encodeURIComponent(body);
};
