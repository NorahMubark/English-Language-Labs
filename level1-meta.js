/* What each activity measures: skills (first letter is the main one) and the topic. Shared by the lab report and the trainer page.
   Picture dictionaries and the free-speaking wheel have no wrong answers, so they are left out of the analysis. */
const SKILL={l:['الاستماع','headphone'],r:['القراءة','open-book'],g:['القواعد','puzzle-piece'],v:['المفردات','label'],w:['الكتابة والإملاء','writing-hand'],s:['التحدث والمواقف','speech-balloon']};
const META={'1-2':['ls','أسماء الحروف'],'1-3':['vr','الدول والجنسيات'],'1-4':['lv','الألوان وأدوات الفصل'],'1-5':['g','am / is / are'],'1-6':['sr','التحية والوداع'],'1-7':['w','التعريف بالنفس والحروف الكبيرة'],
'2-2':['vl','القارات'],'2-3':['lv','الأعداد من 11 إلى 100'],'2-4':['gw','جمع الأسماء'],'2-5':['rg','الإجابات القصيرة Yes / No'],'2-6':['lw','المعلومات الشخصية'],
'3-2':['rv','أفراد العائلة'],'3-3':['v','شهور السنة'],'3-4':['rg','الملكية: have / has و ’s'],'3-5':['gr','كلمات السؤال'],'3-6':['gw','الاختصارات they’re / isn’t'],
'4-2':['rg','حروف المكان في المدينة'],'4-3':['lv','الوقت والساعة'],'4-4':['g','this / that / these / those'],'4-5':['ls','طلب الطعام والأسعار'],'4-6':['r','تمييز الرأي من المعلومة'],
'5-2':['vw','أسماء الهوايات'],'5-3':['g','can / can’t'],'5-4':['rv','المشاعر'],'5-5':['sl','نبر الجملة'],'5-6':['lg','like / don’t like'],
'6-2':['lv','الروتين اليومي'],'6-3':['g','in / on / at مع الوقت'],'6-4':['lv','الطقس'],'6-5':['lv','الطعام وخطوات الطبخ'],
'7-2':['rv','المهن'],'7-3':['g','إضافة s / es / ies للفعل'],'7-4':['g','always / usually / never'],'7-5':['sl','المكالمات الهاتفية'],'7-6':['r','قراءة الرسوم البيانية'],
'8-2':['rv','الملابس والسفر'],'8-3':['rg','there is / there are'],'8-4':['lg','الاتجاهات وأفعال الأمر'],'8-5':['v','كلمات السفر'],'8-6':['rg','because'],
'9-2':['l','السنوات'],'9-3':['g','was / were'],'9-4':['s','نطق ed'],'9-5':['r','قراءة سير العظماء'],'9-6':['sr','الاعتذار'],
'10-2':['gv','الأفعال الشاذة'],'10-3':['r','ترتيب أحداث القصة'],'10-4':['rg','الاستنتاج وأسئلة did'],'10-5':['g','did / didn’t'],'10-6':['wg','كتابة الماضي'],
'11-2':['lg','المضارع المستمر'],'11-3':['lv','حروف المكان في البيت'],'11-4':['g','المضارع البسيط أم المستمر'],'11-5':['lw','إملاء الجمل المسموعة'],'11-6':['sr','الطلب المهذب'],
'12-2':['wg','be going to'],'12-3':['l','المواعيد والخطط'],'12-4':['g','الماضي والحاضر والمستقبل'],'12-5':['w','إملاء ing'],'12-6':['wg','كتابة بطاقة شكر']};
const actOf=k=>{const[u,i]=k.split('-');return UNITS[u-1].acts[i-1]};
/* list: [{k:'9-3', p:4..10}] → average per skill; the second skill of an activity counts for half */
const skillsOf=list=>{const o={};for(const c in SKILL)o[c]={c,w:0,s:0,n:0,avg:null};list.forEach(({k,p})=>{const m=META[k];if(m)[...m[0]].forEach((c,j)=>{const w=j?.5:1;o[c].w+=w;o[c].s+=w*p*10;o[c].n++})});Object.values(o).forEach(x=>{if(x.n>=2)x.avg=Math.round(x.s/x.w)});return Object.values(o)};
const lvl=a=>a===null?['na','بيانات قليلة']:a>=85?['hi','نقطة قوة']:a>=65?['md','جيدة']:['lo','تحتاج تدريبًا'];
const skillBars=sk=>`<div class="sb">${sk.slice().sort((a,b)=>(b.avg??-1)-(a.avg??-1)).map(x=>{const[c,t]=lvl(x.avg);return `<div class="sbr"><span class="sbn">${ic(SKILL[x.c][1],30)}${SKILL[x.c][0]}</span><span class="sbt" title="من ${x.n} أنشطة"><i style="width:${x.avg??0}%"></i></span><b>${x.avg===null?'':x.avg+'%'}</b><span class="lvl0 ${c}">${t}</span></div>`}).join('')}</div>`;
