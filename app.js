const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const D={xp:0,streak:0,last:'',topics:{},cards:[],mins:0,quizzes:0,perfect:0,set:{board:'TN State Board',cls:'10',lang:'Tanglish',theme:'dark',tutor:false,eli:false}};
let S=Object.assign({},D,JSON.parse(localStorage.getItem('padi')||'{}'));S.set=Object.assign({},D.set,S.set);
const save=()=>localStorage.setItem('padi',JSON.stringify(S));
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function md(t){let h=esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>').replace(/^#{1,2} (.+)$/gm,'<h3>$1</h3>').replace(/^#{3,} (.+)$/gm,'<h4>$1</h4>');
 h=h.replace(/(^[-*] .+(\n|$))+/gm,m=>'<ul>'+m.trim().split('\n').map(l=>'<li>'+l.slice(2)+'</li>').join('')+'</ul>').replace(/(^\d+[.)] .+(\n|$))+/gm,m=>'<ol>'+m.trim().split('\n').map(l=>'<li>'+l.replace(/^\d+[.)] /,'')+'</li>').join('')+'</ol>');
 return h.replace(/\n(?!<\/?(ul|ol|li|h))/g,'<br>')}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
const sys=x=>`You are Buddy, the Study Buddy tutor, a study-only tutor for ${S.set.board} class ${S.set.cls} students in India. Reply in ${S.set.lang} (Tanglish = Tamil in English letters mixed with English terms). Help ONLY with academic/study topics; for anything else reply with exactly: OFFTOPIC. Be accurate and syllabus-aligned, show step-by-step working, and double-check calculations. ${S.set.tutor?'TUTOR MODE: do not reveal the final answer at once; guide with one hint or question at a time unless the student asks to see the answer.':''} ${S.set.eli?'Explain very simply with daily-life examples, like to a 10-year-old.':''} ${x||''}`;
async function ai(system,messages,max=2500){
 const r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({system,messages,max_tokens:max})});
 let j;try{j=await r.json()}catch{throw new Error('Server response illa. Konjam neram kazhichi try pannunga')}
 if(j.error)throw new Error(j.error.message);return j.content.map(c=>c.text||'').join('')}
const OFF='Idhu study topic illa 😊 Ungalukku endha subject-la help venum? Maths, Science, Social, Tamil, English...';
const busy=async(b,f)=>{b.disabled=true;try{await f()}catch(e){if(e)toast('Error: '+(e.message||e))}b.disabled=false};

