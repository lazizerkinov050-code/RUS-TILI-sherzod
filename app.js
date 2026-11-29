'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const stress=s=>s.replace(/'/g,'́'), plain=s=>s.replace(/['́]/g,'');
const nRu=s=>plain(String(s).toLowerCase()).replace(/ё/g,'е').replace(/[^а-я0-9 -]/g,'').replace(/\s+/g,' ').trim();
const nUz=s=>String(s).toLowerCase().replace(/['‘’ʻʼ`]/g,'').replace(/\([^)]*\)/g,'').replace(/[^a-z0-9 ,;-]/g,'').replace(/\s+/g,' ').trim();

/* so'zlar */
const BASE=[],CATS=[];
for(const l of WORDS.split('\n')){if(!l)continue;if(l.startsWith('## ')){CATS.push(l.slice(3));continue}const i=l.indexOf('=');BASE.push({r:l.slice(0,i),u:l.slice(i+1),c:CATS.length-1,k:plain(l.slice(0,i))})}
const OWN='Mening so\'zlarim';
const allWords=()=>BASE.concat(S.custom.map(([r,u])=>({r,u,c:-1,k:r,own:true})));
const byKey=k=>allWords().find(w=>w.k===k);

/* talaffuz yordamchisi (lotincha) */
const EXC={'что':'shto','что-то':'shtó-ta','что-нибудь':'shtó-nibut\'','чтобы':'shtóbi','конечно':'kanéshna','сегодня':'sivódnya','его':'yivó','ничего':'nichivó','здравствуйте':'zdrástvuyte','здравствуй':'zdrástvuy','пожалуйста':'pajálusta','солнце':'sóntse','сердце':'sértse','счастье':'shshást\'ye'};
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'ts',ч:'ch',ш:'sh',щ:'shsh',ъ:'',ы:'ɨ',ь:'\'',э:'e',ю:'yu',я:'ya'};
function translit(r){return r.toLowerCase().split(' ').map(w=>{const p=plain(w);if(EXC[p])return EXC[p];const marked=w.includes("'")||w.includes('ё');let o='';for(let i=0;i<w.length;i++){const c=w[i];if(c==="'"){o+='́';continue}if(c==='е'){const prev=w.slice(0,i).replace(/'/g,'').slice(-1);o+=(!prev||'аеёиоуыэюяьъ-'.includes(prev))?'ye':'e';continue}if(c==='о'&&marked&&w[i+1]!=="'"){o+='a';continue}o+=c in TR?TR[c]:c}return o}).join(' ')}

/* holat */
const KEY='sherzod-rus-v1';
const fresh=()=>({name:'Sherzod',goal:50,bg:'night',rate:0.9,tr:true,dir:'ru',srs:{},fav:{},custom:[],mist:{},lessons:{},days:{},log:{},goals:{cards:20,quiz:10,lesson:1,talk:1,speak:10,listen:0,focus:25},rem:{on:false,times:['19:00'],days:[1,2,3,4,5,6,0]},theme:'dark',wx:null,pomo:{work:25,short:5,long:15},ts:0,synced:false});
let S=fresh();
try{const j=JSON.parse(localStorage.getItem(KEY));if(j)S=Object.assign(fresh(),j)}catch(e){}
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
function save(){S.ts=Date.now();local();cloudPush()}
const dayStr=(off=0)=>{const d=new Date(Date.now()+off*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayNum=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const xpToday=()=>S.days[dayStr()]||0;
function addXP(n){const before=xpToday();S.days[dayStr()]=before+n;if(before<S.goal&&before+n>=S.goal)toast('Barakalla! Kunlik maqsad bajarildi 🎉');save()}
const TASKS=[['cards','Kartochka takrorlash','ta','kartochka'],['quiz','Mashq savoli','ta','mashq'],['lesson','Grammatika darsi','ta','darslar'],['talk','Suhbat o\'qish','ta','suhbat'],['speak','Gapirish mashqi','ta','gapirish'],['listen','Tinglash','ta gap','tinglash'],['focus','Fokus bilan o\'qish','daqiqa','fokus']];
const planGet=(k,d=dayStr())=>(S.log[d]||{})[k]||0;
const activeTasks=()=>TASKS.filter(t=>S.goals[t[0]]>0);
const dayPct=(d=dayStr())=>{const a=activeTasks();return a.length?Math.round(a.reduce((x,[k])=>x+Math.min(planGet(k,d)/S.goals[k],1),0)/a.length*100):0};
function plan(k,n=1){const d=dayStr(),l=S.log[d]||(S.log[d]={});const before=l.p||0;l[k]=(l[k]||0)+n;l.p=dayPct(d);if(before<100&&l.p===100)toast('Bugungi reja to\'liq bajarildi 🎉');save()}
const streak=()=>{let n=0,i=S.days[dayStr()]?0:-1;while(S.days[dayStr(i)]){n++;i--}return n};
const IV=[0,1,2,4,8,16,32];
function grade(k,ok){const e=S.srs[k]||[0,0];const b=ok?Math.min(e[0]+1,6):0;S.srs[k]=[b,dayNum()+IV[b]];if(ok){if(S.mist[k]){S.mist[k]--;if(S.mist[k]<=0)delete S.mist[k]}}else S.mist[k]=Math.min((S.mist[k]||0)+2,6);save()}
const due=()=>allWords().filter(w=>S.srs[w.k]&&S.srs[w.k][1]<=dayNum());
const learned=()=>Object.values(S.srs).filter(e=>e[0]>=3).length;

/* bulut (claude.ai ichida) */
let ref=null,pushT=0,busy=false,again=false;
function cloudPush(){if(!ref)return;clearTimeout(pushT);pushT=setTimeout(doPush,1500)}
async function doPush(){if(busy){again=true;return}busy=true;try{await ref.set({ts:S.ts,json:JSON.stringify(S)})}catch(e){}busy=false;if(again){again=false;cloudPush()}}
function mergeState(a,b){const n=a.ts>=b.ts?a:b,o=n===a?b:a,m=Object.assign(fresh(),n);m.srs=Object.assign({},o.srs,n.srs);m.fav=Object.assign({},o.fav,n.fav);m.mist=Object.assign({},o.mist,n.mist);for(const f of ['days','lessons']){m[f]=Object.assign({},o[f]);for(const k in n[f])m[f][k]=Math.max(n[f][k],m[f][k]||0)}const seen=new Set();m.custom=[...(n.custom||[]),...(o.custom||[])].filter(x=>!seen.has(x[0])&&seen.add(x[0]));return m}
async function cloudInit(){if(!(window.claude&&window.claude.use))return;try{const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const r=db.doc('data/users/'+id+'/progress');const snap=await r.get();if(snap.exists){const c=Object.assign(fresh(),JSON.parse(snap.data().json));if(!S.synced)S=mergeState(S,c);else if(c.ts>S.ts)S=c}S.synced=true;ref=r;local();if(S.ts)cloudPush();setBg();if(!SESSION)render()}catch(e){}}

/* ovoz */
let voices=[];
const loadV=()=>{try{voices=speechSynthesis.getVoices()}catch(e){}};
if('speechSynthesis' in window){loadV();speechSynthesis.onvoiceschanged=loadV}
let warned=false;
function speak(t,slow,queue){if(!('speechSynthesis' in window)){toast('Bu brauzerda ovoz ishlamaydi');return}if(!queue)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(plain(t));u.lang='ru-RU';u.rate=slow?0.55:S.rate;const v=voices.find(v=>/^ru/i.test(v.lang));if(v)u.voice=v;else if(voices.length&&!warned){warned=true;toast('Ruscha ovoz topilmadi. Sozlamalarda yo\'riqnoma bor.')}speechSynthesis.speak(u)}
const say=(t,label='🔊')=>`<button class="icon" data-act="say" data-t="${esc(t)}" aria-label="Tinglash">${label}</button>`;
let tT;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,2800)}

/* navigatsiya */
const I=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const NAV=[
['bosh','Bosh sahifa',I('<path d="M3 11l9-8 9 8v10H3z"/>')],
['lugat','Lug\'at',I('<path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 9h8M8 13h5"/>')],
['kartochka','Kartochkalar',I('<rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 4h12a2 2 0 012 2v10"/>')],
['mashq','Mashqlar',I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>')],
['suhbat','Suhbatlar',I('<path d="M4 5h16v11H9l-5 4z"/>')],
['ai','AI suhbatdosh',I('<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>')],
['darslar','Grammatika',I('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v6c3 3 9 3 12 0v-6"/>')],
['alifbo','Alifbo',I('<path d="M4 20L12 4l8 16M7 14h10"/>')],
['oqish','O\'qish',I('<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>')],
['jadval','Jadvallar',I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M10 4v16"/>')],
['xatolar','Xatolar daftari',I('<path d="M12 8v5M12 17h0M10 4L2 20h20L14 4z"/>')],
['natijalar','Natijalar',I('<path d="M5 20v-8M12 20V4M19 20v-5"/>')],
['sozlamalar','Sozlamalar',I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>')]];
const route=()=>{const h=location.hash.slice(1)||'bosh';const m=h.match(/^(\w+?)(?:-(\d+))?$/)||[0,'bosh'];return {p:m[1],n:m[2]?+m[2]-1:null}};
const go=h=>{if(location.hash==='#'+h)render();else location.hash=h};

/* sahifalar */
const V={};
let SESSION=null; /* faol mashq */
const dirSeg=()=>`<div class="seg"><button data-act="dir" data-v="ru" class="${S.dir==='ru'?'on':''}">Ruscha → O'zbekcha</button><button data-act="dir" data-v="uz" class="${S.dir==='uz'?'on':''}">O'zbekcha → Ruscha</button></div>`;
const UZD=['yakshanba','dushanba','seshanba','chorshanba','payshanba','juma','shanba'],UZM=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const greet=()=>{const h=new Date().getHours();return h<5?'Xayrli tun':h<12?'Xayrli tong':h<18?'Xayrli kun':h<23?'Xayrli kech':'Xayrli tun'};
const candles=()=>`<div class="candles" aria-hidden="true">${[['58px','#f29ab4','0s'],['84px','#b6a1f5','.4s'],['66px','#f6dca8','.9s'],['96px','#f7a274','.2s'],['50px','#84d9c9','.7s']].map(([h,c,d])=>`<div class="candle" style="--h:${h};--c:${c};--d:${d}"></div>`).join('')}</div>`;
const bars=n=>{const a=[...Array(n)].map((_,i)=>{const d=dayStr(i-n+1);return [d.slice(8),S.days[d]||0]});const m=Math.max(S.goal,...a.map(x=>x[1]));return `<div class="bars">${a.map(([d,v])=>`<div title="${v} ball"><span>${v||''}</span><i style="height:${v/m*70}%"></i><span>${d}</span></div>`).join('')}</div>`};

V.bosh=()=>{const d=new Date(),p=Math.min(100,Math.round(xpToday()/S.goal*100));const w=BASE[(dayNum()*37)%BASE.length];const next=LESSONS.findIndex((_,i)=>!(S.lessons[i]>=80));
return `<section class="card hero"><div><div class="eyebrow">SHERZOD RUS TILI</div><div class="muted">${d.getDate()}-${UZM[d.getMonth()]}, ${UZD[d.getDay()]}</div><h1>${greet()}${S.name?', '+esc(S.name):''}</h1><div class="clock" id="clock"></div><div class="muted small">Bugun bir qadam: Давайте учить русский!</div></div>${candles()}<div class="ring" style="--p:${p}"><div><b>${p}%</b><span class="small muted">${xpToday()} / ${S.goal} ball</span></div></div></section>
<div class="grid">
<section class="card"><div class="row between"><h2>Bugungi reja: ${dayPct()}%</h2><a class="small" href="#reja">O'zgartirish</a></div><div class="list">${activeTasks().map(([k,t,u,h])=>{const n=S.goals[k],v=Math.min(planGet(k),n);return `<a class="item tile" href="#${h}"><span class="${v>=n?'good':'muted'}">${v>=n?'✔':'○'}</span><span class="grow">${t}: ${n} ${u}</span><span class="small muted">${v}/${n}</span></a>`}).join('')||'<p class="muted">Reja bo\'sh. «O\'zgartirish» orqali vazifa qo\'shing.</p>'}</div></section>
<section class="card"><h2>Kun so'zi</h2><div class="row between"><span class="big ru">${stress(w.r)}</span>${say(w.r)}</div>${S.tr?`<div class="muted small">[${esc(translit(w.r))}]</div>`:''}<div>${esc(w.u)}</div><button class="btn sm" data-act="fav" data-k="${esc(w.k)}">${S.fav[w.k]?'★ Saqlangan':'☆ Saqlash'}</button></section>
</div>
<div class="grid four">
<a class="card tile" href="#kartochka"><span class="muted">Takrorlash kutayotgan so'zlar</span><span class="stat">${due().length}</span></a>
<a class="card tile" href="#lugat"><span class="muted">O'rganilgan so'zlar</span><span class="stat">${learned()} / ${allWords().length}</span></a>
<a class="card tile" href="#natijalar"><span class="muted">Ketma-ket kunlar</span><span class="stat">🔥 ${streak()}</span></a>
<a class="card tile" href="#xatolar"><span class="muted">Xatolar daftarida</span><span class="stat">${Object.keys(S.mist).length}</span></a></div>
<div class="grid"><section class="card"><h2>Davom etish</h2>${next<0?'<p>Barcha darslar tugatildi. Takrorlash uchun umumiy testni yeching.</p><a class="btn primary" href="#darslar">Darslar</a>':`<p>${next+1}-dars: ${esc(LESSONS[next][0])}</p><a class="btn primary" href="#dars-${next+1}">Darsni ochish</a>`}</section><section class="card"><h2>Oxirgi 7 kun</h2>${bars(7)}</section></div>`};

/* lug'at */
const EXMAP=Object.fromEntries(EXAMPLES.map(e=>[e[0],[e[1],e[2]]]));
const exHtml=w=>{const e=EXMAP[w.k];return e?`<button class="ex" data-act="say" data-t="${esc(e[0])}">🔊 ${esc(e[0])}<small class="muted"> — ${esc(e[1])}</small></button>`:''};
let F={q:'',c:'all',n:60,hide:false};
function filtered(){let a=allWords();if(F.c==='fav')a=a.filter(w=>S.fav[w.k]);else if(F.c==='own')a=a.filter(w=>w.own);else if(F.c==='learned')a=a.filter(w=>(S.srs[w.k]||[0])[0]>=3);else if(F.c!=='all')a=a.filter(w=>w.c===+F.c);const q=F.q.trim();if(q){const cyr=/[а-яё]/i.test(q),n=cyr?nRu(q):nUz(q);if(n){const hit=w=>cyr?nRu(w.r):nUz(w.u);a=a.filter(w=>hit(w).includes(n)).sort((x,y)=>(hit(y).startsWith(n))-(hit(x).startsWith(n)))}}return a}
function wordRows(){const a=filtered();return `<div class="small muted">${a.length} ta so'z</div><div class="list">${a.slice(0,F.n).map(w=>{const ru=`<div class="ru">${esc(stress(w.r))}</div>${S.tr?`<div class="small muted">[${esc(translit(w.r))}]</div>`:''}`,uz=`<div>${esc(w.u)}</div>`;const first=S.dir==='ru'?ru:uz,second=S.dir==='ru'?uz:ru;return `<div class="item">${say(w.r)}<div class="grow">${first}<div class="${F.hide?'hide':'muted'}" ${F.hide?'data-act="reveal"':''}>${second}</div>${exHtml(w)}</div><button class="icon ${S.fav[w.k]?'on':''}" data-act="fav" data-k="${esc(w.k)}" aria-label="Saqlash">${S.fav[w.k]?'★':'☆'}</button>${w.own?`<button class="icon" data-act="delown" data-k="${esc(w.k)}" aria-label="O'chirish">✕</button>`:''}</div>`}).join('')||'<p class="muted">Hech narsa topilmadi. Boshqacha yozib ko\'ring yoki so\'zni pastda o\'zingiz qo\'shing.</p>'}</div>${a.length>F.n?'<button class="btn" data-act="more">Yana ko\'rsatish</button>':''}`}
const catOpts=(sel,extra)=>extra.concat(CATS.map((c,i)=>[String(i),c+' ('+BASE.filter(w=>w.c===i).length+')'])).map(([v,t])=>`<option value="${v}" ${v===sel?'selected':''}>${esc(t)}</option>`).join('');
V.lugat=()=>`<section class="card"><div class="row between"><h1>Lug'at: ${allWords().length} ta so'z</h1>${dirSeg()}</div><input id="q" type="search" placeholder="Qidirish: ruscha yoki o'zbekcha yozing" value="${esc(F.q)}"><div class="row"><select id="cat" class="grow">${catOpts(F.c,[['all','Barcha mavzular'],['fav','★ Saqlanganlar'],['learned','O\'rganilganlar'],['own',OWN]])}</select><button class="btn ${F.hide?'on':''}" data-act="hidetr">Tarjimani yashirish</button></div></section><section class="card" id="words">${wordRows()}</section>
<form class="card" id="addw"><h2>O'z so'zingizni qo'shing</h2><div class="grid"><input id="nr" placeholder="Ruscha so'z" required maxlength="80"><input id="nu" placeholder="O'zbekcha tarjimasi" required maxlength="120"></div><button class="btn primary">So'zni qo'shish</button></form>`;

/* kartochka */
let deckSel='smart';
function deck(sel){const a=allWords();if(sel==='smart'){const d=shuffle(due()).slice(0,20);const nw=a.filter(w=>!S.srs[w.k]).slice(0,20-d.length);return d.concat(nw)}if(sel==='fav')return shuffle(a.filter(w=>S.fav[w.k])).slice(0,30);if(sel==='mist')return shuffle(a.filter(w=>S.mist[w.k])).slice(0,30);const c=a.filter(w=>w.c===+sel);return c.filter(w=>!S.srs[w.k]).concat(shuffle(c.filter(w=>S.srs[w.k])).sort((x,y)=>S.srs[x.k][0]-S.srs[y.k][0])).slice(0,20)}
V.kartochka=()=>{if(SESSION&&SESSION.type==='cards'){const s=SESSION;if(s.i>=s.list.length)return done(`Siz ${s.list.length} ta so'zdan ${s.ok} tasini bildingiz.`,'kartochka');const w=s.list[s.i],front=S.dir==='ru'?stress(w.r):w.u,back=S.dir==='ru'?w.u:stress(w.r);
return `<div class="row between"><button class="btn sm" data-act="quit">← Chiqish</button><span class="muted">${s.i+1} / ${s.list.length}</span></div><button class="card flash" data-act="flip"><span class="big">${esc(front)}</span>${s.flip?`<span class="big" style="color:var(--accent)">${esc(back)}</span>${S.tr?`<span class="muted">[${esc(translit(w.r))}]</span>`:''}${EXMAP[w.k]?`<span class="ex">${esc(EXMAP[w.k][0])}<br><small class="muted">${esc(EXMAP[w.k][1])}</small></span>`:''}`:'<span class="muted">Javobni ko\'rish uchun bosing</span>'}</button><div class="row center">${say(w.r)}<button class="btn sm" data-act="slow" data-t="${esc(w.r)}">🐢 Sekin</button></div>${s.flip?'<div class="row center"><button class="btn" data-act="card" data-v="0">Bilmadim</button><button class="btn" data-act="card" data-v="1">Qiyin</button><button class="btn primary" data-act="card" data-v="2">Bildim</button></div>':''}`}
return `<section class="card"><h1>Kartochkalar</h1><p class="muted">Bilgan so'zingiz kamroq, bilmagani tez-tez qaytadi (1, 2, 4, 8, 16, 32 kun).</p>${dirSeg()}<label>Qaysi so'zlar?<select id="deck">${catOpts(deckSel,[['smart','Bugungi aralash (takrorlash + yangi)'],['mist','Xatolarim'],['fav','★ Saqlanganlar']])}</select></label><button class="btn primary" data-act="startcards">Boshlash</button></section>`};
const done=(t,back)=>`<section class="card" style="align-items:center;text-align:center">${candles()}<h1>Barakalla!</h1><p>${esc(t)}</p><button class="btn primary" data-act="quit">Davom etish</button></section>`;

/* mashqlar */
let mcat='all';
const MODES=[['choice','Test','4 variantdan to\'g\'risini tanlang'],['type','Yozish','Tarjimani o\'zingiz yozing'],['listen','Tinglash','Eshitib, ma\'nosini toping'],['match','Juftlash','Ruscha va o\'zbekcha juftini toping'],['build','Gap tuzish','So\'zlardan to\'g\'ri gap yig\'ing'],['speak','Talaffuz','Ovoz chiqarib ayting']];
const pool=()=>{if(mcat==='mist')return allWords().filter(w=>S.mist[w.k]);if(mcat==='fav')return allWords().filter(w=>S.fav[w.k]);return mcat==='all'?BASE:BASE.filter(w=>w.c===+mcat)};
const sentences=()=>LESSONS.flatMap(l=>l[3].map(x=>x.split('='))).concat(DIALOGS.flatMap(d=>d[1].map(x=>x.split('|').slice(1))),TEXTS.flatMap(t=>t[2].map(x=>x.split('='))),EXAMPLES.map(e=>[e[1],e[2]])).filter(([r])=>{const n=r.split(' ').filter(x=>x!=='—').length;return n>=3&&n<=8});
function wordQ(w,dir,listen){const field=listen?'u':dir==='ru'?'u':'r';const same=x=>x.u===w.u||x.k===w.k;let others=shuffle(BASE.filter(x=>x.c===w.c&&!same(x)));if(others.length<3)others=shuffle(BASE.filter(x=>!same(x)));const opts=shuffle([w,...others.slice(0,3)]);return {q:listen?'':dir==='ru'?stress(w.r):w.u,say:listen||dir==='ru'?w.r:null,auto:listen,opts:opts.map(x=>field==='r'?stress(x.r):x.u),a:opts.indexOf(w),k:w.k,after:stress(w.r)+' — '+w.u}}
function startMode(m){let list=shuffle(pool());if(m!=='build'&&!list.length){toast('Bu to\'plamda so\'z yo\'q. Boshqa mavzu tanlang.');return}
if(m==='choice'||m==='listen')startQuiz(list.slice(0,10).map(w=>wordQ(w,S.dir,m==='listen')),'mashq');
else if(m==='type')SESSION={type:'type',list:list.slice(0,10),i:0,ok:0,res:null,val:''};
else if(m==='speak')SESSION={type:'speak',list:list.slice(0,10),i:0,ok:0,heard:''};
else if(m==='match'){const seen=new Set(),l=list.filter(w=>!seen.has(w.u)&&seen.add(w.u)).slice(0,6);SESSION={type:'match',list:l,L:shuffle(l),R:shuffle(l),sel:null,gone:{},miss:0}}
else {SESSION={type:'build',list:shuffle(sentences()).slice(0,8),i:0,ok:0};prepBuild()}
render();if(m==='listen')autoSay()}
function startQuiz(qs,page,lesson){SESSION={type:'quiz',qs,i:0,ok:0,pick:null,page,lesson}}
const autoSay=()=>{const s=SESSION;if(s&&s.type==='quiz'&&s.qs[s.i]&&s.qs[s.i].auto)speak(s.qs[s.i].say)};
function prepBuild(){const s=SESSION,c=s.list[s.i];if(!c)return;s.words=c[0].split(' ').filter(x=>x!=='—');s.bank=shuffle(s.words.map((w,i)=>({w,i})));s.picked=[];s.res=null}
const head=(i,n)=>`<div class="row between"><button class="btn sm" data-act="quit">← Chiqish</button><span class="muted">${i+1} / ${n}</span></div>`;
function sessionView(){const s=SESSION;
if(s.type==='quiz'){if(s.i>=s.qs.length){const p=Math.round(s.ok/s.qs.length*100);return done(`${s.qs.length} savoldan ${s.ok} tasi to'g'ri (${p}%).`+(s.lesson!=null?(p>=80?' Dars tugatildi.':' Darsni tugatish uchun 80% kerak.'):''))}const q=s.qs[s.i],answered=s.pick!==null;
return head(s.i,s.qs.length)+`<section class="card" style="align-items:center;text-align:center">${q.auto?'<p class="muted">Eshiting va tarjimasini tanlang</p>':`<span class="big">${esc(q.q)}</span>`}${q.say?`<div class="row center">${say(q.say)}<button class="btn sm" data-act="slow" data-t="${esc(q.say)}">🐢 Sekin</button></div>`:''}</section><div class="opts">${q.opts.map((o,i)=>`<button class="opt ${answered?(i===q.a?'ok':i===s.pick?'no':''):''}" data-act="ans" data-i="${i}" ${answered?'disabled':''}>${esc(o)}</button>`).join('')}</div>${answered?`<section class="card"><b class="${s.pick===q.a?'good':'bad'}">${s.pick===q.a?'To\'g\'ri!':'Xato. To\'g\'ri javob: '+esc(q.opts[q.a])}</b>${q.after?`<span class="muted">${esc(q.after)}</span>`:''}<button class="btn primary" data-act="next">Keyingisi</button></section>`:''}`}
if(s.type==='type'){if(s.i>=s.list.length)return done(`${s.list.length} so'zdan ${s.ok} tasini to'g'ri yozdingiz.`);const w=s.list[s.i],toRu=S.dir==='uz';
return head(s.i,s.list.length)+`<section class="card" style="align-items:center;text-align:center"><span class="muted">${toRu?'Ruscha yozing':'O\'zbekcha yozing'}</span><span class="big">${esc(toRu?w.u:stress(w.r))}</span>${toRu?'':say(w.r)}</section><form class="card" id="typef"><input id="ta" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Javobingiz" value="${esc(s.val)}" ${s.res!==null?'readonly':''}>${toRu&&s.res===null?`<div class="keys">${[...'йцукенгшщзхъфывапролджэячсмитьбюё'].map(c=>`<button type="button" data-act="key" data-c="${c}">${c}</button>`).join('')}<button type="button" data-act="key" data-c=" ">probel</button><button type="button" data-act="key" data-c="-">-</button><button type="button" data-act="key" data-c="<">⌫</button></div>`:''}${s.res===null?'<button class="btn primary">Tekshirish</button>':`<b class="${s.res?'good':'bad'}">${s.res?'To\'g\'ri!':'To\'g\'ri javob: '+esc(toRu?stress(w.r):w.u)}</b><button type="button" class="btn primary" data-act="next">Keyingisi</button>`}</form>`}
if(s.type==='match'){if(Object.keys(s.gone).length===s.list.length)return done(`Barcha juftlar topildi. Xatolar soni: ${s.miss}.`);const col=(a,side)=>`<div class="list" style="gap:10px">${a.map(w=>`<button class="opt ${s.gone[w.k]?'gone':''} ${s.sel&&s.sel[0]===side&&s.sel[1]===w.k?'sel':''}" data-act="match" data-s="${side}" data-k="${esc(w.k)}">${esc(side==='r'?stress(w.r):w.u)}</button>`).join('')}</div>`;return `<button class="btn sm" style="align-self:flex-start" data-act="quit">← Chiqish</button><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${col(s.L,'r')}${col(s.R,'u')}</div>`}
if(s.type==='build'){if(s.i>=s.list.length)return done(`${s.list.length} gapdan ${s.ok} tasini to'g'ri tuzdingiz.`);const [ru,uz]=s.list[s.i];return head(s.i,s.list.length)+`<section class="card"><span class="muted">Ruscha gapni tuzing</span><h2>${esc(uz)}</h2><div class="row" style="min-height:52px;border-bottom:1px dashed var(--line);padding-bottom:8px">${s.picked.map((p,j)=>`<button class="btn" data-act="unpick" data-j="${j}">${esc(p.w)}</button>`).join('')}</div><div class="row">${s.bank.filter(b=>!s.picked.includes(b)).map(b=>`<button class="btn" data-act="pickw" data-i="${b.i}">${esc(b.w)}</button>`).join('')}</div>${s.res===null?`<button class="btn primary" data-act="checkb" ${s.picked.length===s.words.length?'':'disabled'}>Tekshirish</button>`:`<b class="${s.res?'good':'bad'}">${s.res?'To\'g\'ri!':'To\'g\'ri javob: '+esc(ru)}</b><div class="row">${say(ru)}<button class="btn primary" data-act="next">Keyingisi</button></div>`}</section>`}
if(s.type==='speak'){if(s.i>=s.list.length)return done(`${s.list.length} so'zdan ${s.ok} tasini to'g'ri aytdingiz.`);const w=s.list[s.i];return head(s.i,s.list.length)+`<section class="card" style="align-items:center;text-align:center"><span class="big ru">${esc(stress(w.r))}</span><span class="muted">[${esc(translit(w.r))}] · ${esc(w.u)}</span><div class="row center">${say(w.r)}<button class="btn sm" data-act="slow" data-t="${esc(w.r)}">🐢 Sekin</button><button class="btn primary" data-act="mic">🎤 Gapirish</button></div><p class="muted" id="heard">${esc(s.heard||'Avval tinglang, keyin ovoz chiqarib takrorlang.')}</p><div class="row center"><button class="btn" data-act="spk" data-v="0">Yana mashq kerak</button><button class="btn" data-act="spk" data-v="1">To'g'ri aytdim</button></div></section>`}}
V.mashq=()=>`<section class="card"><div class="row between"><h1>Mashqlar</h1>${dirSeg()}</div><label>So'zlar to'plami<select id="mcat">${catOpts(mcat,[['all','Barcha so\'zlar'],['mist','Xatolarim'],['fav','★ Saqlanganlar']])}</select></label></section><div class="grid">${MODES.map(([m,t,d])=>`<button class="card tile" style="text-align:left" data-act="mode" data-m="${m}"><h2>${t}</h2><span class="muted">${d}</span></button>`).join('')}</div>`;

/* darslar */
const lessonQ=l=>l[4].map(x=>{const [q,...o]=x.split('|');const m=shuffle(o);return {q,opts:m,a:m.indexOf(o[0])}});
V.darslar=n=>{if(n!=null&&LESSONS[n]){const [t,lv,h,ex]=LESSONS[n];return `<a class="btn sm" style="align-self:flex-start" href="#darslar">← Barcha darslar</a><section class="card prose"><span class="eyebrow">${n+1}-DARS · ${lv}</span><h1>${esc(t)}</h1><div>${h}</div></section><section class="card"><h2>Misollar</h2><div class="list">${ex.map(x=>{const [r,u]=x.split('=');return `<div class="item">${say(r)}<div class="grow"><div class="ru">${esc(r)}</div><div class="muted">${esc(u)}</div></div></div>`}).join('')}</div></section><div class="row"><button class="btn primary" data-act="ltest" data-n="${n}">Dars testini boshlash</button>${LESSONS[n+1]?`<a class="btn" href="#dars-${n+2}">Keyingi dars →</a>`:''}</div>`}
return `<section class="card"><h1>Grammatika darslari</h1><p class="muted">${Object.values(S.lessons).filter(p=>p>=80).length} / ${LESSONS.length} dars tugatilgan</p><button class="btn" data-act="exam">Umumiy daraja testi (20 savol)</button></section><div class="grid">${LESSONS.map((l,i)=>`<a class="card tile" href="#dars-${i+1}"><span class="small muted">${i+1}-dars · ${l[1]}</span><h3>${esc(l[0])}</h3><span class="small ${S.lessons[i]>=80?'good':'muted'}">${S.lessons[i]!=null?(S.lessons[i]>=80?'✔ ':'')+'Natija: '+S.lessons[i]+'%':'Boshlanmagan'}</span></a>`).join('')}</div>`};

V.alifbo=()=>`<section class="card"><h1>Rus alifbosi: 33 harf</h1><p class="muted">Harfni bosing, misol so'zini eshiting. Urg'usiz «о» «a» kabi, urg'usiz «е» «i» ga yaqin o'qiladi.</p><button class="btn primary" data-act="atest">Harflar testi</button></section><div class="letters">${ALPHA.map(([L,s,w,u])=>`<button class="card letter" data-act="say" data-t="${esc(w)}"><b>${L} ${L.toLowerCase()}</b><span class="small">${esc(s)}</span><span class="ru">${stress(w)}</span><span class="small muted">${esc(u)}</span></button>`).join('')}</div>`;

/* suhbatlar */
let showUz=true,hideMine=false;
V.suhbat=n=>{if(n!=null&&DIALOGS[n]){const [t,lines]=DIALOGS[n];return `<a class="btn sm" style="align-self:flex-start" href="#suhbat">← Barcha suhbatlar</a><section class="card"><h1>${esc(t)}</h1><div class="row"><button class="btn primary" data-act="playd" data-n="${n}">▶ Hammasini tinglash</button><button class="btn ${showUz?'on':''}" data-act="tuz">Tarjima</button><button class="btn ${hideMine?'on':''}" data-act="role">Rol o'ynash</button></div>${hideMine?'<p class="muted small">O\'ng tomondagi javoblar yashirildi. Avval o\'zingiz ayting, keyin bosib tekshiring.</p>':''}</section><div class="chat">${lines.map(x=>{const [who,r,u]=x.split('|'),me=who==='B';return `<div class="bubble ${me?'me':''}"><div class="row" style="flex-wrap:nowrap">${say(r)}<div class="grow"><div class="ru ${me&&hideMine?'hide':''}" ${me&&hideMine?'data-act="reveal"':''}>${esc(r)}</div>${showUz||(me&&hideMine)?`<div class="muted small">${esc(u)}</div>`:''}</div></div></div>`}).join('')}</div><button class="btn primary" data-act="readd" data-n="${n}">Suhbatni mashq qildim</button>`}
return `<section class="card"><h1>Suhbatlar va iboralar</h1><p class="muted">Hayotiy vaziyatlar. Tinglang, takrorlang, keyin rol o'ynang.</p></section><div class="grid">${DIALOGS.map((d,i)=>`<a class="card tile" href="#suhbat-${i+1}"><h2>${esc(d[0])}</h2><span class="muted">${d[1].length} ta gap</span></a>`).join('')}</div><section class="card"><h2>Tayyor iboralar</h2><div class="list">${BASE.filter(w=>CATS[w.c]==='Suhbat iboralari').map(w=>`<div class="item">${say(w.r)}<div class="grow"><div class="ru">${esc(stress(w.r))}</div><div class="muted">${esc(w.u)}</div></div></div>`).join('')}</div></section>`};

V.oqish=n=>{if(n!=null&&TEXTS[n]){const [t,lv,lines,q]=TEXTS[n];return `<a class="btn sm" style="align-self:flex-start" href="#oqish">← Barcha matnlar</a><section class="card"><span class="eyebrow">${lv}</span><h1>${esc(t)}</h1><p class="muted small">Tarjimani ko'rish uchun xira yozuvni bosing.</p><button class="btn" data-act="playt" data-n="${n}">▶ Matnni tinglash</button><div class="list">${lines.map(x=>{const [r,u]=x.split('=');return `<div class="item">${say(r)}<div class="grow"><div class="ru">${esc(r)}</div><div class="hide" data-act="reveal">${esc(u)}</div></div></div>`}).join('')}</div><button class="btn primary" data-act="ttest" data-n="${n}">Savolga javob berish</button></section>`}
return `<section class="card"><h1>O'qish matnlari</h1></section><div class="grid">${TEXTS.map((t,i)=>`<a class="card tile" href="#oqish-${i+1}"><span class="small muted">${t[1]}</span><h2>${esc(t[0])}</h2></a>`).join('')}</div>`};

V.jadval=()=>`<section class="card"><h1>Grammatika jadvallari</h1></section>${TABLES.map(([t,h,r])=>`<section class="card"><h2>${esc(t)}</h2><div class="table"><table><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${r.map(a=>`<tr>${a.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`).join('')}`;

/* AI suhbatdosh */
let sample=undefined,chat=[],topic='Erkin suhbat',aiBusy=false,draft='';
const aiRules=()=>`Sen rus tili o'qituvchisi va suhbatdoshsan. O'quvchi o'zbek, boshlovchi (A1-A2). Mavzu: ${topic}. Qisqa va sodda ruscha gapir. Har javobni aynan shu ko'rinishda yoz:\nRU: (ruscha javobing va oxirida bitta savol)\nUZ: (uning o'zbekcha tarjimasi)\nTUZATISH: (o'quvchining oxirgi gapidagi xatoni o'zbekcha qisqa tushuntir; xato bo'lmasa "Xato yo'q"). Markdown ishlatma.`;
async function aiInit(){if(sample!==undefined)return;sample=null;try{if(window.claude&&window.claude.use)sample=await claude.use('sample')}catch(e){}if(route().p==='ai')render()}
V.ai=()=>{aiInit();const top=`<section class="card"><h1>AI suhbatdosh</h1><p class="muted">Ruscha yozing, u javob beradi va xatongizni tuzatadi.</p><label>Mavzu<select id="topic">${['Erkin suhbat','Tanishuv',...DIALOGS.slice(1,9).map(d=>d[0])].map(t=>`<option ${t===topic?'selected':''}>${esc(t)}</option>`).join('')}</select></label></section>`;
if(!sample)return top+`<section class="card"><p>Bu yerda ichki AI ulanmagan. Tayyor so'rovni nusxalab, Gemini yoki boshqa AI ilovasiga qo'ying.</p><textarea id="pr" rows="6" readonly>${esc(aiRules())}</textarea><div class="row"><button class="btn primary" data-act="copy" data-id="pr">Nusxalash</button><a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini'ni ochish</a></div></section>`;
return top+`<div class="chat">${chat.map(m=>{const r=m.role==='assistant'&&(m.content.match(/RU:\s*([\s\S]*?)(?=\nUZ:|$)/)||[])[1];return `<div class="bubble ${m.role==='user'?'me':''}">${esc(m.content||'O\'ylayapti…')}${r&&!aiBusy?'<br>'+say(r):''}</div>`}).join('')}</div><form class="card" id="aif"><input id="aim" placeholder="Ruscha yozing, masalan: Привет!" autocomplete="off" maxlength="600" value="${esc(draft)}"><div class="row"><button class="btn primary" ${aiBusy?'disabled':''}>Yuborish</button>${chat.length?'<button type="button" class="btn" data-act="aiclear">Yangi suhbat</button>':''}</div></form>`};
async function aiSend(text){if(aiBusy||!sample)return;aiBusy=true;chat.push({role:'user',content:text});const hist=chat.slice(-12);while(hist[0].role!=='user')hist.shift();const msgs=hist.map((m,i)=>({role:m.role,content:i===0?aiRules()+'\n\nO\'quvchi: '+m.content:m.content}));const rep={role:'assistant',content:''};chat.push(rep);draft='';render();
try{const r=await sample(msgs,{cache:false,modelTier:'quick',onText:({text})=>{rep.content=text;const b=document.querySelectorAll('.bubble');if(route().p==='ai'&&b.length)b[b.length-1].textContent=text}});rep.content=r.text;addXP(3)}catch(e){chat.splice(-2);draft=text;if(e&&e.code==='not_granted'){sample=null}else toast(e&&e.code==='rate_limited'?'Juda ko\'p so\'rov. Birozdan keyin urinib ko\'ring.':'Javob kelmadi. Qayta yuboring.')}aiBusy=false;if(route().p==='ai')render()}

V.xatolar=()=>{const a=allWords().filter(w=>S.mist[w.k]);return `<section class="card"><h1>Xatolar daftari</h1><p class="muted">Xato qilingan so'zlar shu yerga tushadi. To'g'ri javob bera boshlasangiz, ro'yxatdan chiqadi.</p>${a.length?'<button class="btn primary" data-act="fixm">Xatolarni mashq qilish</button>':''}</section><section class="card"><div class="list">${a.map(w=>`<div class="item">${say(w.r)}<div class="grow"><div class="ru">${esc(stress(w.r))}</div><div class="muted">${esc(w.u)}</div></div><button class="btn sm" data-act="delm" data-k="${esc(w.k)}">O'chirish</button></div>`).join('')||'<p class="muted">Hozircha xato yo\'q.</p>'}</div></section>`};
V.natijalar=()=>{const tot=Object.values(S.days).reduce((a,b)=>a+b,0);return `<div class="grid">${[['Jami ball',tot],['Ketma-ket kunlar',streak()],['O\'rganilgan so\'zlar',learned()],['Tugatilgan darslar',Object.values(S.lessons).filter(p=>p>=80).length+' / '+LESSONS.length]].map(([t,v])=>`<section class="card"><span class="muted">${t}</span><span class="stat">${v}</span></section>`).join('')}</div><section class="card"><h2>Oxirgi 14 kun</h2>${bars(14)}</section><section class="card"><h2>Mavzular bo'yicha</h2><div class="list">${CATS.map((c,i)=>{const a=BASE.filter(w=>w.c===i),n=a.filter(w=>(S.srs[w.k]||[0])[0]>=3).length;return `<div class="item"><span class="grow">${esc(c)}</span><progress max="${a.length}" value="${n}" style="width:90px;accent-color:var(--accent)"></progress><span class="small muted">${n}/${a.length}</span></div>`}).join('')}</div><p class="small muted">So'z 3 marta ketma-ket to'g'ri topilsa, o'rganilgan hisoblanadi.</p></section>`};
let resetAsk=false;
V.sozlamalar=()=>`<section class="card"><h1>Sozlamalar</h1><label>Ismingiz<input id="sname" maxlength="30" value="${esc(S.name)}"></label><label>Kunlik ball maqsadi<select id="sgoal">${[20,50,100,200].map(g=>`<option value="${g}" ${g===S.goal?'selected':''}>${g} ball</option>`).join('')}</select></label><a class="btn" href="#reja">Kunlik reja va eslatmalar</a><label>Ovoz tezligi<input type="range" id="srate" min="0.5" max="1.2" step="0.1" value="${S.rate}"></label><button class="btn ${S.tr?'on':''}" data-act="trl">Lotincha o'qilishini ko'rsatish: ${S.tr?'yoqilgan':'o\'chirilgan'}</button></section>
${lookCards()}
<section class="card"><h2>Ruscha ovoz</h2><button class="btn" data-act="say" data-t="Здравствуйте! Давайте учить русский язык.">🔊 Ovozni tekshirish</button><p class="small muted">Eshitilmasa: Androidda Sozlamalar → Tilni ovozga aylantirish (Text-to-speech) bo'limidan ruscha ovozni yuklang. Windowsda Sozlamalar → Vaqt va til → Nutq bo'limidan rus tilini qo'shing. iPhone'da Sozlamalar → Accessibility → Spoken Content → Voices.</p></section>
<section class="card"><h2>Zaxira nusxa</h2><textarea id="bk" rows="4" placeholder="Tiklash uchun nusxani shu yerga qo'ying"></textarea><div class="row"><button class="btn" data-act="export">Nusxa olish</button><button class="btn" data-act="import">Tiklash</button><button class="btn bad" data-act="reset">${resetAsk?'Tasdiqlang: hammasi o\'chadi':'Natijalarni o\'chirish'}</button></div></section>
<div class="author"><span>The site was created by</span><strong>Sherzod</strong></div>`;

/* chizish */
function render(){const {p,n}=route();let key=p==='dars'?'darslar':V[p]?p:'bosh';const inS=SESSION&&SESSION.home===location.hash;
$('#view').innerHTML=inS&&SESSION.type!=='cards'?sessionView():V[key](n);
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+key));
$('#title').textContent=NAV.find(x=>x[0]===key)[1];$('#xp').textContent=`🔥 ${streak()} · ⭐ ${xpToday()}`;tick();after(key)}
const begin=()=>{if(SESSION)SESSION.home=location.hash;render();scrollTo(0,0)};
function tick(){const c=$('#clock');if(c){const t=new Date().toTimeString();c.innerHTML=t.slice(0,5)+'<small>'+t.slice(5,8)+'</small>'}}
function copyText(el){const fail=()=>{el.select();toast('Matn belgilandi, qo\'lda nusxalang')};if(navigator.clipboard)navigator.clipboard.writeText(el.value).then(()=>toast('Nusxalandi'),fail);else fail()}
function answer(ok,k){const s=SESSION;plan(ok?'right':'wrong');if(ok){s.ok=(s.ok||0)+1;addXP(2)}if(k)grade(k,ok);plan('quiz')}
function nextStep(){const s=SESSION;s.i++;if(s.type==='quiz'){s.pick=null;if(s.i===s.qs.length&&s.lesson!=null){const p=Math.round(s.ok/s.qs.length*100);if(p>=80&&!(S.lessons[s.lesson]>=80)){addXP(20)}if(p>=80)plan('lesson');S.lessons[s.lesson]=Math.max(p,S.lessons[s.lesson]||0);save()}}if(s.type==='type'){s.res=null;s.val=''}if(s.type==='speak')s.heard='';if(s.type==='build')prepBuild();render();autoSay();const t=$('#ta');if(t)t.focus()}

const A={
say:d=>speak(d.t),slow:d=>speak(d.t,true),
dir:d=>{S.dir=d.v;save();render()},
fav:d=>{if(S.fav[d.k])delete S.fav[d.k];else S.fav[d.k]=1;save();if($('#words'))$('#words').innerHTML=wordRows();else render()},
delown:d=>{S.custom=S.custom.filter(x=>x[0]!==d.k);delete S.srs[d.k];delete S.mist[d.k];delete S.fav[d.k];save();render()},
more:()=>{F.n+=60;$('#words').innerHTML=wordRows()},
hidetr:()=>{F.hide=!F.hide;render()},
reveal:(d,el)=>el.classList.add('show'),
startcards:()=>{const l=deck(deckSel);if(!l.length){toast('Bu to\'plam hozircha bo\'sh');return}SESSION={type:'cards',list:l,i:0,ok:0,flip:false};begin()},
flip:()=>{SESSION.flip=!SESSION.flip;render()},
card:d=>{const s=SESSION,k=s.list[s.i].k,v=+d.v;if(v===1){const b=(S.srs[k]||[0])[0];S.srs[k]=[b,dayNum()+1];save()}else grade(k,v===2);if(v===2){s.ok++;addXP(1)}plan('cards');s.i++;s.flip=false;render()},
quit:()=>{SESSION=null;render()},
mode:d=>{startMode(d.m);if(SESSION){SESSION.home=location.hash;render();scrollTo(0,0)}},
ans:d=>{const s=SESSION;if(s.pick!==null)return;s.pick=+d.i;const q=s.qs[s.i];answer(s.pick===q.a,q.k);render()},
next:nextStep,
key:d=>{const t=$('#ta');t.value=d.c==='<'?t.value.slice(0,-1):t.value+d.c;SESSION.val=t.value},
match:d=>{const s=SESSION;if(!s.sel||s.sel[0]===d.s){s.sel=[d.s,d.k]}else{const a=byKey(s.sel[1]),b=byKey(d.k);if(a.k===b.k){s.gone[a.k]=1;addXP(1);plan('quiz')}else{s.miss++;toast('Bu juft emas')}s.sel=null}if(d.s==='r')speak(d.k);render()},
pickw:d=>{const s=SESSION;if(s.res!==null)return;s.picked.push(s.bank.find(b=>b.i===+d.i));render()},
unpick:d=>{const s=SESSION;if(s.res!==null)return;s.picked.splice(+d.j,1);render()},
checkb:()=>{const s=SESSION;s.res=s.picked.map(p=>p.w).join(' ')===s.words.join(' ');answer(s.res);render()},
spk:d=>{plan('speak');answer(d.v==='1',SESSION.list[SESSION.i].k);nextStep()},
mic:()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition,s=SESSION,w=s.list[s.i];const out=t=>{s.heard=t;const h=$('#heard');if(h)h.textContent=t};const no='Mikrofon bu yerda ishlamayapti. Ovoz chiqarib takrorlang va o\'zingizni baholang.';if(!R){out(no);return}try{const r=new R();r.lang='ru-RU';r.maxAlternatives=3;r.onresult=e=>{const alts=[...e.results[0]].map(a=>a.transcript);const ok=alts.some(a=>nRu(a)===nRu(w.r));out((ok?'✔ Zo\'r! ':'Yana urinib ko\'ring. ')+'Eshitildi: '+alts[0])};r.onerror=()=>out(no);r.start();out('Eshityapman…')}catch(e){out(no)}},
ltest:d=>{startQuiz(lessonQ(LESSONS[+d.n]),'darslar',+d.n);begin()},
exam:()=>{startQuiz(shuffle(LESSONS.flatMap(lessonQ)).slice(0,20),'darslar');begin()},
atest:()=>{startQuiz(shuffle(ALPHA.filter(a=>!'ЪЬ'.includes(a[0]))).slice(0,12).map(a=>{const o=shuffle([a,...shuffle(ALPHA.filter(b=>b[1]!==a[1]&&!'ЪЬ'.includes(b[0]))).slice(0,3)]);return {q:a[0]+' '+a[0].toLowerCase(),opts:o.map(x=>x[1]),a:o.indexOf(a)}}),'alifbo');begin()},
ttest:d=>{const [q,...o]=TEXTS[+d.n][3].split('|'),m=shuffle(o);startQuiz([{q,opts:m,a:m.indexOf(o[0]),say:q}],'oqish');begin()},
playd:d=>{speechSynthesis&&speechSynthesis.cancel();DIALOGS[+d.n][1].forEach(x=>speak(x.split('|')[1],false,true))},
playt:d=>{speechSynthesis&&speechSynthesis.cancel();TEXTS[+d.n][2].forEach(x=>speak(x.split('=')[0],false,true))},
tuz:()=>{showUz=!showUz;render()},role:()=>{hideMine=!hideMine;render()},
readd:()=>{plan('talk');addXP(5);toast('+5 ball. Barakalla!');render()},
aiclear:()=>{if(!aiBusy){chat=[];render()}},
copy:d=>copyText($('#'+d.id)),
fixm:()=>{mcat='mist';go('mashq')},
delm:d=>{delete S.mist[d.k];save();render()},
trl:()=>{S.tr=!S.tr;save();render()},
bg:d=>{S.bg=d.v;save();setBg();render()},
export:()=>{const t=$('#bk');t.value=JSON.stringify(S);copyText(t)},
import:()=>{try{const j=JSON.parse($('#bk').value);if(!j||typeof j.srs!=='object'||!Array.isArray(j.custom))throw 0;const c=Object.assign(fresh(),j);c.synced=S.synced;S=c;save();setBg();render();toast('Tiklandi')}catch(e){toast('Nusxa noto\'g\'ri. To\'liq matnni qo\'ying.')}},
reset:()=>{if(!resetAsk){resetAsk=true;render();return}resetAsk=false;const sy=S.synced;S=fresh();S.synced=sy;save();setBg();render();toast('Natijalar o\'chirildi')},
more2:()=>$('.drawer').classList.toggle('open')};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el&&A[el.dataset.act])A[el.dataset.act](el.dataset,el);if(!el||el.dataset.act!=='more2')$('.drawer').classList.remove('open')});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){F.q=t.value;F.n=60;$('#words').innerHTML=wordRows()}if(t.id==='ta')SESSION.val=t.value;if(t.id==='aim')draft=t.value});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='cat'){F.c=t.value;F.n=60;$('#words').innerHTML=wordRows()}if(t.id==='deck')deckSel=t.value;if(t.id==='mcat')mcat=t.value;if(t.id==='topic'){topic=t.value;if(!aiBusy)chat=[];render()}if(t.id==='sname'){S.name=t.value.trim();save()}if(t.id==='sgoal'){S.goal=+t.value;save();render()}if(t.id==='srate'){S.rate=+t.value;save()}});
document.addEventListener('submit',e=>{e.preventDefault();const id=e.target.id;
if(id==='addw'){const r=$('#nr').value.trim(),u=$('#nu').value.trim();if(!r||!u)return;if(allWords().some(w=>nRu(w.r)===nRu(r)&&w.k===plain(r))){toast('Bu so\'z lug\'atda bor');return}S.custom.push([r,u]);save();render();toast('So\'z qo\'shildi')}
if(id==='typef'){const s=SESSION;if(s.res!==null){nextStep();return}const v=$('#ta').value.trim();if(!v)return;s.val=v;const w=s.list[s.i];if(S.dir==='uz')s.res=allWords().filter(x=>x.u===w.u).some(x=>nRu(x.r)===nRu(v));else{const alts=w.u.split(/[,;]/).concat(w.u).map(nUz);s.res=alts.includes(nUz(v))}answer(s.res,w.k);render()}
if(id==='aif'){const v=$('#aim').value.trim();if(v)aiSend(v)}});
document.addEventListener('keydown',e=>{if(!SESSION||SESSION.type!=='cards'||SESSION.home!==location.hash||/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)||SESSION.i>=SESSION.list.length)return;if(e.code==='Space'){e.preventDefault();A.flip()}else if(SESSION.flip&&'123'.includes(e.key))A.card({v:+e.key-1})});
addEventListener('hashchange',()=>{SESSION=null;stopPlayer();document.body.classList.remove('zen');if('speechSynthesis' in window)speechSynthesis.cancel();render();scrollTo(0,0)});
