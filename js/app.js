// Screens, scoring, falling-letters game and paragraph practice
const $=s=>document.querySelector(s),app=$('#app');
let save={xp:0,stars:{},best:0,wpm:0,open:false,sound:true,lang:'bn',theme:'',days:[],para:null,input:'auto'};
try{Object.assign(save,JSON.parse(localStorage.getItem('okkhor')||'{}'))}catch(e){}
const persist=()=>{try{localStorage.setItem('okkhor',JSON.stringify(save))}catch(e){}};
const isDark=()=>save.theme?save.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
const tx=(b,e)=>save.lang==='en'?e:b;
const show=c=>/^[\u0981-\u0983\u09BE-\u09CD\u09D7]|^র্$/.test(c)?'◌'+c:c===' '?'␣':c;
const pick=a=>a[Math.random()*a.length|0];
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);

let ac,clickBuf;
function click(){
  if(!save.sound)return;
  try{
    ac=ac||new AudioContext();ac.resume();
    const play=()=>{const n=ac.createBufferSource();n.buffer=clickBuf;n.connect(ac.destination);n.start()};
    if(clickBuf)return play();
    ac.decodeAudioData(Uint8Array.from(atob(KEY_SOUND),c=>c.charCodeAt(0)).buffer,b=>{clickBuf=b;play()});
  }catch(e){}
}
// one click for every key press on a practice screen, physical or on-screen
addEventListener('keydown',e=>{if((run&&!run.over||game||para&&!para.over||zenOn)&&!e.repeat)click()},true);
addEventListener('pointerdown',e=>{if(e.target.closest('.k'))click()},true);

let run=null,game=null,para=null,zenOn=false,mods={shift:false};
// the announcement strip and copyright footer belong to the home page only
const homeOnly=on=>$('footer').hidden=$('.notice').hidden=!on;
function tab(n){closeKbd();stopGame();run=null;para=null;app.dataset.page=n;homeOnly(n==='home');document.body.classList.toggle('zen',n==='zen');zenOn=n==='zen';
  // keep the page on refresh
  try{history.replaceState(null,'',n==='home'?location.pathname+location.search:'#'+n)}catch(e){}
  ['home','para','rain'].forEach(x=>$('#t-'+x).setAttribute('aria-current',x===n?'page':'false'))}

function keyboard(newKeys=[]){
  const fresh=new Set(newKeys.flatMap(c=>keys(c).map(k=>k.c)));
  return '<div class="kb">'+ROWS.map(r=>'<div class="kr">'+r.map(c=>{
    if(c==='Shift')return '<button class="k wide" data-k="Shift">Shift</button>';
    if(c==='Space')return '<button class="k space" data-k="Space" aria-label="Space">'+T('স্পেস','Space')+'</button>';
    const v=L[c];
    return `<button class="k${fresh.has(c)?' new':''}" data-k="${c}"><span class="e">${NAME(c)}</span><span class="s">${show(v[1])}</span><span class="m">${show(v[0])}</span></button>`
  }).join('')+'</div>').join('')+'</div>';
}
function highlight(k){
  document.querySelectorAll('.k.hl').forEach(e=>e.classList.remove('hl'));
  if(!k)return '';
  const q=n=>document.querySelector(`[data-k="${n}"]`);
  q(k.c)?.classList.add('hl');
  if(k.sh)q('Shift')?.classList.add('hl');
  if(k.c==='Space')return T('বুড়ো আঙুলে স্পেস চাপো','Press Space with your thumb');
  const key=NAME(k.c),finger=Object.keys(FINGER).find(f=>FINGER[f].includes(key));
  return `<b>${show(k.ch)}</b> = ${k.sh?'Shift + ':''}${key} · ${L2(finger)}`;
}