/* mascot, icons, doodles */
const mascot=(s=100,m='')=>`<svg class="bud ${m}" width="${s}" height="${s}" viewBox="0 0 120 120"><ellipse cx="60" cy="113" rx="30" ry="5" fill="#000" opacity=".18"/><ellipse cx="50" cy="108" rx="8" ry="3.5" fill="#ffc93c"/><ellipse cx="70" cy="108" rx="8" ry="3.5" fill="#ffc93c"/><g class="wr"><ellipse cx="22" cy="72" rx="9" ry="19" fill="url(#gb2)" transform="rotate(12 22 72)"/></g><ellipse cx="98" cy="72" rx="9" ry="19" fill="url(#gb2)" transform="rotate(-12 98 72)"/><ellipse cx="60" cy="68" rx="38" ry="40" fill="url(#gb)"/><ellipse cx="60" cy="84" rx="22" ry="21" fill="#efe9ff"/><g class="eye"><circle cx="46" cy="56" r="13" fill="#fff"/><circle cx="74" cy="56" r="13" fill="#fff"/><g class="pupil"><circle cx="46" cy="57" r="6.5" fill="#1a1745"/><circle cx="48" cy="54.5" r="2" fill="#fff"/><circle cx="74" cy="57" r="6.5" fill="#1a1745"/><circle cx="76" cy="54.5" r="2" fill="#fff"/></g></g><polygon points="54,66 66,66 60,77" fill="#ffc93c"/><circle cx="33" cy="68" r="5" fill="#ff8fa3" opacity=".55"/><circle cx="87" cy="68" r="5" fill="#ff8fa3" opacity=".55"/><path class="sm" d="M50 80 Q60 91 70 80" stroke="#1a1745" stroke-width="2.5" fill="none" stroke-linecap="round"/><path class="fr" d="M50 88 Q60 79 70 88" stroke="#1a1745" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse class="tear" cx="36" cy="74" rx="2.2" ry="3.4" fill="#6cc8ff"/><path d="M38 36v11q22 10 44 0V36z" fill="#2b2766"/><polygon points="60,15 103,31 60,46 17,31" fill="#1a1745"/><path d="M98 33v19" stroke="#ffc93c" stroke-width="2.5"/><circle cx="98" cy="54" r="3.6" fill="#ffc93c"/></svg>`;
function mood(m){const e=$('#mini .bud');if(!e)return;e.classList.remove('happy','sad','think');void e.getBoundingClientRect();e.classList.add(m);clearTimeout(mood.t);mood.t=setTimeout(()=>e.classList.remove(m),1400)}
addEventListener('pointermove',e=>$$('.bud').forEach(s=>{const r=s.getBoundingClientRect(),dx=Math.max(-3,Math.min(3,(e.clientX-r.x-r.width/2)/45)),dy=Math.max(-2.5,Math.min(2.5,(e.clientY-r.y-r.height/2)/45));$$('.pupil',s).forEach(p=>p.style.transform=`translate(${dx}px,${dy}px)`)}));
const ICO={ask:'<path d="M4 5h16v11H9l-5 4z"/>',quiz:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',cards:'<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>',notes:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',focus:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',prog:'<path d="M4 20v-9M10 20V4M16 20v-6M2 21h20"/>',settings:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'};
$$('#nav button').forEach(b=>b.querySelector('b').innerHTML=`<svg viewBox="0 0 24 24">${ICO[b.dataset.v]}</svg>`);
$('#lg').innerHTML=mascot(48);$('#mini').innerHTML=mascot(54);
const dd=document.createElement('div');dd.className='doodles';['π','∑','H₂O','E=mc²','√x','△','a²+b²','DNA','∞','F=ma','sin θ','CO₂','x²','%'].forEach((g,i)=>{const s=document.createElement('span');s.textContent=g;s.style.cssText=`left:${(i*37+8)%92}%;top:${(i*53+6)%88}%;font-size:${22+(i%4)*9}px;animation-duration:${14+i%5*3}s;animation-delay:${-i*1.7}s`;dd.appendChild(s)});$('.aurora').after(dd);
const TILES=[['➗','Solve step by step','Solve 2x + 5 = 17 step by step'],['🧬','Explain a concept','Explain photosynthesis simply'],['📝','Quick revision','Give short notes on Newton\'s laws'],['🎯','Test me','Ask me 3 questions on fractions']];
const emptyHTML=()=>`<div class="empty hero glass">${mascot(130)}<h2>Hi, I'm Buddy!</h2><p>Question type pannunga, photo upload pannunga, illa mic-la pesunga.</p><div class="tiles">${TILES.map(t=>`<button class="tile" data-t="${t[2]}"><b>${t[0]}</b>${t[1]}</button>`).join('')}</div></div>`;
$$('#qch .chip').forEach(b=>b.onclick=()=>$('#qt').value=b.dataset.t);

/* nav */
function go(v){$$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(window.wheelTo)wheelTo(v);if(v==='cards')renderCards();if(v==='prog')renderProg();if(v==='plan')countdown()}
document.addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='rp';s.style.cssText=`left:${e.clientX-r.left-20}px;top:${e.clientY-r.top-20}px;width:40px;height:40px`;b.appendChild(s);setTimeout(()=>s.remove(),600)});

/* xp, streak */
const lvl=()=>Math.floor(S.xp/100)+1;
function paint(){$('#streak').textContent='🔥 '+S.streak;$('#lvl').textContent='Lv '+lvl();$('#xpf').style.width=(S.xp%100)+'%'}
function xp(n){const l=lvl(),t=new Date().toDateString(),y=new Date(Date.now()-864e5).toDateString();
 if(S.last!==t){S.streak=S.last===y?S.streak+1:1;S.last=t}S.xp+=n;if(lvl()>l){toast('🎉 Level '+lvl()+'!');boom();mood('happy')}else toast('+'+n+' XP ✨');save();paint()}

