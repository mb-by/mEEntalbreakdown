const Cards={q:null,flip:false,IV:[0,1,3,7,14,30],
 due(s,t){const T=App.today();return App.pool(s,t).filter(q=>{const c=App.state.cards[q.id];return !c||c.due<=T})},
 render(el){if(!this.q)return this.pick(el);this.q.length?this.show(el):this.finished(el)},
 pick(el){
  const I=App.I,subj=Object.keys(CATALOG).map(k=>`<option value="${k}">${k} — ${App.esc(App.SUBJ[k].name)}</option>`).join('');
  el.innerHTML=App.head('Recall & retain','Flashcards','Spaced repetition keeps what you learn. Review what is due today.')+`
  <div class="wrap split"><section class="card set"><div class="row between" style="align-items:flex-start"><div><h2>Choose a deck</h2><p class="sub" style="margin-top:6px">Find a topic to practise at your own pace.</p></div><span class="step">01 / Select</span></div>
   <div class="two"><label>Subject<select id="fs"><option value="">Select a subject</option><option value="ALL">All subjects</option>${subj}</select></label><label>Subtopic<select id="ft" disabled><option>Choose a subject first</option></select></label></div>
   <hr><div class="grp"><div><h3>Make it fit your time</h3><p class="sub">Choose how many cards to review in this session.</p></div>
    <label>Cards per session<select id="fn" disabled><option>Choose a deck first</option></select><small id="fnh"></small></label></div>
   <p class="hint">Cards you know come back after 1, 3, 7, 14 and 30 days. Cards you miss return in this session.</p>
   <div class="deck"><div><span class="eyebrow gray">Selected deck</span><h3 id="dkt">No deck selected yet</h3><p id="dkd">Choose a subject and subtopic to see available practice cards.</p></div><div class="deckn"><b id="dkn">—</b><small>practice cards</small></div></div></section>
  <div class="aside"><div class="dark"><div class="row between"><h2>Your review queue</h2><span class="arrow">${I.layers}</span></div>
   <div><div class="big" id="dn">—</div><div class="dsub" style="margin-top:6px">cards due</div></div><p class="dsub" id="dm">No study history is available yet. Select a deck to start a practice review.</p>
   <div class="drows"><div>Subject<b id="ds">Not selected</b></div><div>Subtopic<b id="dt">Not selected</b></div><div>Mastered<b id="dmm">—</b></div><div>This session<b id="dss">—</b></div></div>
   <button class="btn block" id="fg" disabled><span>Start review</span><span style="font-size:19px">→</span></button></div>
   <div class="tip"><span class="eyebrow">Lift and repeat</span><h3>Short reviews beat long cram sessions.</h3><p>Pick a deck, test your recall, then reveal the answer. A few focused minutes can make the next review easier.</p></div></div></div>
  <div class="mbar-sp"></div><div class="mbar"><button class="btn block" id="fg2" disabled><span>Start review</span><span style="font-size:19px">→</span></button></div>`;
  const $=i=>el.querySelector('#'+i);
  const ses=()=>{$('dss').textContent=$('fn').disabled?'—':$('fn').value+' cards'};
  const upd=()=>{
   const s=$('fs').value,t=$('ft').value;
   if(!s){$('ft').disabled=true;$('ft').innerHTML='<option>Choose a subject first</option>';
    $('dkt').textContent='No deck selected yet';$('dkd').textContent='Choose a subject and subtopic to see available practice cards.';$('dkn').textContent='—';$('fn').disabled=true;$('fn').innerHTML='<option>Choose a deck first</option>';$('fnh').textContent='';$('dss').textContent='—';
    $('dn').textContent='—';$('dm').textContent='No study history is available yet. Select a deck to start a practice review.';$('ds').textContent=$('dt').textContent='Not selected';$('dmm').textContent='—';
    $('fg').disabled=$('fg2').disabled=true;return}
   const pool=App.pool(s,t),n=this.due(s,t).length,ms=pool.filter(c=>(App.state.cards[c.id]||{}).box>=4).length;
   $('dkt').textContent=(s==='ALL'?'All subjects':s)+' — '+(t&&t!=='ALL'?t:'All subtopics');$('dkd').textContent=pool.length+' cards in this deck · '+n+' due today.';$('dkn').textContent=pool.length;
   $('dn').textContent=n;$('dm').textContent=n?n+' cards are ready for review.':'You are all caught up. Check back later.';
   $('ds').textContent=s==='ALL'?'All subjects':App.SUBJ[s].name;$('dt').textContent=t&&t!=='ALL'?t:'All subtopics';$('dmm').textContent=ms+' cards';
   $('fg').disabled=$('fg2').disabled=!n;
   const L=[5,10,15,20,25,30,50,75,100].filter(x=>x<n).concat(n),def=L.filter(x=>x<=10).pop()||L[0];
   if(n){$('fn').disabled=false;$('fn').innerHTML=L.map(x=>`<option value="${x}"${x===def?' selected':''}>${x} cards${x===n?' (all due)':''}</option>`).join('')}
   else{$('fn').disabled=true;$('fn').innerHTML='<option>No cards due</option>'}
   $('fnh').textContent=n?'Up to '+n+' due cards available.':'Nothing due in this deck right now.';ses();
  };
  $('fs').onchange=()=>{const s=$('fs').value;
   if(!s||s==='ALL'){$('ft').innerHTML='<option value="ALL">All subtopics</option>';$('ft').disabled=true;if(!s)$('ft').innerHTML='<option>Choose a subject first</option>'}
   else{$('ft').innerHTML=App.subOpts(s);$('ft').disabled=false}upd()};
  $('ft').onchange=upd;
  $('fn').onchange=ses;
  $('fg2').onclick=()=>$('fg').click();
  $('fg').onclick=()=>{this.begin($('fs').value,$('ft').value,+$('fn').value||999)};
 },
 begin(s,t,n){this.last={s,t,n};this.q=App.shuffle(this.due(s,t)).slice(0,n).map(x=>App.shuf(x));this.total=this.q.length;this.flip=false;App.render()},
 show(el){
  const q=this.q[0];
  el.innerHTML=`<div class="narrow"><div class="row between"><span class="eyebrow">Flashcards</span><span class="pill">${this.q.length} left</span></div>
  <div class="fc ${this.flip?'flip':''}" id="fc"><div class="fc-in"><div class="face"><span class="tag">${App.esc(q.subtopic)}</span><p class="qtext">${q.question}</p>${Object.entries(q.choices).map(([k,v])=>`<div class="opt" style="cursor:inherit"><span class="let">${k}</span><span>${v}</span></div>`).join('')}<p class="sm mute" style="margin-top:14px">Tap the card to reveal the answer</p></div>
  <div class="face back"><span class="eyebrow">Answer</span><p class="qtext"><b>${q.answer}. ${q.choices[q.answer]}</b></p>${App.solHtml(q)}${App.calcHtml(q)}${q.explanations?`<p class="eyebrow gray" style="margin-top:16px">Why each choice</p>${Object.keys(q.choices).map(k=>App.optHtml(q,k,k===q.answer?'right':'')).join('')}`:(q.solution||q.calculator?'':'<p class="sm mute">No solution added yet.</p>')}</div></div></div>
  <div class="row" id="rt" style="visibility:${this.flip?'visible':'hidden'};justify-content:center"><button class="btn bad" data-r="0">Again</button><button class="btn" data-r="1">Good</button><button class="btn ok" data-r="2">Easy</button></div>
  <p class="sm mute" style="text-align:center;margin-top:16px"><a class="link" href="#/flashcards" id="bk" style="color:var(--mute)">← Back to decks</a></p></div>`;
  el.querySelector('#fc').onclick=()=>{this.flip=!this.flip;el.querySelector('#fc').classList.toggle('flip',this.flip);el.querySelector('#rt').style.visibility=this.flip?'visible':'hidden'};
  el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>this.rate(+b.dataset.r));
  el.querySelector('#bk').onclick=e=>{e.preventDefault();this.q=null;App.render()};
 },
 rate(r){
  const q=this.q.shift(),c=App.state.cards[q.id]||{box:0};
  if(r===0){c.box=0;c.due=App.today();this.q.push(q)}
  else{c.box=Math.min(5,c.box+r);const d=new Date();d.setDate(d.getDate()+this.IV[c.box]);c.due=App.ymd(d)}
  App.state.cards[q.id]=c;if(!this.q.length){(App.state.fsessions=App.state.fsessions||[]).push({d:App.today(),n:this.total})}App.mark();App.save();this.flip=false;App.render();
 },
 finished(el){
  const L=this.last||{s:'ALL',t:'ALL',n:10},more=this.due(L.s,L.t).length;
  el.innerHTML=`<div class="narrow"><div class="dark" style="text-align:center;justify-items:center;padding:48px 28px"><span class="eyebrow" style="color:#8f95f0">Session complete</span><div class="big">${this.total} ${this.total===1?'card':'cards'}</div><p class="dsub">reviewed. ${more?more+' more '+(more===1?'card is':'cards are')+' due in this deck.':'You are all caught up in this deck.'}</p>
  <div class="row" style="justify-content:center">${more?`<button class="btn" id="mr">Review ${Math.min(L.n,more)} more</button>`:''}<button class="btn ghost" id="b">Back to decks</button></div></div></div>`;
  el.querySelector('#b').onclick=()=>{this.q=null;App.render()};
  const m=el.querySelector('#mr');if(m)m.onclick=()=>this.begin(L.s,L.t,L.n);
 }
};
App.views.flashcards=el=>Cards.render(el);
