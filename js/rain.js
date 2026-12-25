// Letter rain: every letter, sign, number and symbol, plus words. Wrong keys cost points and hearts.
const RAIN={
  letters:'ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ স হ \u09DC \u09DD \u09DF ৎ অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ'.split(' '),
  signs:'া ি ী ু ূ ৃ ে ৈ ং ঃ ঁ ্ ্র ্য'.split(' '),
  symbols:'* ! @ # ৳ % ^ ( ) ? . , / < > । ১ ২ ৩ ৪ ৫ ৬ ৭ ৮ ৯ ০'.split(' ')
};
// every word used anywhere on the site, without punctuation
const rainWords=()=>[...new Set([...LESSONS.flatMap(l=>l.words),...Object.values(BANK).flatMap(b=>[...b.who,...b.does,...b.facts])]
  .join(' ').split(/\s+/).map(w=>fix(w.replace(/[।,?!.]/g,''))).filter(w=>w.length>1&&!/[০-৯]/.test(w)))];
// draws without repeating until everything has appeared once
function deck(list){let left=[];return()=>{if(!left.length)left=[...list];return left.splice(Math.random()*left.length|0,1)[0]}}
function rainSource(){
  const words=rainWords(),short=deck(words.filter(w=>keys(w).length<=4)),long=deck(words.filter(w=>keys(w).length>4));
  const letters=deck(RAIN.letters),signs=deck(RAIN.signs),symbols=deck(RAIN.symbols);
  return level=>{
    const r=Math.random();
    if(r<.36)return letters();
    if(r<.48)return signs();
    if(r<.62)return symbols();
    return level>=3&&Math.random()<.5?long():short();
  };
}
// every 8 cleared drops is a level: faster, sooner, and later in groups
const rainLevel=cleared=>1+Math.floor(cleared/8);
const rainPace=l=>({speed:Math.min(.1,.03+(l-1)*.006),gap:Math.max(900,2400-(l-1)*180)});
const rainCount=l=>1+(l>=3&&Math.random()<.3?1:0)+(l>=6&&Math.random()<.25?1:0);
const WRONG_LIMIT=3; // this many wrong keys in a row costs a heart

