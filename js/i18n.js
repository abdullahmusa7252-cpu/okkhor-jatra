// Bangla / English and light / dark. Both languages sit in the page; CSS shows one.
const T=(b,e)=>`<span class="bn">${b}</span><span class="en" lang="en">${e}</span>`;
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const num=n=>T(bn(n),n);
const EN={
 'ধাপ ১: হোম সারি দিয়ে শুরু':'Step 1: Start with the home row','ধাপ ২: নতুন বর্ণ আর কার-চিহ্ন':'Step 2: New letters and vowel signs','ধাপ ৩: যুক্তাক্ষর ও Shift':'Step 3: Conjuncts and Shift','ধাপ ৪: পূর্ণ দক্ষতা':'Step 4: Full mastery',
 'প্রথম পা':'First step','বাবা-দাদা':'Baba and Dada','ই-কার, উ-কার':'i and u signs','রাত-দিন':'Night and day','এ-কার, ও-কার':'e and o signs','মা ও সোনা':'Mother and gold','গানের পাতা':'Song page','টাকার হিসাব':'Counting money','লাল থালা':'Red plate','যুক্তাক্ষরের চাবি':'The conjunct key','হাসির সময়':'Time to smile','শহর ও মানুষ':'City and people','খবরের ভাত':'News and rice','ফুল ও মাছ':'Flowers and fish','ঢাকার ঘর':'A house in Dhaka','দীর্ঘ স্বর':'Long vowels','নৌকা তৈরি':'Building a boat','বড় গাড়ি':'The big car','চাঁদের বাংলা':'Moonlit Bangla','স্বরবর্ণ ১':'Vowels 1','স্বরবর্ণ ২':'Vowels 2','সংখ্যার খেলা':'Number play',
 'সহজ: সকাল':'Easy: Morning','সহজ: বৃষ্টির দিন':'Easy: Rainy day','মাঝারি: কুয়াকাটা':'Medium: Kuakata','মাঝারি: অভ্যাস':'Medium: Habit','কঠিন: প্রযুক্তি':'Hard: Technology',
 'চেনো':'Meet','অনুশীলন':'Practice','শব্দ':'Words',
 'বাম কনিষ্ঠা':'left little finger','বাম অনামিকা':'left ring finger','বাম মধ্যমা':'left middle finger','বাম তর্জনী':'left index finger','ডান তর্জনী':'right index finger','ডান মধ্যমা':'right middle finger','ডান অনামিকা':'right ring finger','ডান কনিষ্ঠা':'right little finger'};
// lookup for names that come from the lesson data; unknown names stay in Bangla
const L2=s=>{let k=Object.keys(EN).find(k=>k.normalize()===s.normalize());return T(s,k?EN[k]:s)};
