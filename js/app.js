const App={
 key:'studyHubV1',state:{history:[],sessions:[],cards:{},days:[],examDate:'',name:'',fsessions:[]},views:{},
 RENAMES:{'Engineering Economics - Lindeburg':'ENGINEERING ECONOMICS'},
 subjProgress(k){const tot=(QB[k]||[]).length,right=new Set(this.state.history.filter(h=>h.ok&&h.s===k).map(h=>h.id)),tp=new Set(this.state.history.filter(h=>h.s===k).map(h=>h.t));
  const names=new Set(CATALOG[k].map(x=>x.name));let tn=0;tp.forEach(t=>{if(names.has(t))tn++});return{pct:tot?Math.round(right.size/tot*100):0,topics:tn,of:CATALOG[k].length,qs:tot}},
 fresh(){return{history:[],sessions:[],cards:{},days:[],examDate:'',name:'',fsessions:[]}},
 initials(){const w=(this.state.name||'').trim().split(/\s+/).filter(Boolean);return w.length?w.slice(0,2).map(x=>x[0].toUpperCase()).join(''):'MB'},
 greeting(){const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening'},
 streak(){const D=new Set(this.state.days);let n=0,d=new Date();if(!D.has(this.ymd(d)))d.setDate(d.getDate()-1);while(D.has(this.ymd(d))){n++;d.setDate(d.getDate()-1)}return n},
 weekDays(){const t=new Date(),s=new Date(t.getFullYear(),t.getMonth(),t.getDate()-t.getDay()),T=this.today();return [...Array(7)].map((_,i)=>{const k=this.ymd(new Date(s.getFullYear(),s.getMonth(),s.getDate()+i));return{k,l:'SMTWTFS'[i],on:this.state.days.includes(k),today:k===T,fut:k>T}})},
 weekRow(){return `<div class="week">${this.weekDays().map(d=>`<div class="wd"><span>${d.l}</span><i class="${d.on?'on':''} ${d.today?'today':''} ${d.fut?'fut':''}" title="${d.k}"></i></div>`).join('')}</div>`},
 streakCard(el){const b=el.querySelector('#stk');if(!b)return;const n=this.streak(),t=this.state.days.includes(this.today());
  b.innerHTML=`<div class="row between" style="flex-wrap:nowrap"><span class="d-h" style="color:var(--mute)">Study streak</span><span class="pill">${n>=3?'On a roll':t?'Keep going':'Start today'}</span></div><div class="stk-row"><div class="stk-n"><b>${n}</b><span>${n===1?'day':'days'}</span></div>${this.weekRow()}</div>`},
 migrate(){const R=this.RENAMES;(this.state.history||[]).forEach(h=>{if(R[h.t])h.t=R[h.t]})},
 load(){try{Object.assign(this.state,JSON.parse(localStorage.getItem(this.key))||{});this.migrate()}catch(e){}},
 save(){try{localStorage.setItem(this.key,JSON.stringify(this.state))}catch(e){}},
 all(){return Object.values(QB).flat()},
 pool(s,t){return this.all().filter(q=>(!s||s==='ALL'||q.subject===s)&&(!t||t==='ALL'||q.subtopic===t))},
 subtopics(s){return s&&s!=='ALL'?CATALOG[s].map(x=>x.name):Object.values(CATALOG).flat().map(x=>x.name)},
 maxFor(s,t){const n=this.pool(s,t).length;if(n)return n;const L=s&&s!=='ALL'?CATALOG[s]:Object.values(CATALOG).flat();
  return t&&t!=='ALL'?(L.find(x=>x.name===t)||{items:0}).items:L.reduce((k,x)=>k+x.items,0)},
 subOpts(s){const E=x=>x.replace(/&/g,'&amp;'),L=s&&s!=='ALL'?CATALOG[s]:Object.values(CATALOG).flat();
  return '<option value="ALL">All subtopics</option>'+L.map(x=>`<option value="${E(x.name)}">${E(x.name)}</option>`).join('')},
 check(){const names=new Set(this.subtopics()),ids=new Set(),bad=[];
  this.all().forEach(q=>{if(!names.has(q.subtopic))bad.push(q.id+': unknown subtopic "'+q.subtopic+'"');if(ids.has(q.id))bad.push('duplicate id '+q.id);ids.add(q.id)});
  if(bad.length)console.warn('Question bank issues:\n'+bad.join('\n'));return bad},
 today(){return this.ymd(new Date())},
 ymd(d){const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)},
 mark(){const t=this.today();if(!this.state.days.includes(t)){this.state.days.push(t);this.save()}},
 fixedOrder(q){return Object.values(q.choices).some(c=>/\b(all|none|both|either|neither|any)\b[^|]*\b(of\s+)?(these|the above|above|options?)\b|\b(options?|choices?)\s+[A-D]\b|\b[A-D]\s*(,|and|or|&)\s*[A-D]\b|\([a-dA-D]\)|^\s*(all|none|both|either|neither)\b/i.test(c))},
 shuf(q){if(this.fixedOrder(q))return q;const L='ABCD',ks=Object.keys(q.choices),t=this.shuffle(ks),ch={};let an=q.answer;
  const ex={};t.forEach((k,i)=>{ch[L[i]]=q.choices[k];if(q.explanations&&q.explanations[k])ex[L[i]]=q.explanations[k];if(k===q.answer)an=L[i]});return Object.assign({},q,{choices:ch,answer:an},q.explanations?{explanations:ex}:{})},
 shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
 solHtml(q){return q.solution?`<div class="sol"><span class="eyebrow">Solution</span><div class="solbody">${q.solution}</div></div>`:''},
 calcHtml(q){const c=q.calculator;if(!c)return'';
  const kb=s=>String(s).replace(/`([^`]+)`/g,'<kbd>$1</kbd>');
  if(/^\s*`?conceptual/i.test(c.mode||''))return'';
  if(!c.mode&&!(c.steps||[]).length)return'';
  return `<div class="sol calc"><span class="eyebrow">Calculator · Canon F-789SGA</span><div class="solbody">${c.mode?`<p class="calcmode"><b>Mode:</b> ${kb(c.mode)}</p>`:''}${(c.steps||[]).length?`<ol>${c.steps.map(s=>`<li>${kb(s)}</li>`).join('')}</ol>`:''}</div></div>`},
 hasSol(q){return !!(q.solution||q.explanations)},
 optHtml(q,k,cls){const e=q.explanations&&q.explanations[k];return `<div class="opt static ${cls||''}"><span class="let">${k}</span><span>${q.choices[k]}${e?`<span class="exp">${e}</span>`:''}</span></div>`},
 opts(a){return a.map(x=>`<option>${x}</option>`).join('')},
 math(el){try{renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false})}catch(e){}},
 render(){
  const r=location.hash.replace('#/','')||'home',el=document.getElementById('app');
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.r===r));
  (this.views[r]||this.views.home)(el);if(r==='home'||!r){this.countdown(el);this.streakCard(el)}{const nt=document.querySelector('.nav-tag');if(nt)nt.textContent=this.initials()}{const f=document.querySelector('.foot-in span:nth-child(2)');if(f)f.textContent=r==='dashboard'?'One focused session at a time.':'Your progress is saved in this browser.'}this.math(el);const key=r==='quiz'?'quiz'+(Quiz.s?(Quiz.s.done?'-res':'-run'):'-set'):r==='flashcards'?'fc'+(Cards.q?'-run':'-set'):r;if(this.last!==key){window.scrollTo({top:0,left:0,behavior:'instant'});this.last=key}
 },
 menu(){
  const bg=document.getElementById('burger'),mn=document.getElementById('menu');if(!bg||!mn)return;
  const close=()=>{mn.hidden=true;bg.setAttribute('aria-expanded','false')};
  bg.onclick=e=>{e.stopPropagation();const open=mn.hidden;mn.hidden=!open;bg.setAttribute('aria-expanded',String(open))};
  mn.onclick=e=>{const l=e.target.closest('a');if(!l)return;e.stopPropagation();const h=location.hash||'#/home';
   if(l.dataset.mock){App.pre={mode:'mock'};if(h==='#/quiz'&&!Quiz.s){e.preventDefault();App.render()}}
   if(l.dataset.date){App.editDate=true;if(h==='#/home'){e.preventDefault();App.render()}}close()};
  document.addEventListener('click',close);document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  window.addEventListener('hashchange',close);
 },
 init(){this.menu();this.load();this.bad=this.check();window.addEventListener('hashchange',()=>this.render());this.render()}
};
App.SUBJ={MATH:{name:'Mathematics',desc:'Algebra, calculus, statistics and numerical methods: the maths behind every board topic.',ico:'π',c:'#5559d8',bg:'#eeeffd'},ESAS:{name:'Engineering Sciences & Applied Subjects',desc:'Engineering economics and the applied engineering topics tested in your exam.',ico:'∑',c:'#277665',bg:'#e8f2ee'},EE:{name:'Electrical Engineering',desc:'Circuits, machines, power systems and the Electrical Code, with worked answers.',ico:'ϟ',c:'#9b652d',bg:'#f8efe2'}};
const S=d=>`<svg class="ic" viewBox="0 0 24 24">${d}</svg>`;
App.I={pencil:S('<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>'),layers:S('<path d="M12 3l9 5-9 5-9-5 9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5"/>'),timer:S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'),
 spark:S('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>'),
 chart:S('<path d="M4 20V11M10 20V5M16 20v-6M22 20H2"/>'),target:S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
 history:S('<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>'),play:S('<path d="M7 4l12 8-12 8V4z"/>'),clock:S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')};
App.head=(e,t,l)=>`<div class="wrap head"><p class="eyebrow">${e}</p><h1>${t}</h1><p class="lead">${l}</p></div>`;
App.esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
App.views.home=el=>{
 const cards=Object.keys(App.SUBJ).map(k=>{const S=App.SUBJ[k],P=App.subjProgress(k);
  return `<article class="subj" style="--c:${S.c}"><span class="ico" style="background:${S.bg}">${S.ico}</span>
  <h3>${App.esc(S.name)}</h3><p class="desc">${S.desc}</p>
  <div class="prog"><div class="meter"><i style="width:${P.pct}%"></i></div><div class="pm"><span>${P.pct}% mastered</span><span>${P.topics} of ${P.of} topics practiced</span></div></div>
  <div class="subj-foot"><span>${P.qs} questions · ${P.of} topics</span><a class="link" href="#/quiz" data-subj="${k}">Start quiz →</a></div></article>`}).join('');
 const due=Object.values(App.state.cards).filter(c=>c.due<=App.today()).length;
 el.innerHTML=`<div class="wrap hero"><div class="hero-main"><p class="eyebrow">Your practice buddy</p><h1>A little practice.<br>A lot more confidence.</h1>
 <p class="lead">Subtopic quizzes, timed mock board exams, and spaced-repetition flashcards. Build your knowledge, one session at a time.</p>
 <div class="row"><a class="btn" href="#/quiz">Start a quiz &nbsp;→</a><a class="btn ghost" href="#/flashcards">Review flashcards</a></div></div>
 <div class="hero-side"><div class="countdown" id="dd"></div><div class="streakcard" id="stk"></div></div></div>
 ${App.bad&&App.bad.length?`<div class="wrap"><div class="card" style="border-color:var(--bad);margin-bottom:24px"><b>Question bank issues</b><br>${App.bad.slice(0,8).map(App.esc).join('<br>')}</div></div>`:''}
 <section class="wrap sect"><div class="sec-h"><div><h2>What will you learn today?</h2><p>Choose a subject and make your next session count.</p></div><span class="pill">3 subjects</span></div><div class="cards3">${cards}</div></section>
 <section class="wrap sect"><div class="sec-h"><div><h2>Find your study rhythm</h2><p>Short daily reps, or a full run at exam conditions.</p></div></div><div class="rhythm">
  <div class="rcard"><span class="rico">${App.I.layers}</span><div class="rtxt"><small>Daily practice</small><h3>Flashcards</h3><p>${due?due+' '+(due===1?'card is':'cards are')+' due for review. Quick reviews keep old topics fresh.':'Spaced-repetition reviews keep old topics fresh.'}</p></div><a class="btn sm" href="#/flashcards">Review</a></div>
  <div class="rcard"><span class="rico">${App.I.timer}</span><div class="rtxt"><small>Practice under pressure</small><h3>Mock board exam</h3><p>A timed, full-length paper that mirrors the real exam.</p></div><a class="btn ghost sm" href="#/quiz" data-mock>Start exam</a></div></div></section>`;
 el.querySelectorAll('[data-subj]').forEach(a=>a.onclick=()=>{App.pre={subject:a.dataset.subj}});
 el.querySelectorAll('[data-mock]').forEach(a=>a.onclick=()=>{App.pre={mode:'mock'}});
};
App.countdown=el=>{
 const box=el.querySelector('#dd');if(!box)return;const d=App.state.examDate,ed=App.editDate||!d;
 const top=`<div class="row between" style="flex-wrap:nowrap"><span class="d-h">Exam countdown</span><button class="pen" id="pn" aria-label="Edit exam date">${App.I.pencil}</button></div>`;
 const edit=()=>{App.editDate=true;App.countdown(el)};
 if(ed){box.innerHTML=top+`<p class="d-sub">${d?'Update your exam date.':'Set your target exam date to start the day count.'}</p><input type="date" id="ed" class="date-dark" value="${d||''}" min="${App.today()}"><div class="d-foot"><button id="es">Save date</button>${d?'<button class="dim" id="ec">Cancel</button>':''}</div>`;
  box.querySelector('#pn').onclick=()=>{};
  box.querySelector('#es').onclick=()=>{const v=box.querySelector('#ed').value;if(!v)return alert('Pick a date first.');App.state.examDate=v;App.editDate=false;App.save();App.countdown(el)};
  const c=box.querySelector('#ec');if(c)c.onclick=()=>{App.editDate=false;App.countdown(el)};return}
 const [y,m,dd]=d.split('-').map(Number),t=new Date(y,m-1,dd),n=new Date(),n0=new Date(n.getFullYear(),n.getMonth(),n.getDate()),k=Math.round((t-n0)/864e5);
 const num=k>0?`<b>${k}</b><span>${k===1?'day':'days'} to go</span>`:k===0?`<b style="font-size:46px">D-DAY</b><span>Good luck!</span>`:`<b>${-k}</b><span>${-k===1?'day':'days'} since exam</span>`;
 box.innerHTML=top+`<div class="d-num">${num}</div><div class="d-foot2"><span class="d-date">${t.toLocaleDateString('en-US',{weekday:'short',year:'numeric',month:'short',day:'numeric'})}</span><span class="d-acts"><button id="ec">Change date</button><button class="dim" id="ex2">Clear</button></span></div>`;
 box.querySelector('#pn').onclick=edit;box.querySelector('#ec').onclick=edit;
 box.querySelector('#ex2').onclick=()=>{App.state.examDate='';App.editDate=false;App.save();App.countdown(el)};
};
window.addEventListener('load',()=>App.init());
