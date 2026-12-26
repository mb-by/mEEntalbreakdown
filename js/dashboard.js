const Dash={tab:'overview',sort:{k:'p',d:1},showNew:false,editName:false,msg:'',
 status(p,n){return !n?['New','new']:p>=80?['Strong','ok']:p>=50?['Fair','mid']:['Weak','bad']},
 rows(){const m={};App.state.history.forEach(h=>{const x=m[h.t]=m[h.t]||{t:h.t,s:h.s,n:0,ok:0};x.n++;if(h.ok)x.ok++});return Object.values(m).map(r=>({...r,p:Math.round(r.ok/r.n*100)}))},
 go(h,pre){if(pre)App.pre=pre;location.hash='#/'+h},
 trend(S){
  const P=S.slice(-12).map(s=>({p:Math.round(s.score/s.total*100),n:s.total,d:(s.d||'').slice(5)}));
  if(P.length<2)return `<div class="empty"><span class="eico">${App.I.chart}</span><div><b>Your trend will appear here</b><p>Finish at least two quizzes to see how your accuracy is moving.</p><a class="link" href="#/quiz">Start a quiz →</a></div></div>`;
  const W=600,L=38,R=26,x=i=>L+i*(W-L-R)/(P.length-1),y=p=>140-p*1.3,mx=Math.max(...P.map(a=>a.n),1);
  const grid=[0,50,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${v?'#e7e7e7':'#c2c2c2'}"/><text x="${L-6}" y="${y(v)+3}" font-size="10" fill="#878787" text-anchor="end">${v}</text>`).join('');
  return `<div class="legend"><span><i style="background:#257de0;height:2px;width:14px"></i>Accuracy per quiz (%)</span><span><i style="background:#257de0;opacity:.35"></i>Questions per quiz</span><span><i style="border-top:2px dashed #666;height:0;width:14px;background:none"></i>Goal 80%</span></div>
  <svg viewBox="0 0 ${W} 222" width="100%" role="img" aria-label="Accuracy over your last ${P.length} quizzes: ${P.map(a=>a.p+'%').join(', ')}. Goal is 80%.">${grid}
  <line x1="${L}" x2="${W-R}" y1="${y(80)}" y2="${y(80)}" stroke="#666" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${L+4}" y="${y(80)-5}" font-size="10" fill="#666">goal 80%</text>
  ${P.map((a,i)=>`<rect x="${x(i)-7}" y="${200-a.n/mx*42}" width="14" height="${a.n/mx*42}" rx="2" fill="#257de0" opacity=".35"/>`).join('')}
  <polyline points="${P.map((a,i)=>x(i)+','+y(a.p)).join(' ')}" fill="none" stroke="#257de0" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
  ${P.map((a,i)=>`<circle cx="${x(i)}" cy="${y(a.p)}" r="${i===P.length-1?5:3.5}" fill="#257de0" stroke="#fff" stroke-width="2"><title>${a.d}: ${a.p}% of ${a.n} questions</title></circle>`).join('')}
  ${P.map((a,i)=>`<text x="${x(i)}" y="216" font-size="10" fill="#878787" text-anchor="middle">${a.d}</text>`).join('')}</svg>`},
 table(rows){
  const E=App.esc,{k,d}=this.sort,all=[];
  const seen=new Set(rows.map(r=>r.t));
  const unstarted=Object.entries(CATALOG).flatMap(([s,L])=>L.filter(t=>!seen.has(t.name)).map(t=>({t:t.name,s,n:0,ok:0,p:-1})));
  const list=[...rows].sort((a,b)=>k==='t'?d*a.t.localeCompare(b.t):k==='n'?d*(a.n-b.n):d*(a.p-b.p));
  const row=r=>{const [lb,cl]=this.status(r.p,r.n);return `<tr><td>${E(r.t)}</td><td class="hq">${r.n}</td><td><div class="bar6"><i style="width:${Math.max(r.p,0)}%"></i></div><small>${r.n?r.p+'%':'—'}</small></td><td><span class="chip ${cl}">${lb}</span></td></tr>`};
  const th=(key,lb,cls='')=>`<th class="${cls}"><button data-sort="${key}">${lb}${k===key?(d>0?' ↑':' ↓'):''}</button></th>`;
  return `<div class="tw"><table class="tbl"><thead><tr>${th('t','Topic')}${th('n','Questions','hq')}${th('p','Accuracy')}<th>Status</th></tr></thead><tbody>${list.map(row).join('')||'<tr><td colspan="4" class="muted-c">Answer a few questions and your topics will be listed here.</td></tr>'}${this.showNew?unstarted.map(row).join(''):''}</tbody></table></div>
  <div class="row between" style="margin-top:14px"><span class="hint">Strong 80% and above · Fair 50–79% · Weak below 50% · Goal 80%</span>${unstarted.length?`<button class="btn ghost sm" id="sn">${this.showNew?'Hide':'Show'} ${unstarted.length} topics not started</button>`:''}</div>`},
 sessions(){
  const E=App.esc,S=App.state,all=[...S.sessions.map(s=>({d:s.d,t:`${s.mode==='mock'?'Mock exam':'Quiz'} · ${E(s.sub)}`,v:`${s.score}/${s.total}`})),...(S.fsessions||[]).map(s=>({d:s.d,t:'Flashcards review',v:s.n+' cards'}))].reverse().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,15);
  return all.length?all.map(s=>`<div class="line"><span>${s.d} · ${s.t}</span><b>${s.v}</b></div>`).join(''):`<div class="empty"><span class="eico">${App.I.clock}</span><div><b>Your first session starts here</b><p>Complete a quiz or a flashcard review and it will show up here.</p><a class="link" href="#/quiz">Start practicing →</a></div></div>`},
 render(el){
  const I=App.I,E=App.esc,S=App.state,H=S.history,tot=H.length,ok=H.filter(h=>h.ok).length,pct=tot?Math.round(ok/tot*100):0;
  const rows=this.rows(),weak=[...rows].sort((a,b)=>a.p-b.p||b.n-a.n),w=weak[0];
  const nQuiz=S.sessions.length,nFlash=(S.fsessions||[]).length,nSess=nQuiz+nFlash,streak=App.streak();
  const mastered=Object.values(S.cards).filter(c=>c.box>=4).length,due=Object.values(S.cards).filter(c=>c.due<=App.today()).length;
  const C=2*Math.PI*64,dash=(pct/100)*C;
  const split=t=>{const m=t.match(/^(.+?)\s+[-–]\s+(.+)$/);return m?`<span>${E(m[1])}</span> – ${E(m[2])}`:`<span>${E(t)}</span>`};
  const nameHtml=this.editName?`<span class="nameedit"><input id="ni" value="${E(S.name)}" maxlength="30" placeholder="Your name" aria-label="Your name"><button class="btn sm" id="ns">Save</button><button class="btn ghost sm" id="nc">Cancel</button></span>`:`<button class="namebtn ${S.name?'set':''}" id="nm" title="${S.name?'Click to change your name':'Add your name'}">${S.name?E(S.name):'Add name'}</button>`;
  const sugg=weak.slice(0,2).map(r=>`<button class="item" data-quiz="${E(r.t)}" data-subj="${r.s}"><span><b>${E(r.t)}</b><small>Practice quiz · 10 questions</small></span><i class="chip ${this.status(r.p,r.n)[1]}">${r.p}%</i></button>`).join('')||`<a class="item" href="#/quiz"><span><b>Start your first quiz</b><small>Pick a topic and answer 10 questions</small></span><i class="chip new">Start</i></a>`;
  const body=this.tab==='accuracy'?`<h3 class="sub-h">Accuracy by topic</h3><p class="sub" style="margin-bottom:14px">Click a column to sort. Weak topics are the quickest way to gain points.</p>${this.table(rows)}`
   :this.tab==='sessions'?`<h3 class="sub-h">Recent sessions</h3><p class="sub" style="margin-bottom:10px">Your latest quizzes and flashcard reviews.</p>${this.sessions()}`
   :`<h3 class="sub-h">Accuracy trend</h3><p class="sub" style="margin-bottom:12px">How your score is moving, quiz by quiz.</p>${this.trend(S.sessions)}
     <div class="row between" style="margin:26px 0 12px;align-items:flex-start"><div><h3 class="sub-h">Weakest topics</h3><p class="sub">See where your knowledge is taking shape.</p></div><span class="badge">${rows.length} ${rows.length===1?'topic':'topics'}</span></div>
     ${weak.length?`<div class="bars">${weak.slice(0,5).map(r=>`<div><div class="row between" style="margin-bottom:7px;flex-wrap:nowrap"><span>${E(r.t)}</span><span class="num">${r.p}% · ${r.n}</span></div><div class="meter" style="--c:${r.p>=80?'var(--ok)':r.p>=50?'#d99a1f':'var(--bad)'}"><i style="width:${r.p}%"></i></div></div>`).join('')}</div>${rows.length>5?'<p style="margin-top:14px"><button class="link" id="seeall" style="all:unset;cursor:pointer;color:var(--pri);font-weight:650;font-size:13px">See all topics →</button></p>':''}`:this.empty0()}`;
  el.innerHTML=`<div class="wrap dhead"><div><p class="eyebrow">Your learning workspace</p><h1>${App.greeting()}, ${nameHtml}</h1><p class="lead">See what you know, discover what needs work, and keep moving forward.</p></div><a class="btn" href="#/quiz">${I.play} Start a quiz</a></div>
  <div class="wrap dgrid">
   <section class="nextup g-hero"><div><p class="eyebrow">Next up · ${w?'weakest topic':'get started'}</p>${w?`<h2 class="nu-t">${split(w.t)}</h2><p class="nu-s">${w.p}% accuracy so far. One focused round will move this the most.</p>`:`<h2 class="nu-t"><span>Take your first quiz</span></h2><p class="nu-s">Your weakest topic will show up here once you have answered some questions.</p>`}
     <div class="nstats"><div><b>${pct}%</b><span>Overall accuracy</span></div><div><b>${nSess}</b><span>Sessions completed</span></div><div><b>${tot}</b><span>Questions answered</span></div></div>
     <div class="row"><button class="btn" id="tq">${w?'Start topic quiz':'Start a quiz'}</button><a class="btn dk" href="#/flashcards">Review flashcards</a></div></div>
     <div class="ring"><svg viewBox="0 0 160 160" width="100%" role="img" aria-label="Overall accuracy ${pct} percent"><circle cx="80" cy="80" r="64" fill="none" stroke="#323a5a" stroke-width="14"/><circle cx="80" cy="80" r="64" fill="none" stroke="#8f95f0" stroke-width="14" stroke-linecap="round" stroke-dasharray="${dash} ${C}" transform="rotate(-90 80 80)"/></svg><div class="ring-t"><b>${pct}%</b><span>${ok} of ${tot} correct</span></div></div></section>
   <div class="sgrid g-stats">
    <div class="scard"><small>Day streak</small><b>${streak}</b><span>${App.state.days.includes(App.today())?'Keep it going tomorrow':'Study today to keep it'}</span></div>
    <div class="scard"><small>Quizzes taken</small><b>${nQuiz}</b><span>Across ${nSess} ${nSess===1?'session':'sessions'}</span></div>
    <div class="scard"><small>Cards mastered</small><b>${mastered}</b><span>${mastered?due+' due for review':'Start a flashcard deck'}</span></div>
    <div class="scard"><small>Accuracy</small><b>${pct}%</b><div class="bar6" style="margin-top:2px"><i style="width:${pct}%"></i></div></div></div>
   <aside class="card g-week"><div class="row between" style="flex-wrap:nowrap;margin-bottom:4px"><h2 style="font-size:19px;font-weight:700;letter-spacing:-.02em">This week</h2><span class="pill chipi">${streak>=3?'On a roll':'Keep going'}</span></div><p class="sub" style="margin:0 0 16px">Study streak and what to do next.</p>${App.weekRow()}
     <div class="wk-list">${sugg}<a class="item" href="#/flashcards"><span><b>Flashcards</b><small>${mastered} mastered · ${due} due</small></span><i class="chip new">Review</i></a></div></aside>
   <section class="card g-over"><div class="card-h" style="margin-bottom:6px"><div><h2>Progress overview</h2><p class="sub">A clearer picture of your board prep, one session at a time.</p></div></div>
     <div class="tabs" role="tablist">${['overview','accuracy','sessions'].map(t=>`<button role="tab" data-t="${t}" class="${this.tab===t?'on':''}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div><div style="padding-top:20px">${body}</div></section>
   <aside class="tip g-data"><span class="eyebrow">Your data</span><h3>Back up your progress</h3><p>Copy your sessions as JSON, import a backup, or reset your practice history.</p>
     <textarea class="area" id="bk" rows="4" placeholder="Your backup appears here…" spellcheck="false"></textarea><p class="hint" id="bm" aria-live="polite">${E(this.msg)}</p>
     <div class="row"><button class="btn sm" id="ex">Export</button><button class="btn ghost sm" id="im">Import</button><button class="btn ghost sm" id="rs">Reset</button></div><input type="file" id="imf" accept=".json" hidden></aside>
  </div>`;
  const $=s=>el.querySelector(s);
  // name
  const nm=$('#nm');if(nm)nm.onclick=()=>{this.editName=true;App.render()};
  const ni=$('#ni');if(ni){ni.focus();ni.select();const save=()=>{S.name=ni.value.trim();this.editName=false;App.save();App.render()};$('#ns').onclick=save;ni.onkeydown=e=>{if(e.key==='Enter')save();if(e.key==='Escape'){this.editName=false;App.render()}};$('#nc').onclick=()=>{this.editName=false;App.render()}}
  // main card + tabs + table
  $('#tq').onclick=()=>w?this.go('quiz',{subject:w.s,topic:w.t}):this.go('quiz');
  el.querySelectorAll('[data-quiz]').forEach(b=>b.onclick=()=>this.go('quiz',{subject:b.dataset.subj,topic:b.dataset.quiz}));
  el.querySelectorAll('.tabs [data-t]').forEach(b=>b.onclick=()=>{this.tab=b.dataset.t;App.render()});
  const sa=$('#seeall');if(sa)sa.onclick=()=>{this.tab='accuracy';App.render()};
  el.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{const k=b.dataset.sort;this.sort=this.sort.k===k?{k,d:-this.sort.d}:{k,d:k==='t'?1:1};App.render()});
  const sn=$('#sn');if(sn)sn.onclick=()=>{this.showNew=!this.showNew;App.render()};
  // backup
  const bk=$('#bk'),say=t=>{this.msg=t;$('#bm').textContent=t};
  const apply=txt=>{try{const d=JSON.parse(txt);if(!Array.isArray(d.history))throw 0;App.state=Object.assign(App.fresh(),d);App.migrate();App.save();this.msg='Backup imported.';App.render()}catch(x){say('That is not a valid backup. Paste the full JSON text or choose the file.')}};
  $('#ex').onclick=()=>{const t=JSON.stringify(S,null,2);bk.value=t;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download='master-the-boards-progress.json';a.click();
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>say('Backup copied and downloaded.'),()=>say('Backup downloaded. Copy it from the box if you need the text.'))};
  $('#im').onclick=()=>bk.value.trim()?apply(bk.value):$('#imf').click();
  $('#imf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>apply(r.result);r.readAsText(f)};
  $('#rs').onclick=()=>{if(confirm('Erase all progress? Your name and exam date are kept.')){const n=S.name,x=S.examDate;App.state=Object.assign(App.fresh(),{name:n,examDate:x});App.save();this.msg='';App.render()}};
 },
 empty0(){return `<div class="empty"><span class="eico">${App.I.chart}</span><div><b>No topic data yet</b><p>Take a quick quiz to see your accuracy by topic.</p><a class="link" href="#/quiz">Start a quiz →</a></div></div>`}
};
App.views.dashboard=el=>Dash.render(el);
