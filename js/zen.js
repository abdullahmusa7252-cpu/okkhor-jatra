// Zen mode: a plain full-page document editor. No timer, no score.
function zen(){
  tab('zen');
  let seg=null;
  const tool=(cmd,label,bnName,enName,arg='')=>`<button data-cmd="${cmd}" data-arg="${arg}" title="${tx(bnName,enName)}" aria-label="${tx(bnName,enName)}">${label}</button>`;
  app.innerHTML=`<div class="zbar" role="toolbar">
    ${tool('bold','<b>B</b>','মোটা','Bold')}${tool('italic','<i>I</i>','বাঁকা','Italic')}${tool('underline','<u>U</u>','নিচে দাগ','Underline')}
    ${tool('formatBlock','H1','বড় শিরোনাম','Heading','h1')}${tool('formatBlock','H2','ছোট শিরোনাম','Subheading','h2')}${tool('formatBlock','¶','সাধারণ লেখা','Normal text','div')}
    ${tool('insertUnorderedList','•','বুলেট তালিকা','Bulleted list')}${tool('insertOrderedList',tx('১.','1.'),'সংখ্যা তালিকা','Numbered list')}
    ${tool('justifyLeft','⇤','বামে সাজাও','Align left')}${tool('justifyCenter','↔','মাঝে সাজাও','Align centre')}
    ${tool('undo','↶','আগের অবস্থা','Undo')}${tool('redo','↷','আবার করো','Redo')}
    <button class="kbd round" aria-haspopup="menu" aria-expanded="false">${KBD_ICON}</button><button id="zsave">${T('নামাও','Download')}</button><button id="zexit" class="go">${T('বের হও','Exit')} (Esc)</button></div>
  <div id="paper" contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" aria-label="${tx('লেখার পাতা','Writing page')}" data-empty="${tx('যা খুশি লেখো…','Write anything…')}"></div>
  <p id="zcount" class="mute"></p>`;
  const paper=$('#paper');
  paper.innerHTML=save.draft||'';
  const count=()=>{
    const s=paper.innerText.trim(),n=s?s.split(/\s+/).length:0;
    paper.classList.toggle('empty',!s&&!paper.querySelector('li,h1,h2'));
    $('#zcount').innerHTML=num(n)+' '+T('শব্দ','words');
  };
  markKbd();count();
  app.querySelectorAll('.zbar button').forEach(b=>b.onmousedown=e=>e.preventDefault());
  app.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{paper.focus();seg=null;document.execCommand(b.dataset.cmd,false,b.dataset.arg||null);count()});
  $('#zexit').onclick=()=>paragraph(true);
  $('#zsave').onclick=()=>{
    const url=URL.createObjectURL(new Blob([paper.innerText],{type:'text/plain;charset=utf-8'})),l=document.createElement('a');
    l.href=url;l.download='okkhor-jatra.txt';l.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  paper.oninput=()=>{save.draft=paper.innerHTML;persist();count()};
  paper.onpaste=e=>{e.preventDefault();seg=null;document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
  paper.ondrop=e=>e.preventDefault();
  paper.onmousedown=()=>seg=null;
  paper.onkeydown=e=>{
    if(e.key==='Escape')return paragraph(true);
    if(choice.input==='soft'||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1||e.key.charCodeAt(0)>127||e.code==='Space'||!L[e.code]){
      if(e.key!=='Shift')seg=null;return}
    e.preventDefault();
    bijoyInsert(L[e.code][e.shiftKey?1:0]);
  };
  // Bijoy presses some signs before the letter, so the word being typed may need rewriting
  function bijoyInsert(ch){
    const sel=getSelection();
    if(!sel.isCollapsed){document.execCommand('delete');seg=null}
    let node=sel.focusNode,end=sel.focusOffset;
    const same=seg&&seg.node===node&&seg.end===end&&node.data.slice(seg.start,end)===seg.st.t+seg.st.pre;
    const st=same?seg.st:fresh(node.nodeType===3?node.data.slice(0,end).match(/[^\s]*$/)[0]:'');
    const old=st.t+st.pre,next=feed(st,ch),text=next.t+next.pre;
    // append when possible; otherwise rewrite the word from its start, because
    // browsers cannot reliably select from the middle of a Bangla letter cluster
    const append=text.startsWith(old);
    let put=text.slice(old.length);
    if(!append){
      // a sign with no letter yet sticks to the space before it, so take that along too
      let from=end-old.length;
      while(from>0&&/\p{M}/u.test(node.data[from]))from--;
      put=node.data.slice(from,end-old.length)+text;
      const r=document.createRange();r.setStart(node,from);r.setEnd(node,end);sel.removeAllRanges();sel.addRange(r);
    }
    document.execCommand('insertText',false,put);
    node=sel.focusNode;end=sel.focusOffset;
    seg=node.nodeType===3&&end>=text.length?{node,end,start:end-text.length,st:next}:null;
  }
  paper.focus();
}