function rain(){
  tab('rain');
  app.innerHTML=`<section class="panel"><div class="row between"><h2>${T('অক্ষর বৃষ্টি','Letter rain')}</h2><span id="meta"></span></div><div id="rain"></div><input id="cap" class="cap" hidden autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="${tx('এখানে লেখো','Type here')}" placeholder="${tx('তোমার বাংলা সফটওয়্যারে এখানে লেখো','Type here with your Bangla software')}"><p class="hint" id="hint"></p><p class="mute" style="text-align:center">${T('ভুল চাবিতে ৫ পয়েন্ট কাটে। পরপর ৩টি ভুল হলে একটি লাইফ যায়।','A wrong key costs 5 points. 3 wrong keys in a row cost a life.')}</p></section>${keyboard()}`;
  bindKeys();scrollTo(0,0);
  game={drops:[],score:0,cleared:0,wrong:0,active:null,lives:3,next:0,level:1,lane:50,boost:0,draw:rainSource(),last:performance.now()};
  game.raf=requestAnimationFrame(tick);
  const cap=$('#cap');
  cap.oninput=softRain;cap.onpaste=cap.ondrop=e=>e.preventDefault();syncCap();
}
function spawn(g,box,y){
  const c=g.draw(g.level),ks=keys(c),el=document.createElement('div');
  let x;do x=12+Math.random()*76;while(Math.abs(x-g.lane)<20);g.lane=x;
  el.className='drop';el.textContent=show(c);el.style.left=x+'%';el.style.top=y+'px';box.append(el);
  // longer words fall more slowly
  g.drops.push({text:fix(c),ks,p:0,el,y,slow:1/(1+.16*(ks.length-1))});
}
// restart a CSS animation on an element
const replay=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
// the missed letter breaks in two on the floor and throws red sparks
function shatter(el,box){
  const floor=box.clientHeight,x=el.offsetLeft;
  el.style.top=floor-el.offsetHeight+'px';el.classList.add('broken');
  const fly=(node,frames,ms)=>{node.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'});setTimeout(()=>node.remove(),ms)};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fly(el,[{opacity:1},{opacity:0}],500);
  const other=el.cloneNode(true);box.append(other);
  [[el,-1,'polygon(0 0,58% 0,40% 45%,55% 100%,0 100%)'],[other,1,'polygon(58% 0,100% 0,100% 100%,55% 100%,40% 45%)']].forEach(([half,side,clip])=>{
    half.style.clipPath=clip;
    fly(half,[{transform:'translateX(-50%)',opacity:1},{transform:`translateX(calc(-50% + ${side*26}px)) translateY(8px) rotate(${side*35}deg)`,opacity:0}],650)});
  for(let i=0;i<18;i++){
    const s=document.createElement('i');s.className='spark';s.style.left=x+'px';s.style.top=floor-8+'px';box.append(s);
    const dx=(Math.random()-.5)*150,up=25+Math.random()*65;
    fly(s,[{transform:'translate(0,0)',opacity:1},{transform:`translate(${dx*.65}px,${-up}px)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${-up*.2}px) scale(.3)`,opacity:0}],450+Math.random()*300);
  }
}
function miss(g,d,box){
  g.drops.splice(g.drops.indexOf(d),1);g.lives--;
  if(g.active===d)g.active=null;
  shatter(d.el,box);replay(box,'hurt');
}
// the drop being typed, otherwise the one closest to the floor
const lowest=list=>list.reduce((a,d)=>!a||d.y>a.y?d:a,null);
function tick(t){
  const g=game;if(!g)return;
  const dt=Math.min(t-g.last,50);g.last=t;g.next-=dt;
  g.boost=Math.max(0,g.boost-dt*.0001); // the wrong-key speed-up wears off
  const box=$('#rain'),level=rainLevel(g.cleared),pace=rainPace(level);
  if(level>g.level){g.level=level;
    const up=document.createElement('div');up.className='levelup';up.innerHTML=T('লেভেল '+bn(level),'Level '+level);box.append(up);setTimeout(()=>up.remove(),1200)}
  if(g.next<=0){const n=rainCount(level);for(let i=0;i<n&&g.drops.length<7;i++)spawn(g,box,-20-i*60);g.next=pace.gap}
  for(const d of [...g.drops]){d.y+=dt*pace.speed*d.slow*(1+g.boost);d.el.style.top=d.y+'px';
    if(d.y>250)miss(g,d,box)}
  const m=`${tx('লেভেল','Level')} ${tx(bn(level),level)} · ${tx('স্কোর','Score')} ${tx(bn(g.score),g.score)} · ${tx('ভুল','Wrong')} ${tx(bn(g.wrong),g.wrong)}/${tx(bn(WRONG_LIMIT),WRONG_LIMIT)} · ${tx('লাইফ','Lives')} ${'♥'.repeat(Math.max(g.lives,0))}`;if($('#meta').textContent!==m)$('#meta').textContent=m;
  const aim=g.active||lowest(g.drops),hint=aim?highlight(aim.ks[aim.p]):'';if($('#hint').innerHTML!==hint)$('#hint').innerHTML=hint;
  if(g.lives<=0){
    save.best=Math.max(save.best,g.score);save.xp+=Math.round(g.score/5);persist();
    game=null;highlight(null);$('#hint').textContent='';$('#cap').hidden=true;
    // let the last letter finish breaking before the score screen
    setTimeout(()=>{if(!box.isConnected||game)return;
      box.innerHTML=`<div class="enter" style="text-align:center;padding-top:60px"><div class="big">${num(g.score)}</div><p>${T('গেম ওভার','Game over')} · ${T('সেরা','Best')} ${num(save.best)}</p><button class="go" id="again">${T('আবার খেলো','Play again')}</button></div>`;
      $('#again').onclick=rain},800);
    return}
  g.raf=requestAnimationFrame(tick);
}
// a wrong key: lose points, speed up, and after several in a row lose a heart
function hurry(){
  const g=game;if(!g.drops.length)return;
  const box=$('#rain');
  g.score=Math.max(0,g.score-5);g.boost=Math.min(.75,g.boost+.25);
  if(++g.wrong>=WRONG_LIMIT){g.wrong=0;g.lives--;replay(box,'hurt')}
  replay(box,'rush');setTimeout(()=>box.classList.remove('rush'),350);
}
function clearDrop(d){
  const g=game;d.el.remove();g.drops.splice(g.drops.indexOf(d),1);
  if(g.active===d)g.active=null;
  g.score+=10*d.ks.length;g.cleared++;g.wrong=0;
}
function shoot(c,sh){
  const g=game,fits=d=>d.ks[d.p].c===c&&(c==='Space'||d.ks[d.p].sh===sh);
  // once a word is started it has to be finished before another one counts
  const d=g.active||lowest(g.drops.filter(fits));
  if(!d||!fits(d))return hurry();
  g.wrong=0;
  if(++d.p===d.ks.length)return clearDrop(d);
  g.active=d;d.el.classList.add('active');d.el.style.setProperty('--p',d.p/d.ks.length);
}
let idle,capLen=0;
function softRain(){
  if(!game)return;
  const box=$('#cap'),v=norm(box.value).split(/\s+/).pop(),grew=box.value.length>capLen;
  capLen=box.value.length;
  clearTimeout(idle);
  if(!v)return;
  const done=d=>{clearDrop(d);box.value='';capLen=0};
  const exact=lowest(game.drops.filter(d=>d.text===v)),longer=game.drops.some(d=>d.text!==v&&onTrack(d.text,v));
  if(exact&&!longer)return done(exact);
  if(!exact&&!longer&&grew)hurry();
  // wait a moment: the letters so far may be the start of a longer word
  idle=setTimeout(()=>{if(!game||!box.isConnected)return;if(exact&&game.drops.includes(exact))done(exact);else{box.value='';capLen=0}},900);
}
