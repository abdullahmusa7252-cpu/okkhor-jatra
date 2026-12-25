// Bijoy key map and both directions of conversion (text -> keys, keys -> text)
// Physical key -> [normal, Shift], Bijoy layout (Unicode output)
const L={Digit1:['১','!'],Digit2:['২','@'],Digit3:['৩','#'],Digit4:['৪','৳'],Digit5:['৫','%'],Digit6:['৬','^'],Digit7:['৭','ঁ'],Digit8:['৮','*'],Digit9:['৯','('],Digit0:['০',')'],
KeyQ:['ঙ','ং'],KeyW:['য','\u09DF'],KeyE:['ড','ঢ'],KeyR:['প','ফ'],KeyT:['ট','ঠ'],KeyY:['চ','ছ'],KeyU:['জ','ঝ'],KeyI:['হ','ঞ'],KeyO:['গ','ঘ'],KeyP:['\u09DC','\u09DD'],Backslash:['ৎ','ঃ'],
KeyA:['ৃ','র্'],KeyS:['ু','ূ'],KeyD:['ি','ী'],KeyF:['া','অ'],KeyG:['্','।'],KeyH:['ব','ভ'],KeyJ:['ক','খ'],KeyK:['ত','থ'],KeyL:['দ','ধ'],
KeyZ:['্র','্য'],KeyX:['ও','ৗ'],KeyC:['ে','ৈ'],KeyV:['র','ল'],KeyB:['ন','ণ'],KeyN:['স','ষ'],KeyM:['ম','শ'],Comma:[',','<'],Period:['.','>'],Slash:['/','?']};
const ROWS=[['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0'],
['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','Backslash'],
['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL'],
['Shift','KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM'],['Comma','Period','Space','Slash']];
const FINGER={'বাম কনিষ্ঠা':'1QAZ','বাম অনামিকা':'2WSX','বাম মধ্যমা':'3EDC','বাম তর্জনী':'45RTFGVB','ডান তর্জনী':'67YUHJNM','ডান মধ্যমা':'8IK,','ডান অনামিকা':'9OL.','ডান কনিষ্ঠা':'0P/\\'};
const REV={' ':['Space',0]};
for(const c in L)L[c].forEach((ch,i)=>REV[ch]=[c,i]);
const NAME=c=>({Comma:',',Period:'.',Slash:'/',Backslash:'\\'}[c]||c.replace(/Key|Digit/,''));
// keep nukta letters as single code points even if the source text decomposed them
const fix=s=>s.replace(/\u09AF\u09BC/g,'\u09DF').replace(/\u09A1\u09BC/g,'\u09DC').replace(/\u09A2\u09BC/g,'\u09DD').replace(/\u09C7\u09BE/g,'ো').replace(/\u09C7\u09D7/g,'ৌ');

// Turns Unicode text into the order Bijoy expects keys to be pressed
const isCons=c=>!!c&&/[\u0995-\u09B9\u09CE\u09DC\u09DD\u09DF]/.test(c);
const KARS='ািীুূৃেৈোৌ';
const PRE={'ি':'ি','ে':'ে','ৈ':'ৈ','ো':'ে','ৌ':'ে'},POST={'া':'া','ী':'ী','ু':'ু','ূ':'ূ','ৃ':'ৃ','ো':'া','ৌ':'ৗ'};
const IND={'আ':'া','ই':'ি','ঈ':'ী','উ':'ু','ঊ':'ূ','ঋ':'ৃ','এ':'ে','ঐ':'ৈ','ঔ':'ৗ'};
function keys(text){
  const s=fix(text),out=[];
  const add=ch=>{const r=REV[ch];out.push({ch,c:r[0],sh:r[1]})};
  if(REV[s]){add(s);out[0].end=s.length;return out}
  let i=0;
  while(i<s.length){
    const reph=s.startsWith('র্',i)&&isCons(s[i+2]);if(reph)i+=2;
    if(isCons(s[i])){
      const first=s[i++],joined=[];
      while(s[i]==='্'&&isCons(s[i+1])){joined.push(s[i+1]);i+=2}
      const k=s[i]&&KARS.includes(s[i])?s[i++]:'';
      if(PRE[k])add(PRE[k]);
      add(first);
      for(const x of joined){if(x==='র')add('্র');else if(x==='য')add('্য');else{add('্');add(x)}}
      if(reph)add('র্');
      if(POST[k])add(POST[k]);
    }else{
      const c=s[i++];
      if(IND[c]){add('্');add(IND[c])}
      else if(c==='ো'||c==='ৌ'){add(PRE[c]);add(POST[c])}
      else add(c);
    }
    out.at(-1).end=i;
  }
  return out;
}
// Builds Unicode text from keys pressed in Bijoy order
const CONS='[\\u0995-\\u09B9\\u09DC-\\u09DF]';
const endsCons=t=>new RegExp(CONS+'$').test(t);
const VOW={'া':'আ','ি':'ই','ী':'ঈ','ু':'উ','ূ':'ঊ','ৃ':'ঋ','ে':'এ','ৈ':'ঐ','ৗ':'ঔ'};
const fresh=(t='')=>({t,pre:'',held:''});
function feed(st,ch){
  let {t,pre,held}=st;
  const link=t.endsWith('্');
  if(link&&VOW[ch]&&!pre){t=t.slice(0,-1)+held+VOW[ch];held=''}
  else if('িেৈ'.includes(ch)){t+=pre;pre=ch;held=''}
  else if(ch.length===1&&isCons(ch)){
    if(link){t+=ch+held+pre;held=pre='';}
    else{t+=ch+pre;pre=''}
  }else if(ch==='্'||ch==='্র'||ch==='্য'){
    const m=t.match(new RegExp('('+CONS+')([িেৈ])$'));
    let k='';if(m){k=m[2];t=t.slice(0,-1)}
    t+=pre+ch;pre='';
    if(ch==='্')held=k;else{t+=k;held=''}
  }else if(ch==='র্'){
    t=t.replace(new RegExp('((?:'+CONS+'্)*'+CONS+'[া-ৌ]?)$'),'র্$1');
  }else if(ch==='া'&&t.endsWith('ে')){t=t.slice(0,-1)+'ো'}
  else if(ch==='ৗ'&&t.endsWith('ে')){t=t.slice(0,-1)+'ৌ'}
  else{t+=pre+ch;pre='';held=''}
  return {t,pre,held};
}
const compose=ks=>{const x=ks.reduce((a,k)=>feed(a,k.ch),fresh());return x.t+x.pre};
const norm=t=>fix(t.replace(/[\u200C\u200D]/g,'').replace(/৷/g,'।'));