/* confetti */
const cv=$('#fx'),cx=cv.getContext('2d');let P=[];
function boom(){cv.width=innerWidth;cv.height=innerHeight;for(let i=0;i<140;i++)P.push({x:innerWidth/2,y:innerHeight/2,vx:(Math.random()-.5)*16,vy:Math.random()*-16-3,c:['#7c5cff','#2ee6a6','#ffc93c','#ff6b81'][i%4],s:4+Math.random()*6,l:100});if(P.length<=140)tick()}
function tick(){cx.clearRect(0,0,cv.width,cv.height);P=P.filter(p=>p.l-->0);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;cx.globalAlpha=p.l/100;cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.s,p.s*.6)});if(P.length)requestAnimationFrame(tick);else cx.clearRect(0,0,cv.width,cv.height)}

/* ask */
let msgs=[],img=null;
const chat=$('#chat');chat.innerHTML=emptyHTML();chat.addEventListener('click',e=>{const t=e.target.closest('.tile');if(t){$('#q').value=t.dataset.t;$('#send').click()}});
function add(role,html,im){const d=document.createElement('div');d.className='msg '+role;d.innerHTML=(im?`<img src="${im}">`:'')+html;chat.appendChild(d);chat.scrollTop=1e9;return d}
function speak(t){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[*#`]/g,''));u.lang=/Tamil|Tanglish/.test(S.set.lang)?'ta-IN':'en-IN';speechSynthesis.speak(u)}
$('#img').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.8);img={type:'image/jpeg',data:u.split(',')[1],url:u};$('#prev').innerHTML=`<img src="${u}">`};im.src=r.result};r.readAsDataURL(f)};
$('#send').onclick=()=>busy($('#send'),async()=>{
 const t=$('#q').value.trim();if(!t&&!img)return;$('.empty')?.remove();mood('think');
 const c=[];if(img)c.push({type:'image',source:{type:'base64',media_type:img.type,data:img.data}});c.push({type:'text',text:t||'Solve this question step by step.'});
 add('user',esc(t),img&&img.url);msgs.push({role:'user',content:c});img=null;$('#prev').innerHTML='';$('#q').value='';
 const w=add('bot','<div class="dots"><span></span><span></span><span></span></div>');
 try{let a=await ai(sys(),msgs.slice(-10));if(a.trim()==='OFFTOPIC'){a=OFF}else xp(5);
  msgs.push({role:'assistant',content:a});w.innerHTML=md(a)+'<br><button class="spk">🔊</button>';w.querySelector('.spk').onclick=()=>speak(a)}
 catch(e){msgs.pop();w.remove();throw e}});
$('#q').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#send').click()}};
$('#clr').onclick=()=>{msgs=[];chat.innerHTML=emptyHTML()};
$('#tutor').onchange=e=>{S.set.tutor=e.target.checked;save()};$('#eli').onchange=e=>{S.set.eli=e.target.checked;save()};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#mic').onclick=()=>{if(!SR)return toast('Intha browser-la voice illa. Chrome use pannunga');const r=new SR();r.lang=/Tamil/.test(S.set.lang)?'ta-IN':'en-IN';$('#mic').classList.add('rec');r.onresult=e=>$('#q').value+=e.results[0][0].transcript;r.onend=()=>$('#mic').classList.remove('rec');r.start()};

/* quiz */
let Q=null;const js=t=>JSON.parse(t.match(/[\[{][\s\S]*[\]}]/)[0]);
$('#qgo').onclick=()=>busy($('#qgo'),async()=>{
 const t=$('#qt').value.trim();if(!t)return toast('Topic type pannunga');const n=+$('#qn').value,d=$('#qd').value;
 const a=await ai(sys('Return ONLY a JSON array, no other text.'),[{role:'user',content:`Make ${n} ${d} multiple-choice questions on "${t}". Format: [{"q":"","o":["A","B","C","D"],"a":0,"why":"short explanation","hint":"small hint"}] where a is the index of the correct option. Verify every answer is correct and in syllabus.`}],4000);
 if(a.trim()==='OFFTOPIC')return toast('Study topic mattum please 😊');
 Q={t,qs:js(a),i:0,s:0,wrong:[],lim:+$('#qm').value};$('#qsetup').hidden=true;$('#qrun').hidden=false;showQ()});
