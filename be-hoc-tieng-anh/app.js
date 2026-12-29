/* Bé học tiếng Anh — phần chung + 1. Lý thuyết + tiến độ */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SPK='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const spkBtn=t=>`<button class="spk" data-say="${esc(t)}" aria-label="Nghe">${SPK}</button>`;
let MOUNT=null; /* hàm chạy sau khi vẽ trang (bài tập bút) */
let UNMOUNT=null;

/* ---------- âm thanh: file ghi âm trước, giọng máy sau ---------- */
let voice=null;
function pickVoice(){try{const v=speechSynthesis.getVoices();voice=v.find(x=>/en[-_]US/i.test(x.lang)&&x.localService)||v.find(x=>/en[-_]US/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
const normS=t=>String(t).toLowerCase().replace(/[’']/g,"'").replace(/[“”"]/g,'').replace(/[^a-z' ]+/g,' ').replace(/\s+/g,' ').trim();
const RECMAP={};
for(const k in REC){const st=STORIES[k-1];const us=[st.t,...st.b.match(/[^.!?]+[.!?]+["”]?/g).map(x=>x.trim())];us.forEach((u,i)=>{const nk=normS(u);if(nk&&!RECMAP[nk])RECMAP[nk]=[+k,i]})}
const au=new Audio();au.preload='none';let clipEnd=null,clipCb=null,auStory=0,auMode='';
function stopAll(){try{au.pause()}catch(e){}clipEnd=null;clipCb=null;try{speechSynthesis.cancel()}catch(e){}auMode='';markNow(-1);setRecBtns()}
function loadStory(n){const src='audio/story'+n+'.mp3';if(auStory!==n){au.src=src;auStory=n}}
function playClip(n,i,rate,cb){stopAll();loadStory(n);const sg=REC[n].seg[i];au.playbackRate=rate||1;clipEnd=sg[1];clipCb=cb||null;auMode='clip';
 const go=()=>{au.currentTime=sg[0];const p=au.play();if(p&&p.catch)p.catch(()=>{})};if(au.readyState>=1)go();else{au.addEventListener('loadedmetadata',go,{once:true});au.load()}}
function playFull(n,rate){stopAll();loadStory(n);au.playbackRate=rate||1;auMode='full';const go=()=>{au.currentTime=0;const p=au.play();if(p&&p.catch)p.catch(()=>{});setRecBtns()};if(au.readyState>=1)go();else{au.addEventListener('loadedmetadata',go,{once:true});au.load()}}
au.addEventListener('timeupdate',()=>{if(clipEnd!==null&&au.currentTime>=clipEnd){au.pause();clipEnd=null;const cb=clipCb;clipCb=null;if(cb)cb();else{auMode='';markNow(-1);setRecBtns()}}else if(!au.paused)karaoke()});
au.addEventListener('ended',()=>{auMode='';markNow(-1);setRecBtns()});
function markNow(i,wi){document.querySelectorAll('.sn.now,.w.cur').forEach(x=>x.classList.remove('now','cur'));if(i<0)return;const el=document.querySelector('.sn[data-i="'+i+'"]');if(el){el.classList.add('now');if(wi!==undefined){const ws=el.querySelectorAll('.w');if(ws[wi])ws[wi].classList.add('cur')}}const pr=document.querySelector('.prog i');if(pr&&au.duration)pr.style.width=(100*au.currentTime/au.duration)+'%'}
function karaoke(){const n=auStory;if(!REC[n]||!document.querySelector('.story[data-n="'+n+'"]'))return;const t=au.currentTime;const sg=REC[n].seg;let i=sg.findIndex(x=>t>=x[0]&&t<x[1]);if(i<0){markNow(-1);const pr=document.querySelector('.prog i');if(pr&&au.duration)pr.style.width=(100*t/au.duration)+'%';return}
 const el=document.querySelector('.sn[data-i="'+i+'"]');let wi;if(el){const ws=[...el.querySelectorAll('.w')];const L=ws.map(w=>w.textContent.length+2);const tot=L.reduce((a,b)=>a+b,0);const a=sg[i][0]+.12,b=sg[i][1]-.15;let f=(t-a)/Math.max(.1,b-a)*tot;wi=0;for(;wi<L.length-1&&f>L[wi];wi++)f-=L[wi]}markNow(i,wi)}
function setRecBtns(){const b=document.getElementById('recPlay');if(b){b.textContent=auMode==='full'&&!au.paused?'Tạm dừng':'Nghe giọng đọc';b.classList.toggle('on',auMode==='full'&&!au.paused)}const r=document.getElementById('recRep');if(r){r.classList.toggle('on',auMode==='rep');r.textContent=auMode==='rep'?'Dừng đọc theo':'Đọc theo từng câu'}}
let repTimer=null;
function repeatFrom(n,i,rate){if(i>=REC[n].seg.length){stopAll();return}playClip(n,i,rate,()=>{auMode='rep';setRecBtns();const len=(REC[n].seg[i][1]-REC[n].seg[i][0])/(rate||1);clearTimeout(repTimer);repTimer=setTimeout(()=>{if(auMode==='rep')repeatFrom(n,i+1,rate)},len*1000+1500)});auMode='rep';markNow(i);setRecBtns()}
let recRate=1;
function say(t,rate){clearTimeout(repTimer);const k=normS(t);if(RECMAP[k]){playClip(RECMAP[k][0],RECMAP[k][1],rate&&rate<.8?.8:1);return}
 for(const n in REC)if(normS(STORIES[n-1].b)===k){playFull(+n,rate&&rate<.8?.75:1);return}
 stopAll();try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/\.\.\.|…/g,' '));u.lang='en-US';if(voice)u.voice=voice;u.rate=rate||.85;speechSynthesis.speak(u)}catch(e){}}

/* ---------- từ điển ---------- */
const STOP=new Set('a an the is are am be he she it they i you we his her its their my me him them this that these there to of in on at and but or so for with from by as up out off not no do does did very too also then than if what who when how one two three just only all some any can will would could has have had over into back down around about after before still even again now here every each other go lot get put another really yet though while being been same'.split(' '));
function lemmas(w){w=w.toLowerCase().replace(/[’']s$/,'').replace(/s'$/,'s');const c=[w];
 const irr={feet:'foot',teeth:'teeth',children:'child',found:'found',lost:'lost',tried:'try',dies:'die',lies:'lie',flies:'fly',fell:'fall',went:'go',made:'make',got:'get',ate:'eat',saw:'see',better:'better',best:'best',worst:'worst',bigger:'bigger',younger:'younger',older:'older',oldest:'oldest',largest:'largest',higher:'higher',faster:'faster',closer:'closer',grown:'grow',pieces:'piece',boxes:'box',dishes:'dish',classes:'class',glasses:'glasses',sandwiches:'sandwich',potatoes:'potato',brushes:'brush',watches:'watch',catches:'catch',touches:'touch',reaches:'reach',washes:'wash',finishes:'finish',pushes:'push',crosses:'cross',passes:'pass',chases:'chase',uses:'use',loves:'love'};
 if(irr[w])c.push(irr[w]);
 if(/ies$/.test(w))c.push(w.slice(0,-3)+'y',w.slice(0,-3)+'ie');
 if(/es$/.test(w))c.push(w.slice(0,-2));
 if(/s$/.test(w))c.push(w.slice(0,-1));
 if(/ing$/.test(w))c.push(w.slice(0,-3),w.slice(0,-3)+'e',w.slice(0,-4));
 if(/ed$/.test(w))c.push(w.slice(0,-2),w.slice(0,-1),w.slice(0,-3)+'y',w.slice(0,-3));
 if(/ly$/.test(w))c.push(w.slice(0,-2));
 if(/est$/.test(w))c.push(w.slice(0,-3),w.slice(0,-4));
 if(/er$/.test(w))c.push(w.slice(0,-2),w.slice(0,-3));
 return c}
function look(w){for(const k of lemmas(w))if(GLOSS[k]!==undefined)return[k,GLOSS[k]];return null}
function lookPhrase(a,b){if(!a||!b)return null;const k=(a+' '+b).toLowerCase();if(GLOSS[k])return[k,GLOSS[k]];const la=lemmas(a),lb=lemmas(b);for(const x of la)for(const y of lb){const kk=x+' '+y;if(GLOSS[kk])return[kk,GLOSS[kk]]}return null}
const sents=t=>t.match(/[^.!?]+[.!?]+["”]?/g).map(s=>s.trim());
const words=t=>t.match(/[A-Za-z][A-Za-z’'-]*/g)||[];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- ngữ pháp ---------- */
const GRAM=[
{id:'pres',name:'Thì hiện tại đơn',f:'He / She / It + động từ thêm -s/-es',ex:'Chủ ngữ là he, she, it hoặc một người/con vật số ít thì động từ thêm -s (see → sees). Đuôi -sh, -ch, -s, -x, -o thêm -es (wash → washes, go → goes). Phụ âm + y đổi thành -ies (cry → cries).',re:/^(He|She|It|The [a-z]+|[A-Z][a-z]+) (?!is\b|was\b|has\b|does\b)([a-z]+(?:es|s))\b/,pick:[[ 'She sees a lion.',1],['He washes the dishes.',27],['She cries.',3],['He goes to a shoe store.',98]]},
{id:'be',name:'Động từ to be: am / is / are',f:'I am · He/She/It is · We/You/They are + tính từ/danh từ',ex:'Dùng để nói ai/cái gì là gì hoặc như thế nào. Danh từ số ít đi với is, số nhiều đi với are.',re:/\b(am|is|are) (very |so |too |not )?[a-z]+\.$/,pick:[['The turtle is slow.',1],['The kids are tired.',4],['I am a new student in school.',36],['Lily is sad.',10]]},
{id:'neg',name:'Câu phủ định',f:'do not / does not + động từ nguyên mẫu · is not / are not',ex:'I/you/we/they dùng do not (don’t); he/she/it dùng does not (doesn’t). Sau does not, động từ KHÔNG thêm -s.',re:/\b(does not|do not|don't|doesn't|is not|are not|cannot|can't)\b/i,pick:[['They don’t like math.',4],['She does not like the new song.',6],['He does not have money.',17],['It is not easy to take care of babies.',23]]},
{id:'have',name:'Have / has (có)',f:'I/You/We/They have · He/She/It has + danh từ',ex:'Nói ai đó có cái gì. Have to / has to + động từ = phải làm gì.',re:/\b(has|have)\b(?! to)/,pick:[['The elephant has a long trunk.',1],['Brian has three dogs.',52],['He has to clean the floors.',5],['It has six legs.',57]]},
{id:'there',name:'There is / There are (có)',f:'There is + danh từ số ít · There are + danh từ số nhiều',ex:'Dùng để giới thiệu có cái gì ở đâu. Một vật dùng is, nhiều vật dùng are.',re:/\bThere (is|are)\b/,pick:[['There is pizza under his bed.',21],['There are a lot of snacks.',8],['There are books about animals.',17],['There are many taxis.',25]]},
{id:'cont',name:'Thì hiện tại tiếp diễn',f:'am / is / are + động từ-ing',ex:'Kể việc đang xảy ra ngay lúc nói. Động từ tận cùng -e bỏ e (make → making); một số từ gấp đôi phụ âm (run → running).',re:/\b(am|is|are) (?!boring|interesting|amazing|everything|nothing|something)[a-z]+ing\b/,pick:[['The gorilla is eating a banana.',1],['The teacher is teaching math.',4],['He is playing video games.',5],['I am practicing drawing.',31]]},
{id:'want',name:'Muốn, thích, cần làm gì',f:'want / like / love / need / try / start / decide + to + động từ',ex:'Sau các động từ này thêm to + động từ nguyên mẫu. Cũng có thể dùng like/love + danh từ.',re:/\b(wants?|likes?|loves?|needs?|tries|try|starts?|decides?|hopes?|plans?) to [a-z]+/,pick:[['They want to play.',4],['She loves to dance.',44],['She likes to eat carrots.',55],['He tries to catch it.',57]]},
{id:'can',name:'Can / can’t (có thể)',f:'can / cannot (can’t) + động từ nguyên mẫu',ex:'Nói khả năng hoặc sự cho phép. Sau can động từ giữ nguyên, không thêm -s.',re:/\b(can|can't|cannot)\b/i,pick:[['Mark can borrow books for free.',17],['The ants can smell it.',18],['She can’t stop sneezing.',77],['She cannot see anything.',90]]},
{id:'too',name:'too + tính từ (quá …)',f:'too + tính từ · too + tính từ + to + động từ',ex:'too = quá, nhiều hơn mức mong muốn. Chú ý: too ở cuối câu nghĩa là “cũng”.',re:/\btoo (?=[a-z]+[ .])(?!\.)[a-z]+/,pick:[['The marshmallows are too sweet.',8],['The kiwis are too sour.',8],['It is too tight.',98],['She is too sick to go to school.',77]]},
{id:'adj',name:'Tính từ miêu tả',f:'a/an + tính từ + danh từ · danh từ + is + tính từ',ex:'Tính từ (màu sắc, kích cỡ, cảm giác) đứng TRƯỚC danh từ, hoặc đứng sau is/are. Động từ look, feel, taste + tính từ.',re:/\b(feel|feels|looks|tastes) [a-z]+/,pick:[['The rabbit has soft fur.',1],['The turtles feel rough.',20],['She looks friendly.',3],['It tastes good.',3]]},
{id:'comp',name:'So sánh hơn và nhất',f:'tính từ + -er (than) · the + tính từ + -est',ex:'fast → faster → the fastest; big → bigger; large → the largest. Đặc biệt: good → better → the best; bad → worse → the worst.',re:/\b([a-z]+er than|faster|bigger|higher|closer|better|younger|older|largest|oldest|best|worst)\b/,pick:[['The cat is faster.',47],['He asks if there is a bigger size.',98],['The largest ball is on the bottom.',29],['Brian is the oldest brother.',27]]},
{id:'pos',name:'Sở hữu: ’s và his / her / their',f:'Tên + ’s + danh từ · my / your / his / her / its / our / their + danh từ',ex:'Lily’s birthday = sinh nhật của Lily. his = của cậu ấy, her = của cô ấy, their = của họ.',re:/\b([A-Z][a-z]+['’]s|[a-z]+['’]s)\b/,pick:[['It is Lily’s birthday.',10],['Maria feels pain in her teeth.',16],['His rabbit’s name is Fluffy.',55],['Robert’s room is messy.',21]]},
{id:'seq',name:'Từ nối kể theo thứ tự',f:'First, … Second, … Then, … Later, … Finally, …',ex:'Đặt đầu câu, có dấu phẩy, giúp kể chuyện theo trình tự.',re:/^(First|Second|Then|Finally|Later|Afterwards|Next),?/,pick:[['First, she rolls a large ball of snow.',29],['Then, he has to wash the dishes.',5],['Later, they go play tennis.',22],['Finally, he has to feed his dog.',5]]},
{id:'freq',name:'Trạng từ tần suất',f:'always / usually / sometimes / never + động từ · every day',ex:'always (luôn luôn), sometimes (thỉnh thoảng), never (không bao giờ) đứng trước động từ thường, sau to be. every day đứng cuối câu.',re:/\b(always|never|sometimes|every day|everyday|every Saturday)\b/i,pick:[['Kate walks Toby every day.',11],['Betty’s baby sister cries sometimes.',23],['She never shows any respect.',79],['They always seem happy when they are walking.',52]]},
{id:'prep',name:'Giới từ chỉ nơi chốn',f:'in · on · under · near · behind · next to · in front of',ex:'in = trong, on = trên, under = dưới, near = gần, next to = bên cạnh, in front of = phía trước.',re:/\b(in|on|under|near|behind|inside) the [a-z]+\.$/,pick:[['The toy is in the box.',2],['There is pizza under his bed.',21],['There are toys on the floor.',21],['It is near the edge.',47]]},
{id:'polite',name:'Câu nhờ vả lịch sự',f:'Will you please …? · Can you …, please? · Please + động từ',ex:'Thêm please để lời nhờ lịch sự hơn. Đáp lại bằng Thank you.',re:/\b(please|thank)/i,pick:[['Will you please pass me the peas?',81],['She says, “Thank You!”',19],['She asks her parents nicely.',43],['He makes Donna apologize to the manager.',84]]}
];
const FEAT=Object.keys(LESSONS).map(Number);
const S=n=>STORIES[n-1];
function detect(st){const out=[];const ss=sents(st.b);for(const g of GRAM){const m=ss.filter(s=>g.re.test(s.replace(/’/g,"'")));if(m.length)out.push([g,m.slice(0,3)])}return out}
function hlSent(s,g){const m=s.replace(/’/g,"'").match(g.re);let h=esc(s);if(m){const t=esc(m[0]);h=h.replace(/&#39;/g,"'");const i=h.indexOf(t);if(i>=0)h=h.slice(0,i)+'<mark>'+t+'</mark>'+h.slice(i+t.length)}return h}
function storyVocab(st){const seen=new Set(),out=[];const ws=words(st.b);for(let i=0;i<ws.length;i++){const w=ws[i];if(STOP.has(w.toLowerCase())||/^[A-Z]/.test(w)&&i>0&&!GLOSS[w.toLowerCase()])continue;const r=look(w);if(!r||STOP.has(r[0])||seen.has(r[0]))continue;seen.add(r[0]);out.push(r[0])}return out}
const LIFEKEYS=[[/birthday|party|surprise/i,'Chúc mừng'],[/Christmas|Halloween|Thanksgiving|Father's Day/i,'Chúc mừng'],[/sick|fever|doctor|flu|cold|dentist|nurse/i,'Chúc mừng'],[/buys|store|shop|market|package/i,'Mua sắm'],[/thank|please|sorry|apologize/i,'Cảm ơn'],[/teacher|test|class|school|homework/i,'Khen ngợi'],[/movie|television|radio/i,'Xem phim'],[/eat|food|lunch|dinner|breakfast|snack|pizza|cake/i,'Ăn uống'],[/new student|myself|I am from/i,'Giới thiệu bản thân'],[/lost|map|street|city/i,'Hỏi đường'],[/help|borrow|ask/i,'Nhờ giúp, rủ rê']];
function lifeFor(st){const L=LESSONS[st.n];if(L)return L.life.map(e=>{const k=e.replace(/…/g,'...');return[k,DOCMAP[k]]}).filter(x=>x[1]);const names=[];for(const[r,t]of LIFEKEYS)if(r.test(st.b)&&!names.includes(t))names.push(t);if(!names.length)names.push('Khen ngợi','Nhờ giúp, rủ rê');const out=[];names.slice(0,2).forEach(t=>{const T=TOPICS.find(x=>x.name===t);const k=st.n%T.items.length;for(let i=0;i<3;i++)out.push(T.items[(k+i*3)%T.items.length])});return out}
const THEMES=[
['Con vật',['lion','elephant','turtle','rabbit','gorilla','dog','cat','mouse','fish','sheep','cow','bunny','ant','ladybug','kangaroo','horse','dragon','wolf']],
['Đồ ăn',['banana','apple','strawberry','kiwi','lemon','orange','carrot','egg','rice','soup','noodles','pizza','sandwich','cake','cookie','cupcake','ice cream','candy','lollipop','popcorn','cheese','milk','peas','crackers','cereal']],
['Mùi vị',['sweet','salty','sour','bitter','bland','plain','watery','perfect']],
['Gia đình',['mom','dad','brother','sister','baby','grandmother','grandparents','aunt','uncle','parents','family','friend']],
['Trường học',['school','teacher','student','classmate','class','math','test','quiz','homework','book','pencil','eraser','notebook','backpack','desk','board','dictionary','library','project','grade']],
['Cảm xúc',['happy','sad','angry','mad','upset','tired','bored','scared','excited','lonely','hungry','joyful','sick','healthy']],
['Màu sắc',['red','blue','yellow','green','black','white','brown','gray','pink','orange','navy blue']],
['Cơ thể',['head','eye','nose','mouth','teeth','hair','hand','finger','leg','foot','toe','shoulder','forehead','tummy']],
['Sức khỏe',['fever','cold','flu','pill','medicine','doctor','nurse','dentist','bandage','vet','sneeze','cough']],
['Nơi chốn',['zoo','park','playground','library','kitchen','school','market','store','circus','pool','room','backyard','city','house','restaurant']],
['Hoạt động',['run','jump','swim','dance','sing','draw','read','write','play','eat','drink','sleep','wash','clean','cook','walk','hug','smile','cry','laugh']],
['Miêu tả',['big','small','long','short','tall','slow','fast','soft','rough','smooth','fluffy','wooly','heavy','hot','cold','warm','messy','dirty','new','shiny']],
['Lễ hội',['Christmas','Halloween','birthday','Thanksgiving','Father\'s Day','gift','party','surprise','cake']]];

/* ---------- hồ sơ 2 bé + tiến độ (lưu trên máy, đồng bộ khi có mạng) ---------- */
const USERS={bigbear:{name:'BIG BEAR',col:'#9a6232',svg:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="15" cy="16" r="10" fill="#9a6232"/><circle cx="49" cy="16" r="10" fill="#9a6232"/><circle cx="15" cy="16" r="5" fill="#e0b48a"/><circle cx="49" cy="16" r="5" fill="#e0b48a"/><circle cx="32" cy="36" r="24" fill="#b07440"/><ellipse cx="32" cy="45" rx="11" ry="8" fill="#e8c39c"/><circle cx="23" cy="32" r="3.5" fill="#1d1d1d"/><circle cx="41" cy="32" r="3.5" fill="#1d1d1d"/><ellipse cx="32" cy="41" rx="4.5" ry="3" fill="#1d1d1d"/></svg>'},
apple:{name:'APPLE',col:'#e8483b',svg:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M33 16c2-8 8-11 13-11-1 6-5 10-13 11z" fill="#3f9d5a"/><path d="M32 18c-4-4-10-5-15-3-9 4-11 17-7 28 4 10 10 16 16 16 3 0 4-2 6-2s3 2 6 2c6 0 12-6 16-16 4-11 2-24-7-28-5-2-11-1-15 3z" fill="#e8483b"/><path d="M31 19c0-5-1-9-3-12" stroke="#6b3d1f" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="36" r="3" fill="#1d1d1d"/><circle cx="40" cy="36" r="3" fill="#1d1d1d"/><path d="M26 44q6 5 12 0" stroke="#1d1d1d" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="20" cy="27" rx="4" ry="6" fill="#fff" opacity=".35"/></svg>'}};
const blank=()=>({v:1,updated:0,visited:{},done:{},words:{},game:{played:0,correct:0,best:0},ex:{},letters:{},days:{},hist:[]});
const P={};let cur=null;
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dkey(new Date());
function loadLocal(u){try{const j=JSON.parse(localStorage.getItem('prog_'+u));if(j&&j.v)return Object.assign(blank(),j)}catch(e){}return blank()}
function saveLocal(u){try{localStorage.setItem('prog_'+u,JSON.stringify(P[u]))}catch(e){}}
for(const u in USERS)P[u]=loadLocal(u);
try{const c=localStorage.getItem('curUser');if(USERS[c])cur=c}catch(e){}
function merge(a,b){a=Object.assign(blank(),a);b=Object.assign(blank(),b);for(const x of[a,b])x.game=Object.assign({played:0,correct:0,best:0},x.game);const r=blank();
 const keys=(x,y)=>new Set([...Object.keys(x||{}),...Object.keys(y||{})]);
 for(const k of keys(a.visited,b.visited))r.visited[k]=Math.min(a.visited[k]||Infinity,b.visited[k]||Infinity);
 for(const k of keys(a.done,b.done)){const x=a.done[k],y=b.done[k];r.done[k]=!x?y:!y?x:(y.score>x.score||(y.score===x.score&&y.ts>x.ts))?y:x}
 for(const k of keys(a.words,b.words))r.words[k]=Math.max(a.words[k]||0,b.words[k]||0);
 for(const k of keys(a.days,b.days))r.days[k]=Math.max(a.days[k]||0,b.days[k]||0);
 for(const k of keys(a.letters,b.letters))r.letters[k]=Math.max(a.letters[k]||0,b.letters[k]||0);
 for(const k of keys(a.ex,b.ex)){const x=a.ex[k]||{n:0,stars:0,max:0},y=b.ex[k]||{n:0,stars:0,max:0};r.ex[k]=x.n>=y.n?x:y}
 r.game=(b.updated>a.updated?b:a).game;r.game.best=Math.max(a.game.best||0,b.game.best||0);
 const seen=new Set();r.hist=[...a.hist,...b.hist].filter(h=>{const k=h.t+h.k+h.d;if(seen.has(k))return false;seen.add(k);return true}).sort((x,y)=>y.t-x.t).slice(0,400);
 r.updated=Math.max(a.updated,b.updated);return r}
let sync='local',api=false,pushT=null;
const pinH=()=>{let p='';try{p=localStorage.getItem('appPin')||''}catch(e){}return p?{'x-app-pin':p}:{}};
async function pull(u){if(!navigator.onLine){sync='local';return}try{const r=await fetch('api/progress?user='+u,{headers:pinH(),cache:'no-store'});
 if(r.status===401){sync='pin';api=false;return}
 if(!r.ok||!(r.headers.get('content-type')||'').includes('json')){api=false;sync='local';return}
 const j=await r.json();api=true;sync='ok';if(j.data&&j.data.v)P[u]=merge(P[u],j.data);saveLocal(u)}catch(e){api=false;sync='local'}}
async function push(u){if(!api||!navigator.onLine)return;sync='saving';showSync();try{const r=await fetch('api/progress?user='+u,{method:'PUT',headers:Object.assign({'content-type':'application/json'},pinH()),body:JSON.stringify(P[u])});sync=r.ok?'ok':r.status===401?'pin':'error'}catch(e){sync='error'}showSync()}
addEventListener('online',()=>{if(cur)pull(cur).then(()=>{if(api)push(cur);showSync()})});
function touch(){const p=P[cur];p.updated=Date.now();p.days[today()]=(p.days[today()]||0)+1;saveLocal(cur);clearTimeout(pushT);const u=cur;pushT=setTimeout(()=>push(u),1200);showSync()}
function hist(k,d,mergeKey){const p=P[cur];const last=p.hist[0];
 if(mergeKey&&last&&last.k===k&&last.d.split(' — ')[0]===d.split(' — ')[0]&&Date.now()-last.t<15*60e3){last.d=d;last.t=Date.now()}else p.hist.unshift({t:Date.now(),k,d});
 if(p.hist.length>400)p.hist.length=400}
function markVisit(n){if(!cur)return;const p=P[cur];const first=!p.visited[n];if(first)p.visited[n]=Date.now();
 const l=p.hist[0];if(first||!(l&&l.k==='read'&&l.d==='Truyện '+n+': '+S(n).t&&Date.now()-l.t<30*60e3))hist('read','Truyện '+n+': '+S(n).t);touch()}
function trackWord(w){if(!cur)return;const p=P[cur];const k=w.toLowerCase();const nw=!p.words[k];p.words[k]=(p.words[k]||0)+1;if(nw)hist('word',w+' — '+((look(w)||[])[1]||''));touch()}
/* kết quả bài luyện tập bằng bút */
function savePractice(kind,label,stars,max,extra){if(!cur)return;const p=P[cur];
 const e=p.ex[kind]||(p.ex[kind]={n:0,stars:0,max:0});e.n++;e.stars+=stars;e.max+=max;
 if(extra&&extra.story){const old=p.done[extra.story];if(!old||stars>=old.score)p.done[extra.story]={score:stars,total:max,ts:Date.now()};hist('done','Luyện tập truyện '+extra.story+': '+S(extra.story).t+' — '+stars+'/'+max+' sao')}
 else if(extra&&extra.letter){const st3=Math.round(3*stars/max);p.letters[extra.letter]=Math.max(p.letters[extra.letter]||0,st3);hist('pen','Tô chữ cái '+extra.letter+' — '+stars+'/'+max+' sao')}
 else hist('pen',label+' — '+stars+'/'+max+' sao');
 touch()}
const SYNCTXT={local:'Lưu trên máy này',ok:'Đã đồng bộ',saving:'Đang lưu…',error:'Chưa lưu được lên mạng',pin:'Cần mã PIN'};
function showSync(){const el=document.getElementById('syncTxt');if(el){el.textContent=SYNCTXT[sync];el.dataset.s=sync}}
function avatar(u,size){return `<span class="av" style="width:${size}px;height:${size}px">${USERS[u].svg}</span>`}
function whoBtn(){const b=document.getElementById('whoBtn');if(b)b.innerHTML=cur?avatar(cur,38)+'<span>'+USERS[cur].name+'</span>':'<span>Chọn bé</span>'}
function stats(u){const p=P[u];const done=Object.values(p.done);
 const exAll=Object.values(p.ex||{});const penN=exAll.reduce((s,e)=>s+e.n,0),penStars=exAll.reduce((s,e)=>s+e.stars,0),penMax=exAll.reduce((s,e)=>s+e.max,0);
 let streak=0;const d=new Date();if(!p.days[dkey(d)])d.setDate(d.getDate()-1);while(p.days[dkey(d)]){streak++;d.setDate(d.getDate()-1)}
 return{read:Object.keys(p.visited).length,done:done.length,stars:penStars,penN,acc:penMax?Math.round(100*penStars/penMax):0,words:Object.keys(p.words).length,letters:Object.keys(p.letters||{}).length,days:Object.keys(p.days).length,streak}}
function setUser(u){cur=u;try{localStorage.setItem('curUser',u)}catch(e){}whoBtn();Promise.all(Object.keys(USERS).map(pull)).then(()=>{showSync();if(api)push(u);if(/^#?(progress|home|stories|practice)?$/.test(location.hash))route()})}

/* ---------- các trang ---------- */
const app=$('#app');
const HERO=`<svg viewBox="0 0 480 330" role="img" aria-label="Cuốn vở mở, thỏ và rùa cùng cây bút">
<circle cx="400" cy="62" r="40" fill="#fff3b0"/><circle cx="400" cy="62" r="30" fill="#ffb627"/>
<ellipse cx="240" cy="318" rx="250" ry="60" fill="#5fbf75"/>
<path d="M50 230 Q145 196 240 226 Q335 196 430 230 L430 286 Q335 254 240 284 Q145 254 50 286Z" fill="#1f5fbf"/>
<path d="M60 222 Q145 188 238 218 L238 274 Q145 242 60 274Z" fill="#fff"/><path d="M242 218 Q335 188 420 222 L420 274 Q335 242 242 274Z" fill="#fffaf0"/>
<g stroke="#c9d8f0" stroke-width="2" fill="none"><path d="M75 238 Q145 212 230 236"/><path d="M75 254 Q145 228 230 252"/><path d="M252 236 Q335 212 405 238"/><path d="M252 252 Q335 228 405 254"/></g>
<text x="98" y="250" font-family="Hand,sans-serif" font-weight="700" font-size="30" fill="#16325c">Aa Bb</text>
<text x="276" y="250" font-family="Hand,sans-serif" font-weight="700" font-size="30" fill="#ffe0dc" stroke="#e8483b" stroke-width="1.2" stroke-dasharray="3 3">apple</text>
<g transform="translate(345 160) rotate(28)"><rect x="-9" y="-70" width="18" height="110" rx="6" fill="#ffc83d"/><rect x="-9" y="-70" width="18" height="16" rx="4" fill="#e8483b"/><path d="M-9 40 L0 62 L9 40Z" fill="#f2d2a2"/><path d="M-3 54 L0 62 L3 54Z" fill="#16325c"/></g>
<g transform="translate(118 132)"><ellipse cx="0" cy="58" rx="40" ry="31" fill="#f2f2f2" stroke="#d6d6d6" stroke-width="3"/><circle cx="0" cy="16" r="24" fill="#fff" stroke="#d6d6d6" stroke-width="3"/><ellipse cx="-10" cy="-22" rx="7" ry="24" fill="#fff" stroke="#d6d6d6" stroke-width="3"/><ellipse cx="10" cy="-24" rx="7" ry="24" fill="#fff" stroke="#d6d6d6" stroke-width="3"/><ellipse cx="10" cy="-22" rx="3" ry="15" fill="#ffb3b3"/><ellipse cx="-10" cy="-20" rx="3" ry="15" fill="#ffb3b3"/><circle cx="-8" cy="12" r="3.5" fill="#16325c"/><circle cx="8" cy="12" r="3.5" fill="#16325c"/><circle cx="0" cy="21" r="3" fill="#ff7a8a"/></g>
<g transform="translate(250 186)"><path d="M-40 20 Q-34 -24 0 -26 Q34 -24 40 20Z" fill="#3f9d5a"/><path d="M-26 18 Q-22 -10 0 -12 Q22 -10 26 18Z" fill="#7fd38f"/><circle cx="-52" cy="6" r="13" fill="#9bd36a"/><circle cx="-56" cy="2" r="2.6" fill="#16325c"/></g>
</svg>`;
function home(){const s=stats(cur);const lastRead=Object.entries(P[cur].visited).sort((a,b)=>b[1]-a[1])[0];
return `<header class="hero"><div class="wrap"><div><h1>Chào ${esc(USERS[cur].name)}!</h1><p>Hôm nay mình học gì nào? Phần 1 đọc truyện, nghe giọng đọc và học từ mới. Phần 2 cầm bút lên tô chữ, nối, khoanh và viết.</p><p class="note">${s.read} truyện đã đọc · ${s.stars} sao luyện tập · học liên tiếp ${s.streak} ngày</p></div>${HERO}</div></header>
<section class="band"><div class="wrap"><div class="parts">
<a class="part" href="#learn" style="--c:var(--blueD)"><b>1</b><div><h2>Lý thuyết</h2><p>100 truyện có giọng đọc, mẫu câu, ngữ pháp, từ vựng và câu giao tiếp.</p></div></a>
<a class="part" href="#practice" style="--c:#e8483b"><b>2</b><div><h2>Luyện tập bằng bút</h2><p>Tô chữ, nối từ, khoanh đáp án, nghe rồi khoanh, viết từ, chép câu.</p></div></a></div>
${lastRead?`<p style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn blue" href="#story-${lastRead[0]}">Đọc tiếp truyện ${lastRead[0]}</a><a class="btn" href="#pr-story-${lastRead[0]}">Luyện tập truyện ${lastRead[0]}</a></p>`:`<p style="margin-top:22px"><a class="btn blue" href="#story-1">Bắt đầu với truyện 1</a></p>`}
</div></section>`}
function learn(){return `<section class="band"><div class="wrap"><h2>1. Lý thuyết</h2><div class="hub">
<a class="hubc" href="#stories" style="--c:var(--blueD)"><span class="big">100</span><h3>Truyện ngắn</h3><p>Đọc, nghe giọng đọc, chạm từ để xem nghĩa. Mỗi truyện có mẫu câu, ngữ pháp và từ vựng.</p></a>
<a class="hubc" href="#grammar" style="--c:#e8483b"><span class="big">${GRAM.length}</span><h3>Ngữ pháp</h3><p>Quy tắc ngắn gọn, ví dụ lấy từ truyện.</p></a>
<a class="hubc" href="#vocab" style="--c:#2e8b57"><span class="big">${THEMES.length}</span><h3>Từ vựng theo chủ đề</h3><p>Thẻ lật ghi nhớ, nghe phát âm.</p></a>
<a class="hubc" href="#phrases" style="--c:#c98a00"><span class="big">${TOPICS.reduce((s,t)=>s+t.items.length,0)}</span><h3>Câu giao tiếp</h3><p>${TOPICS.length} chủ đề từ tài liệu 5000 câu giao tiếp.</p></a>
</div></div></section>`}
function card(st){const p=cur&&P[cur];return `<a class="card" href="#story-${st.n}"><span class="num">Truyện ${st.n}</span>${LESSONS[st.n]?'<span class="badge">có dịch</span>':''}${REC[st.n]?'<span class="badge mic">giọng đọc</span>':''}${p&&p.done[st.n]?`<span class="badge ok">${p.done[st.n].score}/${p.done[st.n].total} sao</span>`:p&&p.visited[st.n]?'<span class="badge soft">đã đọc</span>':''}<h3>${esc(st.t)}</h3><p>${esc(st.b)}</p></a>`}
let sFilter='all',sQuery='';
function stories(){return `<section class="band"><div class="wrap"><div class="tools"><button class="chip ${sFilter==='all'?'on':''}" data-sf="all">Tất cả</button><button class="chip ${sFilter==='rec'?'on':''}" data-sf="rec">Có giọng đọc (${Object.keys(REC).length})</button><button class="chip ${sFilter==='feat'?'on':''}" data-sf="feat">Có bản dịch (${FEAT.length})</button><input type="search" id="sq" placeholder="Tìm truyện: dog, birthday…" value="${esc(sQuery)}" aria-label="Tìm truyện"></div><div class="grid" id="sg">${storyGrid()}</div></div></section>`}
function storyGrid(){const q=sQuery.toLowerCase();const l=STORIES.filter(s=>(sFilter==='all'||(sFilter==='feat'&&LESSONS[s.n])||(sFilter==='rec'&&REC[s.n]))&&(!q||(s.t+' '+s.b).toLowerCase().includes(q)||String(s.n)===q));return l.length?l.map(card).join(''):'<p>Không tìm thấy truyện nào.</p>'}
function storyText(st){return st.b.match(/[^.!?]+[.!?]+["”]?/g).map((se,i)=>'<span class="sn" data-i="'+(i+1)+'">'+se.trim().split(/(\s+)/).map(t=>/\s/.test(t)?t:'<span class="tk">'+t.replace(/[A-Za-z][A-Za-z’'-]*/,m=>`<button class="w" data-w="${esc(m)}">${esc(m)}</button>`)+'</span>').join('')+'</span>').join(' ')}
function storyView(n){const st=S(n);const L=LESSONS[n];const det=detect(st);
const pats=L?L.pat.map(p=>`<div><div class="f">${esc(p[0])}</div><div>${esc(p[1])}</div><div class="ex">Ví dụ: ${esc(p[2])}</div></div>`).join(''):det.slice(0,4).map(([g,m])=>`<div><div class="f">${esc(g.f)}</div><div class="ex">Ví dụ: ${hlSent(m[0],g)}</div></div>`).join('');
const grams=L?L.gram.map(g=>`<div><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p><p class="ex"><mark>${esc(g[2])}</mark></p></div>`).join(''):det.slice(0,4).map(([g,m])=>`<div><h3>${esc(g.name)}</h3><p>${esc(g.ex)}</p>${m.map(s=>`<p>• ${hlSent(s,g)}</p>`).join('')}</div>`).join('');
const vl=(L?L.voc:storyVocab(st).slice(0,16)).map(w=>[w,GLOSS[w.toLowerCase()]||(look(w)||[])[1]||'']);
const voc=vl.map(([w,m])=>`<div class="vw"><span><b>${esc(w)}</b><small>${esc(m)}</small></span>${spkBtn(w)}</div>`).join('');
const life=lifeFor(st).map(([e,v])=>`<div class="row"><span class="en">${esc(e)}</span><span class="vi2">${esc(v)}</span>${spkBtn(e)}</div>`).join('');
return `<section class="band"><div class="wrap lesson">
<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">${n>1?`<a class="btn alt sm" href="#story-${n-1}">‹ Truyện ${n-1}</a>`:'<span></span>'}${n<100?`<a class="btn alt sm" href="#story-${n+1}">Truyện ${n+1} ›</a>`:''}</div>
<div class="panel"><h2><i>1</i>${REC[n]?`<button class="ttl sn" data-i="0" data-clip="0">Truyện ${n}: ${esc(st.t)}</button>`:`Truyện ${n}: ${esc(st.t)}`}</h2>
${REC[n]?`<div class="rec"><button class="btn sm" id="recPlay">Nghe giọng đọc</button><button class="btn alt sm" id="recRep">Đọc theo từng câu</button><button class="btn alt sm" id="recRate">Tốc độ: ${recRate===1?'bình thường':'chậm'}</button>${L?'<button class="btn alt sm" id="tgl">Xem bản dịch</button>':''}<span class="prog" aria-hidden="true"><i></i></span></div><p class="note">Giọng đọc chuẩn từ file ghi âm. Chạm vào một từ để xem nghĩa và nghe lại cả câu đó.</p>`:`<p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-say="${esc(st.b)}" data-rate=".8">Nghe cả truyện</button><button class="btn alt sm" data-say="${esc(st.b)}" data-rate=".6">Nghe chậm</button>${L?'<button class="btn alt sm" id="tgl">Xem bản dịch</button>':''}</p><p class="note">Truyện này chưa có file ghi âm nên dùng giọng đọc có sẵn trên máy.</p>`}
<div class="story" data-n="${n}">${storyText(st)}</div>
${L?`<div class="vi" id="vi" hidden>${esc(L.vi)}</div>`:''}</div>
<div class="panel"><h2><i>2</i>Mẫu câu hay dùng</h2><p class="note">Giữ nguyên khung câu, thay phần tiếng Việt (hoặc sau dấu +) bằng từ của bé để nói câu mới.</p><div class="pat">${pats}</div></div>
<div class="panel"><h2><i>3</i>Ngữ pháp trong truyện</h2><div class="gram">${grams}</div><p><a href="#grammar">Xem tất cả bài ngữ pháp →</a></p></div>
<div class="panel"><h2><i>4</i>Từ vựng</h2><div class="voc">${voc}</div></div>
<div class="panel"><h2><i>5</i>Dùng ngoài đời</h2><p class="note">Câu giao tiếp lấy từ tài liệu “5000 câu giao tiếp”, hợp với tình huống trong truyện.</p><div class="rows">${life}</div></div>
<div class="panel center" style="border-color:#e8483b"><h2 style="justify-content:center">Học xong rồi? Cầm bút lên nào!</h2><p class="note">6 bài tập viết bằng bút dựa trên truyện này: tô từ, nối nghĩa, khoanh đáp án, nghe rồi khoanh, viết từ, chép câu.</p><a class="btn" href="#pr-story-${n}">Luyện tập truyện ${n}</a></div>
</div></section>`}
let pTopic=0;
function phrases(){const T=TOPICS[pTopic];return `<section class="band"><div class="wrap"><p class="note">Chọn lọc những câu hợp với bé tiểu học từ tài liệu “5000 câu giao tiếp tiếng Anh thông dụng theo chủ đề”. Nghĩa tiếng Việt giữ nguyên như trong tài liệu.</p><div class="tools">${TOPICS.map((t,i)=>`<button class="chip ${i===pTopic?'on':''}" data-pt="${i}">${esc(t.name)}</button>`).join('')}</div><div class="panel"><h2>${esc(T.name)}</h2><p class="note">Mục trong tài liệu: ${esc(T.src)} · ${T.items.length} câu</p><div class="rows">${T.items.map(([e,v])=>`<div class="row"><span class="en">${esc(e)}</span><span class="vi2">${esc(v)}</span>${spkBtn(e)}</div>`).join('')}</div></div></div></section>`}
function grammar(){return `<section class="band"><div class="wrap"><p class="note">${GRAM.length} chủ điểm, mỗi ví dụ đều lấy từ truyện. Chạm tên truyện để mở bài học.</p><div class="lesson">${GRAM.map((g,i)=>`<div class="panel" id="g-${g.id}"><h2><i>${i+1}</i>${esc(g.name)}</h2><div class="pat"><div><div class="f">${esc(g.f)}</div><div>${esc(g.ex)}</div></div></div><div class="rows" style="margin-top:12px">${g.pick.map(([s,n])=>`<div class="row"><span class="en">${hlSent(s,g)}</span><a class="vi2" href="#story-${n}">Truyện ${n}: ${esc(S(n).t)}</a>${spkBtn(s)}</div>`).join('')}</div></div>`).join('')}</div></div></section>`}
let vTheme=0,flipI=0;
function vocab(){const[name,list]=THEMES[vTheme];const w=list[flipI%list.length];return `<section class="band"><div class="wrap"><p class="note">Tất cả từ đều xuất hiện trong 100 truyện.</p><div class="tools">${THEMES.map((t,i)=>`<button class="chip ${i===vTheme?'on':''}" data-vt="${i}">${esc(t[0])}</button>`).join('')}</div>
<div class="panel"><h2>Thẻ ghi nhớ: ${esc(name)}</h2><div class="flip" id="flip" role="button" tabindex="0" aria-label="Lật thẻ"><div><div class="fc">${esc(w)}</div><div class="fc bk">${esc(GLOSS[w.toLowerCase()]||'')}</div></div></div><p style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px"><button class="btn alt sm" data-fl="-1">‹ Trước</button><button class="btn sm" data-say="${esc(w)}">Nghe</button><button class="btn alt sm" data-fl="1">Tiếp ›</button></p><p class="note center">Chạm vào thẻ để lật xem nghĩa · ${flipI%list.length+1}/${list.length}</p><p class="center"><a class="btn blue sm" href="#pr-type-trace-${vTheme}">Tô các từ nhóm này bằng bút</a></p></div>
<div class="panel" style="margin-top:18px"><h2>Cả nhóm ${esc(name)}</h2><div class="voc">${list.map(x=>`<div class="vw"><span><b>${esc(x)}</b><small>${esc(GLOSS[x.toLowerCase()]||'')}</small></span>${spkBtn(x)}</div>`).join('')}</div></div></div></section>`}
function who(){return `<section class="band"><div class="wrap center"><h1>Hôm nay ai học nào?</h1><p>Chọn hồ sơ để lưu lại quá trình học của bé.</p><div class="pick">${Object.keys(USERS).map(u=>{const s=stats(u);return `<button class="pk" data-user="${u}" style="--c:${USERS[u].col}">${avatar(u,120)}<b>${USERS[u].name}</b><small>${s.read} truyện đã đọc · ${s.stars} sao</small></button>`}).join('')}</div></div></section>`}
const KIND={read:'Đọc',done:'Luyện truyện',word:'Tra từ',pen:'Bài tập bút',game:'Trò chơi'};
const fmt=t=>{const d=new Date(t);return d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})};
let resetArm=false;
function progress(){const p=P[cur],s=stats(cur);const other=Object.keys(USERS).find(u=>u!==cur),so=stats(other);
 const last14=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return[d.getDate()+'/'+(d.getMonth()+1),p.days[dkey(d)]||0]});const mx=Math.max(1,...last14.map(x=>x[1]));
 const tiles=[['Truyện đã đọc',s.read+'/100'],['Truyện đã luyện',s.done],['Bài tập bút',s.penN],['Sao đạt được',s.stars],['Chữ cái đã tô',s.letters+'/26'],['Từ đã tra',s.words],['Số ngày học',s.days],['Học liên tiếp',s.streak+' ngày']];
 const rows=[['Truyện đã đọc',s.read,so.read],['Truyện đã luyện',s.done,so.done],['Bài tập bút',s.penN,so.penN],['Sao đạt được',s.stars,so.stars],['Tỉ lệ sao',s.acc+'%',so.acc+'%'],['Chữ cái đã tô',s.letters,so.letters],['Số ngày học',s.days,so.days]];
 return `<section class="band"><div class="wrap lesson">
<div class="panel me" style="--c:${USERS[cur].col}">${avatar(cur,84)}<div><h1 style="margin:0">${USERS[cur].name}</h1><p class="note" style="margin:0">Cập nhật: ${p.updated?fmt(p.updated):'chưa có'} · <span id="syncTxt"></span></p></div><a class="btn alt sm" href="#settings">Cài đặt</a><a class="btn alt sm" href="#who">Đổi bé</a></div>
${sync==='pin'?`<div class="panel"><h3>Nhập mã PIN để đồng bộ</h3><form id="pinF" class="tools"><input type="password" id="pinI" inputmode="numeric" aria-label="Mã PIN" style="font-size:16px;padding:9px 14px;border-radius:14px;border:2px solid var(--line);min-height:48px"><button class="btn sm">Lưu mã</button></form></div>`:''}
<div class="tiles">${tiles.map(t=>`<div class="tile"><b>${t[1]}</b><span>${t[0]}</span></div>`).join('')}</div>
<div class="panel"><h2>Bản đồ 100 truyện</h2><p class="note"><span class="lg l0"></span>Chưa học <span class="lg l1"></span>Đã đọc <span class="lg l2"></span>Đã luyện tập bằng bút</p><div class="map">${STORIES.map(st=>{const c=p.done[st.n]?'l2':p.visited[st.n]?'l1':'l0';return `<a class="${c}" href="#story-${st.n}" title="${esc(st.t)}">${st.n}</a>`}).join('')}</div></div>
<div class="panel"><h2>14 ngày gần đây</h2><div class="days">${last14.map(([l,v])=>`<div><i style="height:${Math.round(100*v/mx)}%" title="${v} hoạt động"></i><span>${l}</span></div>`).join('')}</div></div>
<div class="panel"><h2>So sánh hai bé</h2><table class="cmp"><thead><tr><th></th><th>${avatar(cur,28)} ${USERS[cur].name}</th><th>${avatar(other,28)} ${USERS[other].name}</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>
<div class="panel"><h2>Lịch sử học</h2>${p.hist.length?`<div class="hist">${p.hist.slice(0,60).map(h=>`<div><time>${fmt(h.t)}</time><span class="k k-${h.k}">${KIND[h.k]||h.k}</span><span>${esc(h.d)}</span></div>`).join('')}</div>`:'<p>Chưa có hoạt động nào.</p>'}</div>
<div class="panel"><h2>Từ bé đã tra</h2>${Object.keys(p.words).length?`<div class="voc">${Object.entries(p.words).sort((a,b)=>b[1]-a[1]).slice(0,60).map(([w,c])=>`<div class="vw"><span><b>${esc(w)}</b><small>${esc((look(w)||[])[1]||'')} · ${c} lần</small></span>${spkBtn(w)}</div>`).join('')}</div>`:'<p>Chưa tra từ nào.</p>'}</div>
<p style="text-align:right"><button class="btn alt sm" id="reset">${resetArm?'Bấm lần nữa để xóa hết tiến độ của '+USERS[cur].name:'Xóa tiến độ của bé'}</button></p>
</div></section>`}

/* ---------- điều hướng ---------- */
const ROUTES={home:[home,'Bé học tiếng Anh',null,'home'],learn:[learn,'1. Lý thuyết','home','learn'],stories:[stories,'100 truyện ngắn','learn','learn'],grammar:[grammar,'Ngữ pháp','learn','learn'],vocab:[vocab,'Từ vựng','learn','learn'],phrases:[phrases,'Câu giao tiếp','learn','learn'],progress:[progress,'Tiến độ','home','progress'],who:[who,'Chọn bé',null,''],settings:[()=>settingsView(),'Cài đặt','progress','progress'],practice:[()=>practiceHub(),'2. Luyện tập','home','practice'],letters:[()=>lettersView(),'Tô chữ cái','practice','practice']};
let backTo=null;
function route(){const h=location.hash.slice(1)||'home';let html,title,tab;backTo=null;
 if(UNMOUNT){try{UNMOUNT()}catch(e){}UNMOUNT=null}MOUNT=null;
 clearTimeout(repTimer);stopAll();
 let m;
 if(!cur&&h!=='who'){html=who();title='Chọn bé';tab=''}
 else if(m=h.match(/^story-(\d+)$/)){const n=Math.min(100,Math.max(1,+m[1]));html=storyView(n);title='Truyện '+n;backTo='stories';tab='learn';markVisit(n)}
 else if(m=h.match(/^pr-(.+)$/)){const r=practiceRoute(m[1]);html=r.html;title=r.title;backTo=r.back||'practice';tab='practice'}
 else{const R=ROUTES[h]||ROUTES.home;html=R[0]();title=R[1];backTo=R[2];tab=R[3]}
 app.innerHTML=html;$('#title').textContent=title;$('#back').hidden=!backTo;
 document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===tab));
 $('#tabs').hidden=!cur;hideBar();showSync();whoBtn();
 if(!/^g-/.test(h))window.scrollTo(0,0);
 if(MOUNT){const f=MOUNT;MOUNT=null;requestAnimationFrame(()=>f())}}
window.addEventListener('hashchange',route);
$('#back').onclick=()=>{location.hash=backTo||'home'};
const bar=$('#bar');let barWord='',barSent=null;
function hideBar(){barSent=null;bar.classList.remove('show');document.querySelectorAll('.w.sel').forEach(x=>x.classList.remove('sel'))}
$('#barX').onclick=hideBar;$('#barS').onclick=()=>barSent?playClip(barSent[0],barSent[1],recRate):say(barWord);
document.addEventListener('click',e=>{const t=e.target.closest('button,[data-fl]');if(!t)return;const d=t.dataset;
if(d.say){say(d.say,+d.rate||undefined);return}
if(d.w){document.querySelectorAll('.w.sel').forEach(x=>x.classList.remove('sel'));t.classList.add('sel');
 const tk=t.parentElement,nx0=tk.nextSibling&&tk.nextSibling.nextSibling,pv0=tk.previousSibling&&tk.previousSibling.previousSibling,nx=nx0&&nx0.querySelector&&nx0.querySelector('.w'),pv=pv0&&pv0.querySelector&&pv0.querySelector('.w');
 let r=lookPhrase(d.w,nx?nx.dataset.w:'')||lookPhrase(pv?pv.dataset.w:'',d.w)||look(d.w);
 barWord=r&&r[0].includes(' ')?r[0]:d.w;$('#barW').textContent=barWord;$('#barM').textContent=r?'— '+r[1]:'— (tên riêng hoặc từ chức năng)';bar.classList.add('show');trackWord(barWord);
 const sn=t.closest('.story .sn'),sv=t.closest('.story');barSent=null;
 if(sn&&sv&&REC[sv.dataset.n]){barSent=[+sv.dataset.n,+sn.dataset.i];$('#barS').textContent='Nghe câu';playClip(barSent[0],barSent[1],recRate)}else{$('#barS').textContent='Nghe';say(barWord)}return}
if(d.clip!==undefined){const n=+$('.story').dataset.n;playClip(n,+d.clip,recRate);markNow(+d.clip);return}
if(t.id==='recPlay'){const n=+$('.story').dataset.n;if(auMode==='full'&&!au.paused){au.pause();setRecBtns()}else if(auMode==='full'&&au.paused&&auStory===n){au.play();setRecBtns()}else playFull(n,recRate);return}
if(t.id==='recRep'){const n=+$('.story').dataset.n;if(auMode==='rep'){clearTimeout(repTimer);stopAll()}else repeatFrom(n,0,recRate);return}
if(t.id==='recRate'){recRate=recRate===1?.75:1;au.playbackRate=recRate;t.textContent='Tốc độ: '+(recRate===1?'bình thường':'chậm');return}
if(t.id==='tgl'){const v=$('#vi');v.hidden=!v.hidden;t.textContent=v.hidden?'Xem bản dịch':'Ẩn bản dịch';return}
if(d.sf){sFilter=d.sf;route();return}
if(d.pt){pTopic=+d.pt;route();return}
if(d.vt){vTheme=+d.vt;flipI=0;route();return}
if(d.fl){const L=THEMES[vTheme][1].length;flipI=(flipI+ +d.fl+L)%L;route();return}
if(d.user){setUser(d.user);location.hash='home';route();return}
if(t.id==='whoBtn'){location.hash='who';return}
if(t.id==='reset'){if(!resetArm){resetArm=true;route();setTimeout(()=>{resetArm=false},6000);return}resetArm=false;P[cur]=blank();touch();route();return}
});
document.addEventListener('click',e=>{const f=e.target.closest('#flip');if(f)f.classList.toggle('on')});
document.addEventListener('keydown',e=>{if(e.target.id==='flip'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.classList.toggle('on')}});
document.addEventListener('submit',e=>{if(e.target.id==='pinF'){e.preventDefault();try{localStorage.setItem('appPin',$('#pinI').value.trim())}catch(x){}pull(cur).then(()=>{route();if(api)push(cur)})}});
document.addEventListener('input',e=>{if(e.target.id==='sq'){sQuery=e.target.value;$('#sg').innerHTML=storyGrid()}});
function boot(){whoBtn();const go=()=>{if(go.d)return;go.d=1;route()};try{document.fonts.load('700 40px Hand').then(go,go)}catch(e){}setTimeout(go,1200);if(cur)Promise.all(Object.keys(USERS).map(pull)).then(()=>{showSync();if(api)push(cur)})}