function home(){
  tab('home');
  const passed=i=>save.stars[i]>0, nextI=LESSONS.findIndex((_,i)=>!passed(i));
  const count=LESSONS.filter((_,i)=>passed(i)).length;
  const nx=nextI<0?0:nextI;
  app.innerHTML=`<section class="hero"><div class="box"><div>
    <h1>${T('আঙুলে আসুক<br>বাংলা।','Bangla at your<br>fingertips.')}</h1>
    <p>${T('বিজয় কিবোর্ডে টাইপিং শেখো ছোট ছোট লেসনে। কোনো বাংলা সফটওয়্যার ইনস্টল করতে হবে না।','Learn Bijoy keyboard typing in short lessons. No Bangla software to install.')}</p>
    <div class="row"><button class="go" id="go">${count?T('লেসন '+bn(nx+1)+' চালিয়ে যাও','Continue lesson '+(nx+1)):T('শুরু করো, একদম ফ্রি','Start, completely free')}</button><button id="go2">${T('অনুচ্ছেদ লেখো','Type a paragraph')}</button></div></div>
    <div class="stage" aria-hidden="true"><div class="mock"><b>${T('অনুশীলন','Practice')}</b><div class="word">বাংলা</div><div class="bar"><i style="width:62%"></i></div>
      <div class="keys">${['প','ট','চ','জ','হ','গ','ব','ক','ত','দ','ন','ম'].map(c=>`<span class="${c==='ব'?'on':''}">${c}</span>`).join('')}</div></div>
      <span class="chip c0" style="left:0;top:0">অ</span><span class="chip c2" style="right:0;top:6px;animation-delay:-2s">ক</span><span class="chip c3" style="right:4px;bottom:0;animation-delay:-4s">ম</span></div>
  </div></section>
  <div class="box" style="padding-bottom:56px">
  <p class="tally"><span>${T('শেষ করেছ','Finished')} <b>${num(count)}/${num(LESSONS.length)}</b> ${T('লেসন','lessons')}</span><span>${T('পয়েন্ট','Points')} <b>${num(save.xp)}</b></span><span>${T('সেরা গতি','Best speed')} <b>${num(save.wpm)}</b> WPM</span><span>${T('অনুশীলনের দিন','Practice days')} <b>${num(save.days.length)}</b></span></p>
  <div class="bar"><i style="width:${count/LESSONS.length*100}%"></i></div>
  ${LESSONS.map((l,i)=>{
    const lock=!(save.open||i===0||passed(i)||passed(i-1)),u=Object.keys(UNITS).filter(k=>+k<=i).length-1;
    const art=l.keys.length>4?show(l.keys[0])+' … '+show(l.keys.at(-1)):l.keys.map(show).join(' ')||T('বাক্য','Sentences');
    return (UNITS[i]?`${i?'</div></section>':''}<section class="unit"><h2>${L2(UNITS[i])}</h2><div class="list">`:'')+
    `<button class="lesson ${i===nextI?'next':''}" data-l="${i}" ${lock?'disabled':''}><span class="art c${u}">${art}</span><span class="txt"><b>${L2(l.name)}</b><small><span>${T('লেসন','Lesson')} ${num(i+1)}</span><span>${lock?T('বন্ধ','Locked'):'★'.repeat(save.stars[i]||0)+'☆'.repeat(3-(save.stars[i]||0))}</span></small></span></button>`
  }).join('')}</div></section>
  <p class="row panel"><button class="link" id="open">${save.open?T('লেসন আবার বন্ধ রাখো','Lock lessons again'):T('সব লেসন খুলে দেখো','Unlock all lessons')}</button><button class="link" id="reset">${T('অগ্রগতি মুছে ফেলো','Erase progress')}</button></p></div>`;
  $('#go').onclick=()=>start(nx);$('#go2').onclick=()=>paragraph();
  app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>start(+b.dataset.l));
  $('#open').onclick=()=>{save.open=!save.open;persist();home()};
  $('#reset').onclick=e=>{if(e.currentTarget.dataset.sure){save={xp:0,stars:{},best:0,wpm:0,open:false,sound:save.sound,lang:save.lang,theme:save.theme,hist:[],days:[]};persist();home()}else{e.currentTarget.dataset.sure=1;e.currentTarget.innerHTML=T('নিশ্চিত? আবার চাপো','Sure? Press again')}};
}

