/* ===== English lab: shared helpers ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const norm=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[’‘`]/g,"'").replace(/[.,!?]/g,' ').trim().replace(/\s+/g,' ').toLowerCase();
/* pictures */
const src=n=>{const v=(window.ICONS||{})[n];if(!v){console.error('missing icon '+n);return ''}return 'data:image/svg+xml,'+encodeURIComponent(v)};
const ic=(n,s=48,c='')=>`<img class="i ${c}" src="${src(n)}" width="${s}" height="${s}" alt="" draggable="false">`;
const flag=c=>`<img class="flag" src="${src('flag:'+c)}" alt="" draggable="false">`;
const im=(n,x,y,s,a='')=>`<image href="${src(n)}" x="${x}" y="${y}" width="${s}" height="${s}" ${a}/>`;
/* voice: recorded clips first, device voice as a fallback. reg() lists what must be recorded */
let CUR=0;const REG={},AU=window.LAB_AUDIO=window.LAB_AUDIO||{};
const cln=t=>String(t).replace(/_+/g,'...');const reg=(t,v='f')=>{t=cln(t);(REG[CUR]=REG[CUR]||{})[t]=REG[CUR][t]||v;return t};
const player=new Audio();let sayId=0,lastSaid='';
function hush(){sayId++;player.pause();try{speechSynthesis.cancel()}catch(e){}$$('.sp.on').forEach(b=>b.classList.remove('on'))}
function say(t,cb,btn,rate=1){t=cln(t);hush();lastSaid=t;const id=sayId,end=()=>{if(id!==sayId)return;if(btn)btn.classList.remove('on');cb&&cb()};if(btn)btn.classList.add('on');
 if(AU[t]){player.onended=end;player.onerror=end;player.src='data:audio/mpeg;base64,'+AU[t];player.playbackRate=rate;const p=player.play();p&&p.catch(()=>{if(btn)btn.classList.remove('on')});return}
 try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.88*rate;u.onend=end;u.onerror=end;speechSynthesis.speak(u)}catch(e){end()}}