function showQ(){const q=Q.qs[Q.i],r=$('#qrun'),n=Q.qs.length;clearInterval(Q.iv);
 r.innerHTML=`<div class="qhead"><span>${Q.t} · ${Q.i+1}/${n}</span><span id="qt2"></span></div><div class="qbar"><i style="width:${Q.i/n*100}%"></i></div><h3>${esc(q.q)}</h3>`+q.o.map((o,i)=>`<button class="opt" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')+`<button class="btn ghost" id="hint">💡 Hint</button><div id="fb"></div>`;
 $$('.opt',r).forEach(b=>b.onclick=()=>pick(+b.dataset.i));$('#hint').onclick=e=>{$('#fb').innerHTML=`<div class="why">💡 ${esc(q.hint||'Concept-a yosichu paarunga')}</div>`;e.target.remove();Q.hinted=1};
 if(Q.lim){let s=Q.lim;const u=()=>$('#qt2').textContent='⏱ '+s;u();Q.iv=setInterval(()=>{s--;u();if(s<=0)pick(-1)},1000)}}
function pick(i){clearInterval(Q.iv);const q=Q.qs[Q.i];$$('.opt').forEach((b,k)=>{b.disabled=true;if(k===q.a)b.classList.add('ok');else if(k===i)b.classList.add('bad')});
 const ok=i===q.a;mood(ok?'happy':'sad');if(ok)Q.s+=Q.hinted?.5:1;else Q.wrong.push(q);Q.hinted=0;
 const tp=S.topics[Q.t]||(S.topics[Q.t]={c:0,t:0});tp.t++;if(ok)tp.c++;
 $('#fb').innerHTML=`<div class="why"><b>${ok?'Correct! 🎉':i<0?'Time over ⏱':'Thappu 😅'}</b><br>${esc(q.why)}</div><button class="btn go" id="nx">${Q.i+1<Q.qs.length?'Next':'Finish'}</button>`;$('#nx').onclick=()=>{Q.i++;Q.i<Q.qs.length?showQ():endQ()}}
function endQ(){const n=Q.qs.length,p=Math.round(Q.s/n*100);S.quizzes++;if(Q.s===n)S.perfect++;
 Q.wrong.forEach(q=>S.cards.push({q:q.q,a:q.o[q.a]+' – '+q.why,due:Date.now(),box:0}));xp(Math.round(Q.s*10)+10);if(p>=70)boom();
 $('#qrun').innerHTML=`<div class="center">${mascot(110,p>=50?'happy':'sad')}<div class="score">${Q.s}/${n}</div><h2>${p>=80?'Semma! 🏆':p>=50?'Nalla try 👍':'Practice pannalaam 💪'}</h2><p class="note">${Q.wrong.length} thappu question flashcards-ku poiduchu 🃏</p><div class="row c"><button class="btn go" id="again">New quiz</button><button class="btn ghost" id="rev">Cards</button></div></div>`;
 $('#again').onclick=()=>{$('#qrun').hidden=true;$('#qsetup').hidden=false};$('#rev').onclick=()=>go('cards')}

/* flashcards (spaced repetition) */
const GAP=[1,3,7,14,30];
function renderCards(){const due=S.cards.filter(c=>c.due<=Date.now()),b=$('#cardbox');
 if(!due.length){b.innerHTML=`<h2>Flashcards 🃏</h2><p>${S.cards.length?'Innaiku revise pannanum cards illa. Semma! ✅':'Quiz-la thappu pannina questions inge varum.'}</p>`;return}
 const c=due[0];b.innerHTML=`<h2>Revise (${due.length} due)</h2><div class="flip"><div><p>${esc(c.q)}</p><p>${esc(c.a)}</p></div></div><div class="row c"><button class="btn ghost" id="c0">Marandhutten 😅</button><button class="btn go" id="c1">Gnabagam irukku ✅</button></div>`;
 $('.flip').onclick=e=>e.currentTarget.classList.toggle('f');
 const rate=g=>{c.box=g?Math.min(c.box+1,4):0;c.due=Date.now()+GAP[c.box]*864e5;if(g)xp(2);save();renderCards()};$('#c0').onclick=()=>rate(0);$('#c1').onclick=()=>rate(1)}

/* notes */
$('#ng').onclick=()=>busy($('#ng'),async()=>{const t=$('#nt').value.trim();if(!t)return;$('#nout').innerHTML='<div class="dots"><span></span><span></span><span></span></div>';
 const a=await ai(sys(),[{role:'user',content:`Make a one-page revision note on "${t}": key definitions, formulas, important points, common mistakes, and 3 likely exam questions.`}]);
 $('#nout').innerHTML=a.trim()==='OFFTOPIC'?OFF:md(a);$('#ncp').hidden=false;xp(5)});
$('#ncp').onclick=()=>print();

/* planner */
function countdown(){const d=$('#pd').value||S.exam;if(!d)return;S.exam=d;const n=Math.ceil((new Date(d)-Date.now())/864e5);$('#pcount').textContent=n>=0?`⏰ Exam-ku innum ${n} naal`:''}
$('#pd').onchange=countdown;if(S.exam)$('#pd').value=S.exam;
$('#pg').onclick=()=>busy($('#pg'),async()=>{countdown();const d=$('#pd').value,s=$('#ps').value;if(!d||!s)return toast('Date and subjects kudunga');
 $('#pout').innerHTML='<div class="dots"><span></span><span></span><span></span></div>';
 const a=await ai(sys(),[{role:'user',content:`Today is ${new Date().toDateString()}. Exam on ${d}. I can study ${$('#ph').value} hours/day. Subjects/weak topics: ${s}. Make a day-by-day timetable (weekly blocks are fine for long periods), with revision days and a last-minute revision plan.`}],3500);
 $('#pout').innerHTML=md(a);xp(5)});

/* focus */
let ft=null,fl=1500,fm='study';const arc=$('#arc'),C=339.3;
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
function fdraw(){const tot=fm==='study'?1500:300;$('#tm').textContent=fmt(fl);arc.style.strokeDashoffset=C*(1-fl/tot)}
$('#fs').onclick=()=>{if(ft){clearInterval(ft);ft=null;$('#fs').textContent='Start';return}$('#fs').textContent='Pause';
 ft=setInterval(()=>{fl--;fdraw();if(fl<=0){clearInterval(ft);ft=null;$('#fs').textContent='Start';if(fm==='study'){S.mins+=25;xp(20);boom();fm='break';fl=300;toast('Break time ☕')}else{fm='study';fl=1500}$('#fmode').textContent=fm==='study'?'Study 25 min':'Break 5 min';fdraw()}},1000)};
$('#fr').onclick=()=>{clearInterval(ft);ft=null;fm='study';fl=1500;$('#fs').textContent='Start';$('#fmode').textContent='Study 25 min';fdraw()};

/* progress */
const BADGES=[['🌱','First 100 XP',()=>S.xp>=100],['🔥','3-day streak',()=>S.streak>=3],['🎯','10 quizzes',()=>S.quizzes>=10],['💯','Perfect quiz',()=>S.perfect>=1],['⏳','100 focus min',()=>S.mins>=100],['🃏','10 cards revised',()=>S.cards.some(c=>c.box>=2)]];
function renderProg(){const t=Object.entries(S.topics).map(([k,v])=>[k,Math.round(v.c/v.t*100),v.t]).sort((a,b)=>a[1]-b[1]);
 $('#progbox').innerHTML=`<h2>Unga progress 📈</h2><p>⭐ ${S.xp} XP · 🔥 ${S.streak} day streak · ⏳ ${S.mins} min focus · 🎯 ${S.quizzes} quizzes</p><div class="badges">${BADGES.map(b=>`<span class="bdg ${b[2]()?'on':''}">${b[0]} ${b[1]}</span>`).join('')}</div><h3>Topic strength</h3>`+
 (t.length?t.map(([k,p,n])=>`<div class="bar"><div><span style="display:inline">${esc(k)} (${n} Qs)</span><b>${p}%</b></div><span><i style="width:${p}%;background:${p<50?'var(--c)':p<75?'var(--y)':'var(--m)'}"></i></span></div>`).join('')+(t[0][1]<60?`<p class="note">⚠️ Weak topic: <b>${esc(t[0][0])}</b>. Adhai thirumba quiz pannunga!</p>`:''):'<p class="note">Quiz mudichadhum topic-wise strength inge theriyum.</p>')}

/* setup */
function theme(){document.documentElement.dataset.theme=S.set.theme}
['board','cls','lang','theme'].forEach(k=>$('#'+k).value=S.set[k]);$('#tutor').checked=S.set.tutor;$('#eli').checked=S.set.eli;
$('#sv').onclick=()=>{['board','cls','lang','theme'].forEach(k=>S.set[k]=$('#'+k).value);save();theme();toast('Saved ✅');go('ask')};
theme();paint();fdraw();$('#hi').textContent=['Vanakkam!','Hi buddy!','Study Buddykkalaam!'][new Date().getDate()%3]+' 👋';

/* circular wheel navigation: swipe / drag / scroll on the left bar to rotate */
(()=>{const nav=$('#nav'),btns=$$('#nav button'),n=btns.length,views=btns.map(b=>b.dataset.v),STEP=28,RAD=Math.PI/180;
 const ring=document.createElement('div');ring.className='wring';nav.prepend(ring);
 const hint=document.createElement('div');hint.className='whint';hint.textContent='⇅ swipe';nav.appendChild(hint);
 let pos=0,R=170,anim=0,last=0,wt;
 const idx=()=>((Math.round(pos)%n)+n)%n;
 function layout(){const W=nav.clientWidth,H=nav.clientHeight;R=Math.max(150,Math.min(210,H*.36));const cx=W-34-R,cy=H/2+10;
  ring.style.cssText=`width:${2*R}px;height:${2*R}px;left:${cx-R}px;top:${cy-R}px;transform:rotate(${pos*STEP}deg)`;
  btns.forEach((b,i)=>{let d=(((i-pos)%n)+n)%n;if(d>n/2)d-=n;const a=d*STEP*RAD,ab=Math.abs(d);
   b.style.transform=`translate(${cx+R*Math.cos(a)-34}px,${cy+R*Math.sin(a)-30}px) scale(${1-Math.min(ab,3)*.1})`;
   b.style.opacity=ab>2.6?0:1-ab*.28;b.style.pointerEvents=ab>1.6?'none':'auto';b.classList.toggle('on',i===idx())});
  const k=idx();if(k!==last){last=k;navigator.vibrate&&navigator.vibrate(8)}}
 function settle(t,call=true){cancelAnimationFrame(anim);const step=()=>{pos+=(t-pos)*.16;layout();if(Math.abs(t-pos)>.003)anim=requestAnimationFrame(step);else{pos=t;layout();if(call)go(views[idx()])}};step()}
 window.wheelTo=v=>{const i=views.indexOf(v);if(i<0||i===idx())return;let d=i-pos;d=((d%n)+n)%n;if(d>n/2)d-=n;settle(pos+d,false)};
 let down=0,sy=0,sp=0,moved=0,vy=0,ly=0,lt=0;
 nav.addEventListener('pointerdown',e=>{down=1;moved=0;sy=ly=e.clientY;sp=pos;vy=0;lt=performance.now();cancelAnimationFrame(anim)});
 nav.addEventListener('pointermove',e=>{if(!down)return;const dy=e.clientY-sy;if(!moved&&Math.abs(dy)>6){moved=1;nav.setPointerCapture(e.pointerId)}if(!moved)return;
  const now=performance.now();vy=(e.clientY-ly)/Math.max(1,now-lt);ly=e.clientY;lt=now;pos=sp-dy/(R*STEP*RAD);layout()});
 nav.addEventListener('pointerup',e=>{if(!down)return;down=0;
  if(!moved){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#nav button');if(b){const i=btns.indexOf(b);let d=i-pos;d=((d%n)+n)%n;if(d>n/2)d-=n;settle(Math.round(pos+d))}else settle(Math.round(pos));return}
  settle(Math.round(pos-vy*220/(R*STEP*RAD)))});
 nav.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(anim);pos+=e.deltaY/260;layout();clearTimeout(wt);wt=setTimeout(()=>settle(Math.round(pos)),120)},{passive:false});
 addEventListener('resize',layout);layout();
})();