function start(i){
  const l=LESSONS[i],ks=known(i);
  const dress=dresser(i);
  // letter drill: each new key alone (vowel signs ride on a known consonant)
  let drill=shuffle(l.keys.flatMap(c=>[c,c,c]).map(dress)).slice(0,18);
  const stages=[];
  if(l.keys.length){stages.push(['চেনো',l.keys.map(dress)],['অনুশীলন',drill])}
  stages.push(['শব্দ',l.keys.length?shuffle(l.words):l.words]);
  stages.push(['টাইপ করি',drillLines(i)]);
  tab('home');app.dataset.page='para';homeOnly(false);
  run={i,stages,s:0,n:0,p:0,hit:0,miss:0,combo:0,maxCombo:0,t0:0,spaces:0};
  app.innerHTML=`<section class="panel"><div class="row between"><h2>${T('লেসন','Lesson')} ${num(i+1)}: ${L2(l.name)}</h2><span id="meta" class="mute"></span></div>
  <div class="bar" style="margin:8px 0"><i id="prog"></i></div>
  <p class="mute" style="text-align:center">${T('বিজয় নিয়ম: ি ে ৈ চাপবে বর্ণের <b>আগে</b> · ো = ে + বর্ণ + া · স্বরবর্ণ = ্ (G) + কার · রেফ বর্ণের <b>পরে</b>','Bijoy rules: press ি ে ৈ <b>before</b> the letter · ো = ে + letter + া · vowel = ্ (G) + sign · reph <b>after</b> the letter')}</p><div id="work"><div class="target" id="target"></div><div class="tiles" id="tiles"></div><div class="typed" id="typed"></div><input id="cap" class="cap" hidden autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="${tx('এখানে লেখো','Type here')}" placeholder="${tx('তোমার বাংলা সফটওয়্যারে এখানে লেখো','Type here with your Bangla software')}"><p class="hint" id="hint"></p></div><div id="break" hidden></div></section><div id="kbw">${keyboard(l.keys)}</div>`;
  bindKeys();render();scrollTo(0,0);
  $('#cap').oninput=softLesson;syncCap();
}
const cur=()=>run.stages[run.s][1][run.n];
// the part-2 stage shows a whole line, typed with spaces
const isDrill=()=>run.s===run.stages.length-1;
function render(){
  const [name,items]=run.stages[run.s],w=cur(),ks=keys(w),target=$('#target');
  let from=0,to=ks.length;
  if(isDrill()){
    // done words turn green, the current word is marked, tiles show only that word
    const space=j=>ks[j].c==='Space';
    for(let j=0;j<run.p;j++)if(space(j))from=j+1;
    for(let j=from;j<ks.length;j++)if(space(j)){to=j+1;break}
    const at=ks.slice(0,from).filter(k=>k.c==='Space').length;
    target.innerHTML=w.split(' ').map((x,j)=>`<span class="${j<at?'done':j===at?'cur':''}">${x}</span>`).join(' ');
  }else target.textContent=[...w].length===1?show(w):w;
  target.classList.toggle('line',isDrill());
  $('#tiles').innerHTML=ks.slice(from,to).map((k,j)=>`<span class="tile ${j+from<run.p?'ok':j+from===run.p?'now':''}">${show(k.ch)}</span>`).join('');
  const last=ks.slice(0,run.p).reverse().find(k=>k.end);
  $('#typed').textContent=last?fix(w).slice(0,last.end):'';
  $('#meta').innerHTML=`${L2(name)} ${num(run.n+1)}/${num(items.length)} · ${T('কম্বো','Combo')} ${num(run.combo)}`;
  const done=run.stages.slice(0,run.s).reduce((a,s)=>a+s[1].length,0)+run.n,all=run.stages.reduce((a,s)=>a+s[1].length,0);
  $('#prog').style.width=done/all*100+'%';
  $('#hint').innerHTML=highlight(ks[run.p]);
}
function type(c,sh){
  if(para){paraKey(c,sh);return}
  if(game){shoot(c,sh);return}
  if(!run||run.over||run.paused)return;
  const ks=keys(cur()),want=ks[run.p];
  if(!run.t0)run.t0=Date.now();
  if(c===want.c&&(c==='Space'||sh===want.sh)){
    $('#target').classList.remove('shake'); // a right key clears the red
    run.p++;run.hit++;run.combo++;run.maxCombo=Math.max(run.maxCombo,run.combo);
    if(run.p===ks.length)nextItem();else render();
  }else{
    run.miss++;run.combo=0;render();
    const t=$('#target');t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');
  }
}
const tick_mark='<svg class="done-mark" viewBox="0 0 80 80" width="96" height="96" aria-hidden="true"><circle cx="40" cy="40" r="35" pathLength="1"/><path d="m24 41 11 11 22-23" pathLength="1"/></svg>';
function partBreak(){
  run.paused=Date.now();
  $('#work').hidden=$('#kbw').hidden=true;
  const b=$('#break');b.hidden=false;
  b.innerHTML=`<div class="enter">${tick_mark}<h2>${T('প্রথম অংশ শেষ!','Part 1 complete!')}</h2><p class="mute">${T('এবার কিছু লিখে দেখি। প্রতিটি শব্দের পরে স্পেস চাপো।','Now let’s type something. Press Space between words.')}</p><p><button class="go" id="part2">${T('চলো লিখি','Let’s type')} (Enter)</button></p></div>`;
  confetti(24);
  $('#part2').onclick=()=>{
    run.t0+=Date.now()-run.paused;run.paused=0; // reading time does not count against speed
    b.hidden=true;$('#work').hidden=$('#kbw').hidden=false;render();syncCap();
    $('#work').classList.add('enter');
  };
}
function confetti(n){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const colors=['#1570e0','#ffc531','#ff5d8f','#35c27a','#a855f7'];
  for(let i=0;i<n;i++){
    const s=document.createElement('i');s.className='confetti';s.style.background=colors[i%colors.length];
    s.style.left=Math.random()*100+'vw';document.body.append(s);
    const ms=1400+Math.random()*1100;
    s.animate([{transform:'translateY(-20px) rotate(0)',opacity:1},{transform:`translate(${(Math.random()-.5)*160}px,${innerHeight*.85}px) rotate(${Math.random()*900-450}deg)`,opacity:0}],{duration:ms,easing:'cubic-bezier(.3,.4,.7,1)',fill:'forwards'});
    setTimeout(()=>s.remove(),ms);
  }
}
function nextItem(){
  run.p=0;run.n++;
  if(run.n===run.stages[run.s][1].length){run.n=0;run.s++;if(run.s===run.stages.length){finish();return}
    if(isDrill()){render();partBreak();return}}
  render();
}
function finish(){
  run.over=true;
  const i=run.i,acc=Math.round(run.hit/(run.hit+run.miss)*100),mins=Math.max((Date.now()-run.t0)/60000,.05);
  const wpm=Math.round(run.hit/5/mins),stars=acc>=95?3:acc>=85?2:acc>=70?1:0,xp=stars?run.hit+run.maxCombo+stars*20:10;
  save.stars[i]=Math.max(save.stars[i]||0,stars);save.xp+=xp;save.wpm=Math.max(save.wpm,wpm);
  const d=new Date().toDateString();if(!save.days.includes(d))save.days.push(d);persist();
  const more=stars&&i<LESSONS.length-1;
  app.innerHTML=`<section class="panel enter" style="text-align:center">${stars?tick_mark:''}<h2>${stars?T('লেসন সম্পন্ন!','Lesson complete!'):T('আরেকবার চেষ্টা করো','Try once more')}</h2>
  <div class="big stars">${[0,1,2].map(n=>`<span class="${n<stars?'won':''}" style="animation-delay:${.5+n*.25}s">${n<stars?'★':'☆'}</span>`).join('')}</div>
  <p>${T('নির্ভুলতা','Accuracy')} ${num(acc)}% · ${T('গতি','Speed')} ${num(wpm)} WPM · ${T('সেরা কম্বো','Best combo')} ${num(run.maxCombo)} · +${num(xp)} XP</p>
  <p class="mute">${stars===3?T('দারুণ! হাত একদম ঠিক জায়গায় আছে।','Great! Your hands are in the right place.'):stars?T('৯৫% নির্ভুল হলে ৩ তারা পাবে।','Reach 95% accuracy for 3 stars.'):T('পাশ করতে ৭০% নির্ভুলতা লাগবে। আগে ঠিক চাবি, পরে গতি।','You need 70% accuracy to pass. Right keys first, speed later.')}</p>
  <div class="row" style="justify-content:center"><button id="again">${T('আবার করো','Do it again')}</button>${more?'<button class="go" id="nx">'+T('পরের লেসন','Next lesson')+' (Enter)</button>':''}</div></section>`;
  if(stars)confetti(stars*30);
  $('#again').onclick=()=>start(i);if(more)$('#nx').onclick=()=>start(i+1);
}