const sayAll=(l,each,cb)=>{let i=0;const go=()=>{if(i>=l.length)return cb&&cb();each&&each(i);say(l[i++],go)};go()};
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></svg>';
const spk=(t,k='m')=>`<button class="sp ${k}" data-say="${esc(t)}" aria-label="اسمعي">${SPK}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b){e.stopPropagation();say(b.dataset.say,null,b)}});
/* little sounds */
let AC;const snd=k=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();(({ok:[[660,0],[880,.09]],no:[[200,0]],win:[[523,0],[659,.12],[784,.24],[1047,.36]],tap:[[440,0]]})[k]).forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+d;o.frequency.value=f;o.type=k==='no'?'triangle':'sine';g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.24)})}catch(e){}};
/* rounds, choices, drag-or-tap */
function rounds(el,c,list,draw){let i=0;el.innerHTML='<div class="dots"></div><div class="bx0"></div>';const d=$('.dots',el),b=$('.bx0',el);
 const go=()=>{c.clear();if(i>=list.length){d.innerHTML=list.map(()=>'<i class="y"></i>').join('');c.k=null;return c.done()}
  d.innerHTML=list.map((_,j)=>`<i class="${j<i?'y':j===i?'n':''}"></i>`).join('');b.innerHTML='';let moved=false;draw(list[i],b,(ms=900)=>{if(moved)return;moved=true;i++;c.k=null;if(ms<=600)c.t(go,ms);else c.pause(go)},i)};go()}
function opts(box,c,list,ans,cb,cls='o'){const w=document.createElement('div');w.className='op';box.appendChild(w);let off=false;
 w.innerHTML=shuf(list.map((_,i)=>i)).map(i=>`<button class="${cls}" data-i="${i}">${list[i]}</button>`).join('');
 $$('button',w).forEach(b=>b.onclick=()=>{if(off)return;if(+b.dataset.i===ans){off=true;b.classList.add('yes');c.ok();cb(b)}else c.no(b)});
 c.k=()=>[$(`[data-i="${ans}"]`,w)];return w}
function dnd(root,item,zone,drop){let sel=null;const pick=i=>{$$('.sel',root).forEach(x=>x.classList.remove('sel'));sel=i;i&&i.classList.add('sel');root.classList.toggle('picking',!!i)};
 $$(item,root).forEach(i=>{i.tabIndex=0;i.setAttribute('role','button');let mv=false;
  i.onpointerdown=e=>{if(i.classList.contains('fixed'))return;mv=false;const x=e.clientX,y=e.clientY;try{i.setPointerCapture(e.pointerId)}catch(_){}
   i.onpointermove=e=>{const a=e.clientX-x,b=e.clientY-y;if(!mv&&Math.hypot(a,b)<7)return;mv=true;i.classList.add('drag');i.style.transform=`translate(${a}px,${b}px)`};
   i.onpointerup=i.onpointercancel=e=>{i.onpointermove=i.onpointerup=i.onpointercancel=null;if(mv){const z=document.elementFromPoint(e.clientX,e.clientY),q=z&&z.closest(zone);i.classList.remove('drag');i.style.transform='';pick(null);if(q&&root.contains(q))drop(i,q);setTimeout(()=>mv=false,60)}}};
  i.onclick=e=>{if(mv||i.classList.contains('fixed'))return;e.stopPropagation();pick(sel===i?null:i)};
  i.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();i.click()}}});
 $$(zone,root).forEach(z=>{if(!z.matches('button'))z.tabIndex=0;z.addEventListener('click',()=>{if(sel){const s=sel;pick(null);drop(s,z)}});z.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===z&&!z.matches('button'))z.dispatchEvent(new MouseEvent('click',{bubbles:true}))})})}
const inp=(a='')=>`<input class="t" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" ${a}>`;
const chkBtn=(t='Check')=>`<button class="btn s ck">${t}</button>`;
const PIC=(w,h,b,c='scn',a='')=>`<svg class="${c}" direction="ltr" viewBox="0 0 ${w} ${h}" ${a}>${b}</svg>`;
const R=(x,y,w,h,f,r=0,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
const G={};
/* ---- every unit: picture dictionary + grammar key ---- */
G.dict=(words,keys,sounds)=>{words.forEach(w=>reg(w[1]));keys.forEach(k=>k[1].forEach(s=>reg(s.replace(/[*]/g,''))));(sounds||[]).forEach(s=>reg(s[1].replace(/,/g,' ,')));
 return(el,c)=>{el.innerHTML=`<div class="dict">${words.map(([i,w,a],j)=>`<button data-j="${j}">${i.startsWith('flag:')?flag(i.slice(5)):i[0]==='#'?`<span style="width:66px;height:66px;margin:4px;border-radius:50%;background:${i};box-shadow:inset 0 0 0 3px #0001"></span>`:ic(i,74)}<b>${w}</b><small>${a}</small></button>`).join('')}</div>
 <div class="key">${keys.map(([h,l])=>`<div><h4 class="ar">${h}</h4>${l.map(s=>`<p>${spk(s.replace(/[*]/g,''))}<span>${s.replace(/\*(.+?)\*/g,'<mark>$1</mark>')}</span></p>`).join('')}</div>`).join('')}${sounds?`<div class="snd"><h4 class="ar">أصوات الوحدة</h4>${sounds.map(([s,w])=>`<p>${spk(w.replace(/,/g,' ,'))}<b>${s}</b><span>${w}</span></p>`).join('')}</div>`:''}</div>`;
 const bs=$$('.dict button',el);c.k=()=>bs.filter(b=>!b.classList.contains('s')).slice(0,1);
 bs.forEach(b=>b.onclick=()=>{say(words[b.dataset.j][1]);if(!b.classList.contains('s')){b.classList.add('s');if(bs.every(x=>x.classList.contains('s')))c.done('فتحتِ كل بطاقات القاموس')}})}};

/* ===== Unit 1 ===== */
const BC=['#f4604f','#7a52c7','#1f9f6a','#e0559a','#e58a13','#2f6fd0'];
G.balloons=sets=>{sets.forEach(s=>reg('Letter '+s[0]+'.'));return(el,c)=>rounds(el,c,sets,([a,o],b,next)=>{const L=shuf([a,...o]);
 b.innerHTML=`<div class="sky">${L.map((x,i)=>`<button class="bl" data-l="${x}" aria-label="${x}" style="left:${3+(i%4)*24+(i>3?6:0)}%;top:${i>3?52:8+(i%2)*6}%;animation-delay:${-i*.7}s"><svg viewBox="0 0 100 150"><path d="M50 112q-12 18 2 36" fill="none" stroke="#1d2956" stroke-width="2"/><path d="M44 116l6-9 6 9z" fill="${BC[i%6]}"/><ellipse cx="50" cy="55" rx="43" ry="53" fill="${BC[i%6]}"/><ellipse cx="33" cy="32" rx="8" ry="14" fill="#fff" opacity=".4" transform="rotate(25 33 32)"/><text x="50" y="71" text-anchor="middle">${x}</text></svg></button>`).join('')}<div style="position:absolute;inset:auto 0 10px;text-align:center">${spk('Letter '+a+'.','b')}</div></div>`;
 c.t(()=>say('Letter '+a+'.'),300);c.k=()=>[$(`[data-l="${a}"]`,b)];
 $$('.bl',b).forEach(x=>x.onclick=()=>{if(x.dataset.l===a){x.classList.add('gone');c.ok();next(600)}else c.no(x)})})};

G.passport=(people,all)=>{people.forEach(p=>reg(`Hello! I'm ${p[0]}. I'm from ${p[3]}.`,p[5]));return(el,c)=>rounds(el,c,people,([n,i,f,co,na],b,next,k)=>{const t=`Hello! I'm ${n}. I'm from ${co}.`;
 b.innerHTML=`<div class="pass"><div><div class="l">${ic(i,86)}<div>${esc(t)} ${spk(t)}</div></div><div class="r">${flag(f)}<div class="v"></div></div></div></div><p class="q">${n} is <u>&nbsp;</u>.</p>`;c.t(()=>say(t),350);
 const o=shuf(all.filter(x=>x!==na)).slice(0,3);opts(b,c,[na,...o],0,()=>{$('.v',b).innerHTML=`<div class="vis" style="--c:${BC[k%6]}">${na}</div>`;$('.q u',b).className='f';$('.q u',b).textContent=na;next(1500)})})};

const COL={red:'#e5394c',blue:'#2f6fe0',green:'#2fa35a',yellow:'#ffd02e',orange:'#f58a1f',pink:'#f48fb9',purple:'#8a55d0',brown:'#8d5a34'};
G.paint=list=>{list.forEach(([o,k])=>reg(`The ${o} is ${k}.`));return(el,c)=>{let cur=null;const N='#f5f6fb',S='stroke="#1d2956" stroke-width="3" stroke-linejoin="round"';
 const O={door:R(40,90,95,190,N,4,S)+`<circle cx="120" cy="190" r="5" fill="#1d2956"/>`,board:R(185,60,220,112,N,6,S)+`<text x="295" y="126" text-anchor="middle" font-size="30" font-weight="700" fill="#1d2956" style="pointer-events:none">Hello!</text>`,clock:`<circle cx="470" cy="84" r="32" fill="${N}" ${S}/><path d="M470 84V64M470 84h14" ${S} fill="none"/>`,window:R(530,56,140,116,N,6,S)+`<path d="M600 56v116M530 114h140" ${S}/>`,
 desk:R(220,232,230,20,N,5,S)+`<path d="M240 252v78M430 252v78" ${S} stroke-width="8"/>`,book:`<path d="M252 232v-14l44-6 44 6v14z" fill="${N}" ${S}/><path d="M296 212v20" ${S}/>`,pencil:`<path d="M370 226l44-14 6 10-44 12-12 0z" fill="${N}" ${S}/>`,
 chair:`<path d="M500 200h16v70h62v62h-12v-48h-50v48h-16z" fill="${N}" ${S}/>`,bag:`<path d="M612 330v-74q0-28 34-28t34 28v74z" fill="${N}" ${S}/><path d="M634 228q0-20 12-20t12 20M624 290h44v24h-44z" fill="none" ${S}/>`};
 el.innerHTML=`<div class="dots"></div><div class="row"><span class="say"></span><b class="q" style="margin:0"></b></div>`+PIC(720,360,R(0,0,720,290,'#fff1cf')+R(0,290,720,70,'#e9c894')+Object.keys(O).map(k=>`<g data-o="${k}" tabindex="0" role="button" aria-label="${k}">${O[k]}</g>`).join(''))+`<div class="pal" style="margin-top:14px">${Object.keys(COL).map(k=>`<button data-c="${k}" style="background:${COL[k]}" aria-label="${k}"></button>`).join('')}</div>`;
 let i=0;const go=()=>{$('.dots',el).innerHTML=list.map((_,j)=>`<i class="${j<i?'y':j===i?'n':''}"></i>`).join('');if(i>=list.length){c.k=null;return c.done('الفصل صار ملونًا بالكامل')}const t=`The ${list[i][0]} is ${list[i][1]}.`;$('.say',el).innerHTML=spk(t,'b');$('b.q',el).textContent=i<3?t:'Listen and color.';c.t(()=>say(t),250);c.k=()=>[$(`[data-c=${list[i][1]}]`,el),$(`[data-o=${list[i][0]}]`,el)]};go();
 $$('.pal button',el).forEach(b=>b.onclick=()=>{$$('.sel',el).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');cur=b.dataset.c});
 $$('[data-o]',el).forEach(g=>g.onclick=()=>{if(i>=list.length)return;if(!cur)return c.no($('.pal',el),'اختاري اللون أولًا من العلبة.');if(g.dataset.o===list[i][0]&&cur===list[i][1]){const f=$('rect,circle,path',g);f.setAttribute('fill',COL[cur]);c.ok();i++;go()}else c.no(g,g.dataset.o===list[i][0]?'الشيء صحيح، راجعي اللون.':'اسمعي مرة أخرى: أي شيء نلوّن؟')})}};

G.belt=(items,ch)=>{items.forEach(s=>reg(s[0].replace('_',s[1])));return(el,c)=>rounds(el,c,items,([s,a],b,next)=>{b.innerHTML=`<div class="belt"><div class="case">${esc(s).replace('_','<u>&nbsp;?&nbsp;</u>')}</div></div><div class="row" style="margin-top:14px">${ch.map(x=>`<button class="chute" data-v="${x}">${x}</button>`).join('')}</div>`;
 c.k=()=>[$(`[data-v="${a}"]`,b)];let off;$$('.chute',b).forEach((x,i)=>x.onclick=()=>{if(off)return;if(x.dataset.v!==a)return c.no(x);off=1;c.ok();const k=$('.case',b),f=s.replace('_',a);k.textContent=f;b.insertAdjacentHTML('beforeend',`<p class="q" style="margin-top:16px">${esc(f)}</p>`);say(f);k.style.setProperty('--x',(i-1)*180+'px');c.t(()=>k.classList.add('go'),1400);next(1700)})})};

/* phone chat: ['them',text] or ['me',[options],answerIndex,why] */
G.chat=(who,icon,script)=>{script.forEach(s=>reg(s[0]==='me'?s[1][s[2]]:s[1],s[0]==='me'?'g':'f'));return(el,c)=>{el.innerHTML=`<div class="phone"><div class="sc"><header>${ic(icon,40)} ${who}</header><div class="ms"></div><div class="rp"></div></div></div>`;const m=$('.ms',el),r=$('.rp',el);let i=0;
 const put=(t,me)=>{m.insertAdjacentHTML('beforeend',`<p class="pop ${me?'me':''}">${esc(t)}</p>`);m.scrollTop=9e9};
 const go=()=>{r.innerHTML='';if(i>=script.length){c.k=null;return c.done()}const s=script[i++];if(s[0]==='me'){opts(r,c,s[1].map(esc),s[2],()=>{r.innerHTML='';put(s[1][s[2]],1);say(s[1][s[2]],()=>{});c.t(go,1700)});$$('.o',r).forEach(b=>{const f=b.onclick;b.onclick=()=>{f();if(+b.dataset.i!==s[2])c.msg(s[3])}})}else{c.k=null;put(s[1]);say(s[1]);c.t(go,1500)}};c.t(go,300)}};

G.profile=(fields,build,o={})=>(el,c)=>{el.innerHTML=`<div class="two"><div class="mid" style="justify-items:stretch">${fields.map(([k,l,p])=>`<label class="lab">${l}${inp(`data-k="${k}" placeholder="${p}" maxlength="30"`)}</label>`).join('')}${chkBtn('Make my card')}</div><div class="idc">${ic(o.icon||'woman-with-headscarf',84)}<div class="tx"></div></div></div>`;
 const I=$$('input',el),val=()=>Object.fromEntries(I.map(i=>[i.dataset.k,i.value.trim()])),dr=()=>$('.tx',el).innerHTML=build(val()).map(s=>`<p>${esc(s)}</p>`).join('');I.forEach(i=>i.oninput=()=>{i.classList.remove('x','y');dr()});dr();
 c.k=()=>[...fields.map(f=>[$(`[data-k=${f[0]}]`,el),f[2]]),$('.ck',el)];
 $('.ck',el).onclick=()=>{let bad=null;fields.forEach(([k,,,rule],j)=>{const v=I[j].value.trim(),e=!v?'أكملي كل الخانات.':/[^\x20-\x7e]/.test(v)?'اكتبي بالحروف الإنجليزية.':rule==='cap'&&!/^[A-Z]/.test(v)?'أسماء الأشخاص والمدن والدول والجنسيات تبدأ بحرف كبير (Capital letter).':rule==='low'&&/^[A-Z]/.test(v)?'الألوان والوظائف تبدأ بحرف صغير داخل الجملة.':rule&&rule.test&&!rule.test(v)?fields[j][4]:0;I[j].classList.toggle('x',!!e);I[j].classList.toggle('y',!e);if(e&&!bad)bad=[I[j],e]});if(bad)return c.no(...bad);say(build(val()).join(' '));c.ok();c.done('بطاقتك جاهزة، اقرئيها بصوت عالٍ')}};

/* ===== Unit 2 ===== */
G.globe=list=>{list.forEach(x=>reg(x[0]));return(el,c)=>{let i=0;const P=window.GEO.c,cl={africa:'#f5a623',asia:'#f4604f',europe:'#8a55d0',northamerica:'#2fa35a',southamerica:'#b6c92f',australia:'#e0559a',antarctica:'#fff'};
 el.innerHTML=`<div class="dots"></div><div class="row"><span class="say"></span><b class="q" style="margin:0"></b></div>`+PIC(720,370,R(0,0,720,370,'#4fb4e3')+Object.keys(P).map(k=>`<path data-o="${k}" tabindex="0" role="button" aria-label="${k}" d="${P[k]}" fill="${cl[k]}" opacity=".62" stroke="#fff" stroke-width=".7"/>`).join('')+'<g class="lb"></g>');
 const go=()=>{$('.dots',el).innerHTML=list.map((_,j)=>`<i class="${j<i?'y':j===i?'n':''}"></i>`).join('');if(i>=list.length){c.k=null;return c.done('زرتِ قارات العالم')}const [t,a]=list[i];$('.say',el).innerHTML=spk(t,'b');$('b.q',el).textContent=t;c.t(()=>say(t),250);c.k=()=>[$(`[data-o=${a}]`,el)]};go();
 $$('[data-o]',el).forEach(g=>g.onclick=()=>{if(i>=list.length)return;if(g.dataset.o===list[i][1]){g.setAttribute('opacity',1);c.ok();i++;c.t(go,700)}else c.no(g)})}};

G.keypad=list=>{list.forEach(x=>reg(x[1],x[2]));return(el,c)=>rounds(el,c,list,([a,t,,pic,txt],b,next)=>{let v='';b.innerHTML=`<div class="two"><div class="mid">${ic(pic,120)}<p class="q" style="margin:0">${txt}</p>${spk(t,'b')}</div><div class="mid"><div class="dial" style="width:260px">&nbsp;</div><div class="pad">${[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(k=>`<button data-k="${k}" ${k==='OK'?'style="background:var(--good);color:#fff"':''}>${k}</button>`).join('')}</div></div></div>`;c.t(()=>say(t),300);
 const d=$('.dial',b);c.k=()=>[$('[data-k="⌫"]',b),...[...a].map(k=>$(`[data-k="${k}"]`,b)),$('[data-k=OK]',b)];
 $$('.pad button',b).forEach(x=>x.onclick=()=>{const k=x.dataset.k;if(k==='OK'){if(v===a){d.classList.add('pop');c.ok();next()}else{c.no(d,'اسمعي مرة أخرى وانتبهي: teen أو ty؟');v=''}}else v=k==='⌫'?'':(v+k).slice(0,3);d.innerHTML=v||'&nbsp;'})})};

G.machine=list=>{list.forEach(x=>{reg(x[2])});return(el,c)=>rounds(el,c,list,([i,s,p],b,next)=>{b.innerHTML=`<div class="mach"><div>${ic(i,84)}<b>one ${s}</b></div><div class="bx"><span class="gear" style="display:inline-block">${ic('gear',44)}</span>${inp(`aria-label="plural" placeholder="three …"`)}<button class="btn s ck" style="margin-top:10px">Go</button></div><div class="out"><b style="font-size:60px;color:var(--pc)">?</b></div></div>`;
 const I=$('input',b);I.focus({preventScroll:true});c.k=()=>[[I,p],$('.ck',b)];const t=()=>{if(norm(I.value)===p){$('.out',b).innerHTML=[0,1,2].map(()=>ic(i,62,'pop')).join('')+`<b style="width:100%">three ${p}</b>`;I.className='t y';say(p);c.ok();next(1400)}else c.no(I,/y$/.test(s)&&/[^aeiou]y$/.test(s)?'حرف y بعد ساكن يتحول إلى ies.':/(s|x|ch|sh)$/.test(s)?'الكلمات المنتهية بـ s, x, ch, sh نضيف لها es.':/people|men|women|children/.test(p)?'هذا جمع شاذ يُحفظ كما هو.':'في الغالب نضيف s فقط.')};$('.ck',b).onclick=t;I.onkeydown=e=>{if(e.key==='Enter')t()}})};

G.swipe=list=>{list.forEach(x=>reg(x[1]));return(el,c)=>rounds(el,c,list,([i,q,y,n,a],b,next)=>{b.innerHTML=`<div class="sw">${i.startsWith('flag:')?flag(i.slice(5)).replace('"flag"','"flag" style="margin:auto"'):ic(i,110)}<p class="q">${q}</p>${spk(q)}</div><div class="row" style="margin-top:16px"><button class="o" data-v="0">← ${n}</button><button class="o" data-v="1">${y} →</button></div>`;
 const w=$('.sw',b);c.t(()=>say(q),250);let off;const ans=v=>{if(off)return;if(v===a){off=1;c.ok();w.classList.add('fly');w.style.transform=`translateX(${v?260:-260}px) rotate(${v?16:-16}deg)`;next(600)}else{w.style.transform='';c.no(w)}};
 c.k=()=>[$(`[data-v="${a}"]`,b)];$$('.o',b).forEach(x=>x.onclick=()=>ans(+x.dataset.v));
 w.onpointerdown=e=>{if(e.target.closest('button'))return;const x=e.clientX;w.setPointerCapture(e.pointerId);w.onpointermove=e=>{const d=e.clientX-x;w.style.transform=`translateX(${d}px) rotate(${d/16}deg)`};w.onpointerup=w.onpointercancel=e=>{w.onpointermove=w.onpointerup=null;const d=e.clientX-x;Math.abs(d)>80?ans(d>0?1:0):w.style.transform=''}}})};

G.form=(title,dlg,fields)=>{dlg.forEach(d=>reg(d[1],d[0]));return(el,c)=>{el.innerHTML=`<div class="two"><div class="mid">${ic('telephone-receiver',110)}<button class="btn pl">▶︎ Play the call</button><div class="row">${dlg.map((d,i)=>d[2]?spk(d[1]):'').join('')}</div><p class="ar">شغّلي المكالمة كاملة، ثم أعيدي كل جواب من الأزرار الصغيرة.</p></div><div style="background:#fffbe9;border-radius:18px;padding:18px;box-shadow:inset 0 0 0 3px var(--sun)"><h4 style="font-size:24px;margin-bottom:8px">${title}</h4><div style="display:grid;gap:10px">${fields.map((f,i)=>`<label class="lab">${f[0]}${inp(`data-i="${i}"`)}</label>`).join('')}${chkBtn('Send the form')}</div></div></div>`;
 $('.pl',el).onclick=()=>sayAll(dlg.map(d=>d[1]));c.k=()=>[...$$('input',el).map((x,i)=>[x,fields[i][1]]),$('.ck',el)];
 $('.ck',el).onclick=()=>{let n=0;$$('input',el).forEach((x,i)=>{const ok=fields[i].slice(1).some(a=>norm(a)===norm(x.value));x.className='t '+(ok?'y':'x');if(!ok)n++});n?c.no($('.ck',el),`بقي ${n} من الخانات: اسمعي جوابها مرة أخرى.`):(c.ok(),c.done('وصل النموذج كاملًا'))}}};

/* ===== Unit 3 ===== */
const clues=l=>`<ul class="clue">${l.map(t=>`<li>${spk(t)}<span>${t}</span></li>`).join('')}</ul>`;
G.tree=(gens,cl)=>{cl.forEach(t=>reg(t));return(el,c)=>{const P=gens.flat();let left=P.filter(p=>!p[2]).length;el.innerHTML=`<div class="two"><div class="tree">${gens.map(g=>`<div class="g">${g.map(p=>`<div class="per">${ic(p[0],58)}<div class="zn ${p[2]?'full':''}" data-n="${p[1]}">${p[2]?p[1]:'?'}</div></div>`).join('')}</div>`).join('')}</div><div class="mid" style="justify-items:stretch"><div class="tray">${shuf(P.filter(p=>!p[2])).map(p=>`<span class="it" data-n="${p[1]}">${p[1]}</span>`).join('')}</div>${clues(cl)}</div></div>`;
 c.k=()=>{const i=$('.it:not(.used)',el);return[i,$(`.zn[data-n=${i.dataset.n}]`,el)]};
 dnd(el,'.it','.zn:not(.full)',(i,z)=>{if(z.classList.contains('full'))return;if(i.dataset.n===z.dataset.n){z.textContent=i.dataset.n;z.classList.add('full','pop');i.classList.add('used');i.hidden=true;c.ok();if(!--left)c.done('اجتمعت العائلة كلها')}else c.no(z,'راجعي الجمل: ليس هذا مكانه.')})}};

const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
G.year=list=>{MON.forEach(m=>reg(m));list.forEach(x=>reg(x[0]));return(el,c)=>{let rot=0;const wc=['#5bb0e8','#6cc3ec','#8ed081','#6abf69','#f2a3c0','#ffc93c','#ffb02e','#f58a1f','#e07a3c','#c9653d','#8c7ad6','#5f7fd9'];
 const pt=(a,r)=>[190+r*Math.sin(a),190-r*Math.cos(a)];const svg=PIC(380,400,`<g class="rt" style="transform-origin:190px 190px;transition:transform .35s">${MON.map((m,i)=>{const a=(i-.5)*Math.PI/6,b=(i+.5)*Math.PI/6,[x1,y1]=pt(a,180),[x2,y2]=pt(b,180);return `<path d="M190 190L${x1} ${y1}A180 180 0 0 1 ${x2} ${y2}Z" fill="${wc[i]}" stroke="#fff" stroke-width="3"/><g transform="rotate(${i*30} 190 190)"><text x="190" y="40" text-anchor="middle" fill="#1d2956">${m.slice(0,9)}</text></g>`}).join('')}<circle cx="190" cy="190" r="62" fill="#fff"/></g>${im('calendar',155,155,70)}<path d="M174 0h32l-16 24z" fill="#f4604f"/>`,'wheel');
 el.innerHTML=`<div class="two"><div class="mid">${svg}<div class="row"><button class="o L" aria-label="الشهر السابق">◀︎</button>${chkBtn('Stop here')}<button class="o N" aria-label="الشهر التالي">▶︎</button></div></div><div class="qz"></div></div>`;const w=$('.wheel',el),g=$('.rt',el);let n=0;
 const set=(a,s)=>{rot=a;g.style.transition=s?'transform .35s':'none';g.style.transform=`rotate(${rot}deg)`},now=()=>((Math.round(-rot/30)%12)+12)%12;
 $('.L',el).onclick=()=>{set(Math.round(rot/30)*30+30,1);say(MON[now()])};$('.N',el).onclick=()=>{set(Math.round(rot/30)*30-30,1);say(MON[now()])};
 w.onpointerdown=e=>{const b=w.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height*.475,an=e=>Math.atan2(e.clientY-cy,e.clientX-cx)*57.3,s=an(e),r0=rot;w.setPointerCapture(e.pointerId);w.onpointermove=e=>set(r0+an(e)-s);w.onpointerup=w.onpointercancel=()=>{w.onpointermove=w.onpointerup=null;set(Math.round(rot/30)*30,1);say(MON[now()])}};
 let nx;rounds($('.qz',el),c,list,([t,a,i],b,next)=>{b.innerHTML=`<div class="mid">${ic(i,110)}<p class="q">${t.replace('___','<u>&nbsp;</u>')}</p>${spk(t,'b')}</div>`;c.t(()=>say(t),300);nx=()=>{if(MON[now()]===a){c.ok();$('.q',b).innerHTML=t.replace('___',`<u class="f">${a}</u>`);say(a);nx=null;next(1300)}else c.no($('.ck',el),'أنتِ الآن عند '+MON[now()]+'. أديري العجلة.')};c.k=()=>[...Array((MON.indexOf(a)-now()+12)%12).fill($('.N',el)),$('.ck',el)]});$('.ck',el).onclick=()=>nx&&nx()}};

G.connect=(L,R2,pairs,cl)=>{cl.forEach(t=>reg(t));pairs.forEach(p=>reg(p[2]));return(el,c)=>{let s=null,left=pairs.length;const ro=shuf(R2);el.innerHTML=`<div class="two"><div class="con"><svg></svg><div>${L.map(x=>`<button data-a="${x[1]}">${ic(x[0],54)}${x[1]}</button>`).join('')}</div><div>${ro.map(x=>`<button data-b="${x}" aria-label="${x}">${ic(x,54)}</button>`).join('')}</div></div><div class="mid" style="justify-items:stretch">${clues(cl)}<p class="q out" style="color:var(--pc);min-height:1.4em"></p></div></div>`;
 const w=$('.con',el),lines=[],dr=()=>{const b=w.getBoundingClientRect();$('svg',w).innerHTML=lines.map(([a,z],i)=>{const p=a.getBoundingClientRect(),q=z.getBoundingClientRect(),x1=p.right-b.left,y1=p.top-b.top+p.height/2,x2=q.left-b.left,y2=q.top-b.top+q.height/2;return `<path d="M${x1} ${y1}C${(x1+x2)/2} ${y1+30} ${(x1+x2)/2} ${y2+30} ${x2} ${y2}" fill="none" stroke="${BC[i%6]}" stroke-width="7" stroke-linecap="round"/>`}).join('')};const ro2=new ResizeObserver(dr);ro2.observe(w);
 const did=x=>lines.some(l=>l.includes(x));c.k=()=>{const p=pairs.find(p=>!did($(`[data-a=${p[0]}]`,w)));if(!p)return[];return[$(`[data-a=${p[0]}]`,w),$(`[data-b=${p[1]}]`,w)]};
 $$('[data-a]',w).forEach(b=>b.onclick=()=>{if(did(b))return;$$('.sel',w).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');s=b});
 $$('[data-b]',w).forEach(b=>b.onclick=()=>{if(did(b))return;if(!s)return c.no(b,'ابدئي بالشخص، ثم الشيء الذي يملكه.');const p=pairs.find(p=>p[0]===s.dataset.a);if(p[1]!==b.dataset.b)return c.no(b);lines.push([s,b]);s.classList.remove('sel');s=null;dr();c.ok();$('.out',el).textContent=p[2];say(p[2]);if(!--left)c.t(()=>c.done(),1200)})}};

G.keys=(list,ks)=>{list.forEach(x=>{reg(x[0].replace('___',x[1]));reg(x[2],'m')});return(el,c)=>rounds(el,c,list,([q,a,r,i],b,next)=>{b.innerHTML=`<div class="door">${ic(i,130)}<div class="lf"><div>${q.replace('___','<br>____<br>')}<br><br><span style="color:#ffe9a8">“${r}”</span></div></div></div><div class="row" style="margin-top:16px">${ks.map(k=>`<button class="kk" data-v="${k}">${ic('key',40)}${k}</button>`).join('')}</div>`;
 c.k=()=>[$(`[data-v="${a}"]`,b)];let off;$$('.kk',b).forEach(x=>x.onclick=()=>{if(off)return;if(x.dataset.v!==a)return c.no(x,'اقرئي الجواب داخل الباب: عن ماذا يسأل؟');off=1;c.ok();say(q.replace('___',a),()=>say(r));$('.door',b).classList.add('open');next(3200)})})};

G.squeeze=list=>{list.forEach(x=>reg(x[3]));return(el,c)=>rounds(el,c,list,([w1,w2,off,res],b,next)=>{const full=w1+w2,cut=new Set(off);let n=cut.size;b.innerHTML=`<p class="q">${w1} + ${w2}</p><div class="sqz"><span>${[...w1].map((x,i)=>`<button data-i="${i}">${x}</button>`).join('')}</span><span>${[...w2].map((x,i)=>`<button data-i="${i+w1.length}">${x}</button>`).join('')}</span></div><p class="q r" style="color:var(--good);min-height:1.4em"></p>`;
 c.k=()=>[...$$('.sqz button:not(.off)',b)].filter(x=>cut.has(+x.dataset.i)).slice(0,1);
 $$('.sqz button',b).forEach(x=>x.onclick=()=>{if(x.classList.contains('off'))return;if(!cut.has(+x.dataset.i))return c.no(x,'هذا الحرف يبقى. أي حرف يختفي عند الاختصار؟');x.classList.add('off');snd('tap');if(!--n){c.ok();$('.sqz',b).classList.add('j');$('.r',b).textContent=res;say(res);next(1800)}})})};
