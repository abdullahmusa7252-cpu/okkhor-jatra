// Part 2 of a lesson, "Let's type": lines that build up from single letters to a mix with earlier lessons
const known=i=>LESSONS.slice(0,i+1).flatMap(l=>l.keys);
const any=a=>a[Math.random()*a.length|0];
const mixed=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
// a sign cannot be typed alone, so it is shown on a letter the learner already knows
function dresser(i){
  const cons=known(i).filter(c=>/^[\u0995-\u09B9\u09DC-\u09DF]$/.test(c));
  return c=>/^[\u09BE-\u09CCংঃঁ]$/.test(c)?any(cons)+c:c==='্'?any(['ক্ত','স্ত','ন্দ','ল্প']):c==='্র'||c==='্য'?any(cons.filter(x=>'কগপবদ'.includes(x)))+c:c==='র্'?c+any(cons.filter(x=>'কতবমণ'.includes(x))):c;
}
function drillLines(i){
  const l=LESSONS[i],dress=dresser(i);
  const older=[...new Set(LESSONS.slice(0,i).flatMap(x=>x.words).flatMap(w=>w.split(' ')))];
  // the last lesson has no new keys: it reviews words from all the earlier ones
  if(!l.keys.length){const w=mixed(older);return [0,1,2].map(n=>w.slice(n*6,n*6+6).join(' '))}
  const units=mixed(l.keys).map(dress);
  const pairs=[];for(let n=0;n<units.length&&pairs.length<3;n+=2)pairs.push([units[n],units[n+1]||units[0]]);
  const [a,b]=pairs[0];
  const lines=[
    [a,b,a,b,a,b].join(' '),                                  // one letter, space, the other
    pairs.flatMap(([x,y])=>[x+x,y+y]).concat(a+a,b+b).slice(0,6).join(' '), // doubled
    [a+b,b+a,a+a+b,b+b+a,a+b,b+a].join(' ')                  // blended
  ];
  const fresh=mixed(l.words);
  lines.push(fresh.slice(0,5).join(' '));
  if(i){
    // old letters and words come back, mixed with the new ones
    const oldKeys=mixed(known(i-1)).slice(0,3).map(dress);
    lines.push(mixed([...oldKeys,...units.slice(0,3)]).join(' '));
    lines.push(mixed([...mixed(older).slice(0,4),...fresh.slice(0,2)]).join(' '));
  }
  return lines;
}