function stopGame(){if(game){cancelAnimationFrame(game.raf);game=null}}

function setMods(){document.querySelector('[data-k="Shift"]')?.classList.toggle('new',mods.shift)}
function bindKeys(){
  mods={shift:false};
  app.querySelectorAll('.k').forEach(b=>b.onclick=()=>{
    const k=b.dataset.k;
    if(k==='Shift'){mods.shift=!mods.shift;return setMods()}
    const sh=mods.shift?1:0;mods={shift:false};setMods();type(k,sh);
  });
}
addEventListener('keydown',e=>{
  if(!run&&!game)return;
  if(e.key==='Escape')return home();
  if(e.target.closest&&e.target.closest('nav,.notice'))return;
  if(run&&run.paused){if(e.key==='Enter'&&!e.repeat){e.preventDefault();$('#part2').click()}return}
  if(run&&run.over){if(e.key==='Enter'&&$('#nx')){e.preventDefault();$('#nx').click()}return}
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(choice.input==='auto'){
    const bangla=e.keyCode===229||e.key.length===1&&e.key.charCodeAt(0)>127;
    if(bangla&&!detected){detected=true;syncCap();
      if(e.key.length===1){e.preventDefault();const b=$('#cap');b.value+=e.key;b.oninput()}
      return}
    if(!bangla&&detected&&/^[a-z]$/i.test(e.key)){detected=false;syncCap()}
  }
  // with software typing, the capture box does the reading
  if(soft()){if(e.target.id!=='cap')$('#cap')?.focus({preventScroll:true});return}
  if(e.code!=='Space'&&!L[e.code])return;
  e.preventDefault();
  if(!e.repeat)type(e.code,e.code!=='Space'&&e.shiftKey?1:0);
});
// ---------- paragraph practice ----------
const TIMES=[15,30,60,120],COUNTS=[10,25,50,100];
const LEVEL_NAMES={easy:['সহজ','Easy'],medium:['মাঝারি','Medium'],hard:['কঠিন','Hard']};
const SIZE_NAMES={low:['ছোট','Short'],medium:['মাঝারি','Medium'],high:['বড়','Long']};
const clampSecs=v=>Math.min(3600,Math.max(5,Math.round(+v)||60));
const clampCount=v=>Math.min(500,Math.max(5,Math.round(+v)||25));
let choice={mode:'time',level:'easy',size:'low',secs:60,words:25,input:'auto',screen:true,current:''};
{const s=save.para||{};
  if(Object.hasOwn(LEVEL_NAMES,s.level))choice.level=s.level;
  if(Object.hasOwn(SIZE_NAMES,s.size))choice.size=s.size;
  if(s.mode==='words')choice.mode=s.mode;
  if(s.secs)choice.secs=clampSecs(s.secs);
  if(s.words)choice.words=clampCount(s.words);
  if(['auto','site','soft'].includes(save.input))choice.input=save.input;}
