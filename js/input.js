// Keyboard source: the site's own Bijoy keyboard, or Bangla software installed on the computer
const KBD_ICON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14.5h8"/></svg>';
const SOURCES={
  auto:['নিজে বুঝে নেবে','Detect automatically','সফটওয়্যার চালু থাকলে সেটা, নাহলে সাইটেরটা','Your software if it is on, otherwise the site’s'],
  site:['ওয়েবসাইটের কিবোর্ড','Website keyboard','ইংরেজি কিবোর্ডে চাপো, সাইট বাংলা লিখবে','Press English keys, the site writes Bangla'],
  soft:['আমার কিবোর্ড সফটওয়্যার','My keyboard software','তোমার ইনস্টল করা বিজয় বা অন্য সফটওয়্যার','Bijoy or other software you installed']};
let detected=false; // set when automatic mode sees Bangla arriving from software
const soft=()=>choice.input==='soft'||choice.input==='auto'&&detected;
function markKbd(){
  document.querySelectorAll('.kbd').forEach(b=>{
    const label=tx('কিবোর্ড: '+SOURCES[choice.input][0],'Keyboard: '+SOURCES[choice.input][1]);
    b.title=label;b.setAttribute('aria-label',label);b.dataset.src=choice.input;
  });
}
function closeKbd(){$('#kbmenu')?.remove();document.querySelectorAll('.kbd').forEach(b=>b.setAttribute('aria-expanded','false'))}
function openKbd(btn){
  if($('#kbmenu'))return closeKbd();
  const m=document.createElement('div');m.id='kbmenu';m.setAttribute('role','menu');
  m.innerHTML=Object.entries(SOURCES).map(([k,v])=>`<button role="menuitemradio" aria-checked="${choice.input===k}" data-src="${k}"><b>${T(v[0],v[1])}</b><small>${T(v[2],v[3])}</small></button>`).join('');
  document.body.append(m);btn.setAttribute('aria-expanded','true');
  const r=btn.getBoundingClientRect();
  m.style.top=r.bottom+scrollY+8+'px';
  m.style.left=Math.max(8,Math.min(r.right-m.offsetWidth,innerWidth-m.offsetWidth-8))+'px';
  m.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    choice.input=b.dataset.src;detected=false;save.input=choice.input;persist();
    closeKbd();markKbd();applyInput();
  });
}
addEventListener('click',e=>{const b=e.target.closest('.kbd');if(b)openKbd(b);else if(!e.target.closest('#kbmenu'))closeKbd()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#kbmenu')){e.stopPropagation();closeKbd()}},true);

// lessons and letter rain read software typing from a visible box
function syncCap(){
  const box=$('#cap');if(!box)return;
  box.hidden=!soft();
  if(!box.hidden)box.focus({preventScroll:true});
}
function applyInput(){
  syncCap();
  const box=$('#box');
  if(box){if(soft())box.inputMode='text';box.focus({preventScroll:true})}
  $('#paper')?.focus();
}
function softLesson(){
  if(!run||run.over||run.paused)return;
  const box=$('#cap'),want=fix(cur()),v=norm(box.value).replace(/^\s+/,'');
  if(!run.t0)run.t0=Date.now();
  if(v===want){
    const n=keys(want).length;
    run.hit+=n;run.combo+=n;run.maxCombo=Math.max(run.maxCombo,run.combo);
    $('#target').classList.remove('shake');box.value='';run.len=0;nextItem();return;
  }
  const ks=keys(want);
  if(onTrack(want,v)){
    for(let i=ks.length-1;i>=0;i--)if(compose(ks.slice(0,i))===v){run.p=i;break}
    render();
  }else if(v.length>(run.len||0)){
    run.miss++;run.combo=0;
    const t=$('#target');t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');
  }
  run.len=v.length;
}