const timed=()=>choice.mode==='time';
// true while what is typed can still become the word
function onTrack(word,now){
  if(word.startsWith(now))return true;
  const ks=keys(word);return ks.some((_,i)=>compose(ks.slice(0,i+1))===now);
}
function paragraph(keep){
  tab('para');
  const coarse=matchMedia('(pointer:coarse)').matches;
  if(keep!==true||!choice.current){
    let text;do text=timed()?makeParagraph(choice.level,choice.size):makeWords(choice.level,choice.words);while(text===choice.current);
    choice.current=text;
  }
  const words=norm(choice.current).trim().split(/\s+/);
  const opt=(v,b,e)=>`<option value="${v}" data-bn="${b}" data-en="${e}"></option>`;
  const btn=(key,v,label)=>`<button data-${key}="${v}" aria-pressed="${choice[key]===v}">${label}</button>`;
  const group=(b,e,inner)=>`<div class="seg" role="group" aria-label="${tx(b,e)}">${inner}</div>`;
  const key=timed()?'secs':'words',list=timed()?TIMES:COUNTS,own=!list.includes(choice[key]);
  const sliders='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';
  app.innerHTML=`<section class="panel"><div id="practice">
  <div class="fold" id="controls"><div><div class="pad">
  <div class="opts spread">
    ${group('মোড','Mode',btn('mode','time',T('সময় সীমা','Time limit'))+btn('mode','words',T('শব্দ সীমা','Word limit'))+btn('mode','zen',T('জেন মোড','Zen mode')))}
    <div class="row"><button id="fresh" class="go">${T('নতুন অনুচ্ছেদ','New paragraph')}</button><button id="redo">${T('আবার শুরু','Restart')}</button></div>
  </div>
  <div class="opts spread">
    ${group(timed()?'সময় (সেকেন্ড)':'শব্দ সংখ্যা',timed()?'Time (seconds)':'Number of words',list.map(v=>btn(key,v,num(v))).join('')+`<button id="tune" aria-expanded="false" aria-pressed="${own}">${sliders} ${own?num(choice[key]):T('কাস্টম','Custom')}</button>`)}
    <div class="row">${group('কঠিনতা','Difficulty',Object.entries(LEVEL_NAMES).map(([k,v])=>btn('level',k,T(...v))).join(''))}
    ${timed()?group('দৈর্ঘ্য','Length',Object.entries(SIZE_NAMES).map(([k,v])=>btn('size',k,T(...v))).join('')):''}</div>
  </div>
  <form id="custom" class="row" hidden><label>${timed()?T('সময় (৫ থেকে ৩৬০০ সেকেন্ড)','Time (5 to 3600 seconds)'):T('শব্দ (৫ থেকে ৫০০)','Words (5 to 500)')} <input id="amount" type="number" min="5" max="${timed()?3600:500}" required value="${choice[key]}"></label><button class="go">${T('ঠিক আছে','Set')}</button></form>
  </div></div></div>
  <div id="passage"></div>
  <textarea id="box" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" aria-label="Type here" data-bn="এখানে টাইপ করা শুরু করো। প্রথম অক্ষরেই সময় শুরু হবে।" data-en="Start typing. The timer starts with your first key."></textarea>
  <p class="tally" id="live"></p><p class="hint" id="hint"></p>
  <p><button class="go" id="done">${T('শেষ করো','Finish')}</button> <button class="link" id="scr"></button> <span class="esc mute">${T('Esc চাপলে আবার শুরু','Press Esc to restart')}</span></p>
</div><div id="result" hidden></div></section><div id="kbw">${keyboard()}</div>`;
  const pass=$('#passage');
  const spans=words.map(w=>{const e=document.createElement('span');e.textContent=w;pass.append(e,' ');return e});
  para={words,spans,st:fresh(),hist:[],t0:0,over:false,last:'',keys:0,wrong:0,skipped:0,fixes:0,checked:0,bad:new Map(),samples:[]};
  const box=$('#box');
  bindKeys();
  relabel();
  const set=(k,v)=>{choice[k]=v;save.para={mode:choice.mode,level:choice.level,size:choice.size,secs:choice.secs,words:choice.words};persist();paragraph(k==='secs')};
  app.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>b.dataset.mode==='zen'?zen():set('mode',b.dataset.mode));
  app.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>set('level',b.dataset.level));
  app.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>set('size',b.dataset.size));
  app.querySelectorAll('[data-secs]').forEach(b=>b.onclick=()=>set('secs',+b.dataset.secs));
  app.querySelectorAll('[data-words]').forEach(b=>b.onclick=()=>set('words',+b.dataset.words));
  $('#tune').onclick=e=>{const f=$('#custom');f.hidden=!f.hidden;e.currentTarget.setAttribute('aria-expanded',!f.hidden);if(!f.hidden)$('#amount').select()};
  $('#custom').onsubmit=e=>{e.preventDefault();const v=$('#amount').value;timed()?set('secs',clampSecs(v)):set('words',clampCount(v))};
  $('#fresh').onclick=()=>paragraph();$('#redo').onclick=()=>paragraph(true);$('#done').onclick=paraEnd;
  const screen=()=>{const on=choice.screen;$('#kbw').hidden=!on;box.inputMode=coarse&&on&&!soft()?'none':'text';$('#scr').innerHTML=on?T('স্ক্রিন কিবোর্ড লুকাও','Hide screen keyboard'):T('স্ক্রিন কিবোর্ড দেখাও','Show screen keyboard')};
  $('#scr').onclick=()=>{choice.screen=!choice.screen;screen();box.focus()};
  screen();
  box.onpaste=box.ondrop=e=>e.preventDefault();
  box.onkeydown=e=>{
    if(e.key==='Escape'&&para&&!para.over){e.preventDefault();return paragraph(true)}
    if(!para||para.over||choice.input==='soft'||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Backspace'){if(para.hist.length&&box.value===para.st.t+para.st.pre){e.preventDefault();para.st=para.hist.pop();paint()}return}
    if(e.key.length!==1||(choice.input==='auto'&&e.key.charCodeAt(0)>127))return;
    if(e.code!=='Space'&&!L[e.code])return;
    e.preventDefault();
    paraKey(e.code,e.code!=='Space'&&e.shiftKey?1:0);
  };
  box.oninput=check;
  update();box.focus({preventScroll:true});
}
function paraKey(c,sh){
  if(!para||para.over)return;
  const box=$('#box'),p=para;
  if(box.value!==p.st.t+p.st.pre){p.st=fresh(box.value);p.hist=[]}
  p.hist.push(p.st);p.st=feed(p.st,c==='Space'?' ':L[c][sh]);
  paint();
}
function paint(){const box=$('#box');box.value=para.st.t+para.st.pre;box.scrollTop=box.scrollHeight;check()}
const typedWords=()=>norm($('#box').value).replace(/^\s+/,'').split(/\s+/);
// every wrong key counts, even if fixed later; so does leaving a word unfinished
function check(){
  const p=para;if(!p||p.over)return;
  const value=norm($('#box').value),t=typedWords(),n=p.words.length,done=t.length-1;
  if(!p.t0&&value){p.t0=Date.now();focusView()}
  if(value.length<p.last.length)p.fixes++;
  else if(value!==p.last){
    p.keys++;
    const i=Math.min(done,n-1),now=t[done];
    if(now&&done<n&&!onTrack(p.words[i],now)){p.wrong++;p.bad.set(i,now)}
  }
  for(;p.checked<Math.min(done,n);p.checked++){
    const i=p.checked,w=p.words[i];
    if(t[i]!==w){if(w.startsWith(t[i])){p.skipped++;p.keys++}p.bad.set(i,t[i])}
  }
  p.last=value;
  update();
  if(t.length>n||(t.length===n&&t[n-1]===p.words[n-1]))paraEnd();
}
// once typing starts, the options fold away and the live numbers glide above the paragraph
function focusView(){
  const live=$('#live'),from=live.getBoundingClientRect().top;
  $('#controls').inert=true;
  $('#passage').before(live);
  $('#practice').classList.add('typing');
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return scrollTo(0,0);
  live.animate([{transform:`translateY(${from-live.getBoundingClientRect().top}px)`},{transform:'none'}],{duration:550,easing:'cubic-bezier(.3,.7,.2,1)'});
  scrollTo({top:0,behavior:'smooth'});
}
function score(){
  const p=para,t=typedWords(),done=t.length-1;let good=0,chars=0;
  p.words.forEach((w,i)=>{if((i<done||i===done)&&t[i]===w){good++;chars+=w.length+1}});
  let sec=p.t0?(Date.now()-p.t0)/1000:0;if(timed())sec=Math.min(sec,choice.secs);
  const mistakes=p.wrong+p.skipped;
  return {t,done,good,sec,mistakes,wpm:sec>1?Math.round(chars/5/(sec/60)):0,acc:p.keys?Math.max(0,Math.round((p.keys-mistakes)/p.keys*100)):100};
}
function update(){
  if(!para||para.over)return;
  const r=score(),cur=Math.min(r.done,para.words.length-1),now=r.t[cur]||'',word=para.words[cur],ok=onTrack(word,now);
  para.spans.forEach((e,i)=>e.className=i<r.done?(r.t[i]===para.words[i]?'good':'bad'):i===cur?(ok?'cur':'cur bad'):'');
  const pass=$('#passage');pass.scrollTop=para.spans[cur].offsetTop-pass.clientHeight/3;
  const time=timed()?Math.ceil(choice.secs-r.sec):Math.floor(r.sec);
  $('#live').innerHTML=`<span>${timed()?T('বাকি সময়','Time left'):T('সময়','Time')} <b>${num(time)}</b></span>${timed()?'':`<span>${T('শব্দ','Words')} <b>${num(r.done)}/${num(para.words.length)}</b></span>`}<span>WPM <b>${num(r.wpm)}</b></span><span>${T('নির্ভুলতা','Accuracy')} <b>${num(r.acc)}%</b></span><span>${T('ভুল','Mistakes')} <b>${num(r.mistakes)}</b></span>`;
  const ks=keys(word);let k=-1;for(let i=ks.length;i>=0;i--)if(compose(ks.slice(0,i))===now){k=i;break}
  $('#hint').innerHTML=!ok?T('ভুল হয়েছে। Backspace দিয়ে ঠিক করো।','Wrong. Fix it with Backspace.'):highlight(k<0?null:k<ks.length?ks[k]:{ch:' ',c:'Space',sh:0});
  if(!ok)highlight(null);
}
function chart(title,vals,max){
  if(!vals.length)return '';
  const top=max||Math.max(10,...vals),x=i=>vals.length<2?160:34+i*276/(vals.length-1),y=v=>110-v/top*95;
  return `<figure class="chart"><figcaption>${title}</figcaption><svg viewBox="0 0 320 120"><path d="M34 15V110H314" fill="none" stroke="var(--line)"/><text x="2" y="19">${top}</text><text x="20" y="113">0</text><polyline points="${vals.map((v,i)=>x(i)+','+y(v)).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>${vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="var(--blue)"><title>${v}</title></circle>`).join('')}</svg></figure>`;
}
const sample=r=>para.samples.push([r.wpm,r.acc,r.mistakes]);
function paraEnd(){
  const p=para;if(!p||p.over||!p.t0)return;
  const r=score();sample(r);p.over=true;
  save.hist=[...(save.hist||[]),{w:r.wpm,a:r.acc,m:r.mistakes}].slice(-20);
  save.wpm=Math.max(save.wpm,r.wpm);save.xp+=r.good*3;const d=new Date().toDateString();if(!save.days.includes(d))save.days.push(d);persist();
  const timeUp=timed()&&r.sec>=choice.secs;
  $('#box').readOnly=true;$('#box').blur();highlight(null);
  const col=i=>p.samples.map(s=>s[i]),h=save.hist;
  const res=$('#result');
  res.innerHTML=`<h2>${timeUp?T('সময় শেষ!','Time’s up!'):T('ফলাফল','Result')}</h2>
  <div class="score"><div><b>${num(r.wpm)}</b><span>WPM</span></div><div><b>${num(r.acc)}%</b><span>${T('নির্ভুলতা','Accuracy')}</span></div></div><p class="tally"><span>${T('সময় লেগেছে (সেকেন্ড)','Time taken (seconds)')} <b>${num(Math.round(r.sec))}</b></span><span>${T('সঠিক শব্দ','Correct words')} <b>${num(r.good)}/${num(p.words.length)}</b></span><span>${T('ভুল চাবি','Wrong keys')} <b>${num(p.wrong)}</b></span><span>${T('অসম্পূর্ণ শব্দ','Unfinished words')} <b>${num(p.skipped)}</b></span><span>${T('সংশোধন','Corrections')} <b>${num(p.fixes)}</b></span><span>${T('সেরা','Best')} WPM <b>${num(Math.max(...h.map(x=>x.w)))}</b></span></p>
  <div class="charts">${chart(T('সময়ের সাথে WPM','WPM over time'),col(0))}${chart(T('সময়ের সাথে নির্ভুলতা %','Accuracy % over time'),col(1),100)}${chart(T('সময়ের সাথে ভুল','Mistakes over time'),col(2))}${chart(T('তোমার শেষ ২০ বারের WPM','Your WPM, last 20 tries'),h.map(x=>x.w))}</div>
  <h3>${T('ভুল হওয়া শব্দ','Words you got wrong')}</h3><ul id="wrongs"></ul>
  <div class="row" style="justify-content:center"><button class="go" id="next">${T('নতুন অনুচ্ছেদ','New paragraph')}</button><button id="retry">${T('আবার চেষ্টা','Try again')}</button></div>`;
  // typed text goes in as text, never as HTML
  for(const [i,typed] of p.bad){const li=document.createElement('li');li.textContent=`${p.words[i]} ← ${typed}`;$('#wrongs').append(li)}
  if(!p.bad.size)$('#wrongs').innerHTML=`<li>${T('কোনো ভুল নেই','None')}</li>`;
  $('#next').onclick=()=>paragraph();$('#retry').onclick=()=>paragraph(true);
  const leaving=[$('#practice'),$('#kbw')];
  leaving.forEach(e=>{e.inert=true;e.classList.add('leave')});
  setTimeout(()=>{if(para!==p)return;
    leaving.forEach(e=>e.hidden=true);res.hidden=false;res.classList.add('enter');scrollTo(0,0)},700);
}
setInterval(()=>{if(!para||para.over||!para.t0)return;const r=score();
  if(Math.floor(r.sec)>para.samples.length)sample(r);
  update();if(timed()&&r.sec>=choice.secs)paraEnd()},200);

$('#n-para').onclick=()=>paragraph();$('#cta').onclick=()=>start(Math.max(0,LESSONS.findIndex((_,i)=>!save.stars[i])));$('#t-home').onclick=home;$('#t-para').onclick=()=>paragraph();$('#t-rain').onclick=rain;
// header switches: sound, theme, language
function relabel(){
  document.querySelectorAll('[data-bn]').forEach(e=>{const v=e.dataset[save.lang];e.tagName==='OPTION'?e.textContent=v:e.placeholder=v});
}
function settings(){
  const root=document.documentElement,dark=isDark();
  root.lang=save.lang;
  if(save.theme)root.dataset.theme=save.theme;
  document.title=tx('অক্ষরযাত্রা: বাংলা টাইপিং','Okkhor Jatra: Bangla typing');
  // icon-only switches; the words stay as tooltips and screen-reader labels
  const iconBtn=(el,paths,label)=>{el.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;el.title=label;el.setAttribute('aria-label',label)};
  const speaker='<path d="M11 5 6 9H3v6h3l5 4z"/>';
  iconBtn($('#snd'),speaker+(save.sound?'<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>':'<path d="m16 9 6 6M22 9l-6 6"/>'),save.sound?tx('শব্দ বন্ধ করো','Turn sound off'):tx('শব্দ চালু করো','Turn sound on'));
  iconBtn($('#theme'),dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>':'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',dark?tx('লাইট মোড','Light mode'):tx('ডার্ক মোড','Dark mode'));
  ['bn','en'].forEach(l=>$('#l-'+l).setAttribute('aria-pressed',save.lang===l));
  relabel();markKbd();$('#kbd').innerHTML=KBD_ICON;
}
$('#snd').onclick=()=>{save.sound=!save.sound;persist();settings()};
$('#theme').onclick=()=>{save.theme=isDark()?'light':'dark';persist();settings()};
['bn','en'].forEach(l=>$('#l-'+l).onclick=()=>{save.lang=l;persist();settings()});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',settings);
settings();
if(location.hash==='#zen')zen();else if(location.hash==='#para')paragraph();else if(location.hash==='#rain')rain();else home();
relabel();
