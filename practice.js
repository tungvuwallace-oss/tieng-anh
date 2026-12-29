/* Bé học tiếng Anh — 2. Luyện tập bằng bút cảm ứng (Apple Pencil, bút Android, ngón tay) */
const PEN=Object.assign({penOnly:false,size:'m',color:'#1f5fbf'},(()=>{try{return JSON.parse(localStorage.getItem('penCfg'))||{}}catch(e){return{}}})());
const savePen=()=>{try{localStorage.setItem('penCfg',JSON.stringify(PEN))}catch(e){}};
let sawPen=false;
const HAND='"Hand","Comic Relief","Comic Sans MS",sans-serif';
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z" fill="FILL" stroke="#c98a00" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const starsHtml=(n,m=3)=>'<span class="stars" aria-label="'+n+' trên '+m+' sao">'+[...Array(m)].map((_,i)=>STAR.replace('FILL',i<n?'#ffc83d':'#fbf3dc')).join('')+'</span>';
const ICON={undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
clear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
spk:SPK};

/* ---------- âm thanh vui (không cần mạng) ---------- */
let actx=null;
function chime(ok){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime;(ok?[523,659,784]:[330,262]).forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.12);g.gain.linearRampToValueAtTime(.18,t+i*.12+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.12+.35);o.connect(g).connect(actx.destination);o.start(t+i*.12);o.stop(t+i*.12+.4)})}catch(e){}}
let toastT=null;
function toast(msg){let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';el.style.cssText='position:fixed;left:50%;top:calc(76px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:40;background:#16325c;color:#fff;padding:10px 18px;border-radius:14px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.25);max-width:90vw;text-align:center';document.body.appendChild(el)}el.textContent=msg;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true},2600)}

/* ---------- bảng viết ---------- */
class Pad{
 constructor(wrap,opt){this.wrap=wrap;this.g=wrap.querySelector('canvas.g');this.c=wrap.querySelector('canvas.i');this.opt=opt||{};this.strokes=[];this.curS=null;this.locked=false;this.W=0;this.H=0;
  const c=this.c;this.h={d:e=>this.down(e),m:e=>this.move(e),u:e=>this.up(e)};
  c.addEventListener('pointerdown',this.h.d);c.addEventListener('pointermove',this.h.m);c.addEventListener('pointerup',this.h.u);c.addEventListener('pointercancel',this.h.u);
  c.addEventListener('touchstart',e=>{if(e.touches.length===1)e.preventDefault()},{passive:false});
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(wrap);this.resize()}
 resize(){const r=this.wrap.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;
  if(this.W&&(this.W!==W||this.H!==H)){const sx=W/this.W,sy=H/this.H;for(const s of this.strokes)for(const p of s.pts){p[0]*=sx;p[1]*=sy}}
  this.W=W;this.H=H;const d=Math.min(2,window.devicePixelRatio||1);for(const cv of[this.g,this.c]){cv.width=W*d;cv.height=H*d;cv.getContext('2d').setTransform(d,0,0,d,0,0)}
  this.drawGuide();this.redraw();if(this.opt.onResize)this.opt.onResize(this)}
 drawGuide(){const x=this.g.getContext('2d');x.clearRect(0,0,this.W,this.H);if(this.opt.guide)this.opt.guide(x,this.W,this.H,this)}
 pos(e){const r=this.c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,e.pointerType==='pen'?(e.pressure||.5):.5]}
 down(e){if(this.locked)return;if(e.pointerType==='pen'&&!sawPen){sawPen=true;toast('Đã nhận bút cảm ứng: tay chạm màn hình sẽ không vẽ nữa')}
  if(e.pointerType==='touch'&&(PEN.penOnly||sawPen))return;if(this.curS)return;e.preventDefault();try{this.c.setPointerCapture(e.pointerId)}catch(x){}
  this.pid=e.pointerId;this.curS={t:e.pointerType,pts:[this.pos(e)]};const p=this.curS.pts[0];this.seg(p,[p[0]+.1,p[1]+.1,p[2]],e.pointerType)}
 move(e){if(!this.curS||e.pointerId!==this.pid)return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  for(const ev of(evs.length?evs:[e])){const p=this.pos(ev),pts=this.curS.pts,l=pts[pts.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<1.5)continue;pts.push(p);this.seg(l,p,this.curS.t)}}
 up(e){if(!this.curS||e.pointerId!==this.pid)return;const s=this.curS;this.curS=null;if(s.pts.length===1){const p=s.pts[0];s.pts.push([p[0]+.5,p[1]+.5,p[2]])}
  this.strokes.push(s);if(this.opt.onStroke)this.opt.onStroke(s,this)}
 lw(p,t){const b={s:4,m:7,l:11}[PEN.size]||7;return t==='pen'?b*(.55+.9*p):b}
 seg(a,b,t,ctx,col){const x=ctx||this.c.getContext('2d');x.strokeStyle=col||PEN.color;x.lineCap='round';x.lineJoin='round';x.lineWidth=this.lw(b[2],t);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
 redraw(){const x=this.c.getContext('2d');x.clearRect(0,0,this.W,this.H);for(const s of this.strokes){const col=s.col;for(let i=1;i<s.pts.length;i++)this.seg(s.pts[i-1],s.pts[i],s.t,x,col)}}
 undo(){this.strokes.pop();this.redraw()}
 clear(){this.strokes=[];this.redraw()}
 drop(s,delay){setTimeout(()=>{const i=this.strokes.indexOf(s);if(i>=0){this.strokes.splice(i,1);this.redraw()}},delay||0)}
 destroy(){this.ro.disconnect()}
}
const padHtml=(cls,inner)=>`<div class="pad ${cls||''}">${inner||''}<canvas class="g"></canvas><canvas class="i" aria-label="Vùng viết bằng bút"></canvas></div>`;
const relRect=(el,pad)=>{const a=el.getBoundingClientRect(),b=pad.wrap.getBoundingClientRect();return{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}};
const inRect=(p,r,m=0)=>p[0]>=r.x-m&&p[0]<=r.x+r.w+m&&p[1]>=r.y-m&&p[1]<=r.y+r.h+m;
function inPoly(pt,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}

/* ---------- dòng kẻ và chữ mẫu ---------- */
function layoutText(ctx,W,H,lines,maxFs){ctx.font=`700 100px ${HAND}`;const mw=Math.max(...lines.map(l=>ctx.measureText(l).width))/100;
 const fs=Math.min(maxFs||999,H/(lines.length*1.62),.88*W/Math.max(mw,.5));const lh=fs*1.6;const top=(H-lh*lines.length)/2;
 ctx.font=`700 ${fs}px ${HAND}`;return{fs,lines:lines.map((t,i)=>{const w=ctx.measureText(t).width;return{t,x:(W-w)/2,base:top+lh*i+fs*1.08}})}}
function drawRules(ctx,W,L){const fs=L.fs;for(const l of L.lines){const b=l.base,ys=[b-fs*.78,b-fs*.47,b,b+fs*.26];ys.forEach((y,i)=>{ctx.strokeStyle=i===2?'#8fb0e0':i===1?'#d6c6f0':'#cfe0f5';ctx.lineWidth=i===2?2:1.4;ctx.setLineDash(i===1?[8,8]:[]);ctx.beginPath();ctx.moveTo(18,y);ctx.lineTo(W-18,y);ctx.stroke()});ctx.setLineDash([])}}
function drawModel(ctx,L,mode){ctx.font=`700 ${L.fs}px ${HAND}`;ctx.textBaseline='alphabetic';for(const l of L.lines){if(mode!=='none'){ctx.fillStyle='#e3ebf8';ctx.fillText(l.t,l.x,l.base);ctx.strokeStyle='#8aa6d6';ctx.lineWidth=Math.max(1.5,L.fs*.018);ctx.setLineDash([L.fs*.06,L.fs*.07]);ctx.strokeText(l.t,l.x,l.base);ctx.setLineDash([])}}
 if(mode!=='none'&&L.lines[0]){const l=L.lines[0];ctx.fillStyle='#2e8b57';ctx.beginPath();ctx.arc(l.x-L.fs*.12,l.base-L.fs*.55,Math.max(5,L.fs*.05),0,7);ctx.fill()}}
function off(W,H){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(W));c.height=Math.max(1,Math.round(H));return c}
/* chấm bài tô chữ: phủ kín chữ mẫu + không tô ra ngoài */
function scoreTrace(pad,L){const k=.5,w=pad.W*k,h=pad.H*k,fs=L.fs;
 const T=off(w,h),D=off(w,h),I=off(w,h),t=T.getContext('2d'),d=D.getContext('2d'),ii=I.getContext('2d');
 for(const x of[t,d]){x.scale(k,k);x.font=`700 ${fs}px ${HAND}`;x.fillStyle='#000';x.strokeStyle='#000';x.lineJoin='round'}
 for(const l of L.lines){t.fillText(l.t,l.x,l.base);d.fillText(l.t,l.x,l.base);d.lineWidth=fs*.2;d.strokeText(l.t,l.x,l.base)}
 ii.scale(k,k);ii.strokeStyle='#000';ii.lineCap='round';ii.lineJoin='round';ii.lineWidth=Math.max(fs*.2,14);
 let n=0;for(const s of pad.strokes){ii.beginPath();s.pts.forEach((p,i)=>i?ii.lineTo(p[0],p[1]):ii.moveTo(p[0],p[1]));ii.stroke();n+=s.pts.length}
 if(!n)return 0;
 const td=t.getImageData(0,0,T.width,T.height).data,dd=d.getImageData(0,0,D.width,D.height).data,id=ii.getImageData(0,0,I.width,I.height).data;
 let tot=0,cov=0;for(let y=0;y<T.height;y+=2)for(let x=0;x<T.width;x+=2){const o=(y*T.width+x)*4+3;if(td[o]>100){tot++;if(id[o]>0)cov++}}
 let inn=0,all=0;for(const s of pad.strokes)for(const p of s.pts){const x=Math.round(p[0]*k),y=Math.round(p[1]*k);if(x<0||y<0||x>=D.width||y>=D.height){all++;continue}all++;if(dd[(y*D.width+x)*4+3]>0)inn++}
 const c=tot?cov/tot:0,pr=all?inn/all:0;if(c<.12)return 0;return Math.max(0,Math.min(1,.65*Math.min(1,c/.85)+.35*pr))}
const starsOf=(sc,a=.85,b=.65,c=.4)=>sc>=a?3:sc>=b?2:sc>=c?1:0;
/* nhận dạng từng chữ cái viết trong ô (không cần mạng) */
const LG={w:24,h:36};
function boxLayout(W,H,n){const bh=Math.min(H*.86,190),bw=Math.min(bh*.74,(W-40)/n),gap=Math.min(12,bw*.1),tot=n*bw+(n-1)*gap,x0=(W-tot)/2,y0=(H-bh)/2;
 const base=y0+bh*.7,xh=bh*.27;const t=off(10,10).getContext('2d');t.font=`700 100px ${HAND}`;const xr=t.measureText('x').actualBoundingBoxAscent/100;const fs=xh/xr;
 return{n,bw,bh,gap,x0,y0,base,xh,fs,box:i=>({x:x0+i*(bw+gap),y:y0,w:bw,h:bh})}}
function drawBoxes(ctx,B){for(let i=0;i<B.n;i++){const r=B.box(i);ctx.fillStyle='#fbfdff';ctx.strokeStyle='#bcd0ee';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(r.x,r.y,r.w,r.h,12):ctx.rect(r.x,r.y,r.w,r.h);ctx.fill();ctx.stroke();
 [[B.base-B.bh*.5,'#cfe0f5',[]],[B.base-B.xh,'#d6c6f0',[6,6]],[B.base,'#8fb0e0',[]],[B.base+B.bh*.2,'#cfe0f5',[]]].forEach(([y,c,d])=>{ctx.strokeStyle=c;ctx.lineWidth=y===B.base?2:1.3;ctx.setLineDash(d);ctx.beginPath();ctx.moveTo(r.x+4,y);ctx.lineTo(r.x+r.w-4,y);ctx.stroke()});ctx.setLineDash([])}}
function gridOf(cv){const c=off(LG.w,LG.h),x=c.getContext('2d');x.drawImage(cv,0,0,LG.w,LG.h);const d=x.getImageData(0,0,LG.w,LG.h).data;let a=new Float32Array(LG.w*LG.h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]/255;
 for(let r=0;r<2;r++){const b=new Float32Array(a.length);for(let y=0;y<LG.h;y++)for(let xx=0;xx<LG.w;xx++){let s=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=xx+dx,Y=y+dy;if(X>=0&&Y>=0&&X<LG.w&&Y<LG.h){s+=a[Y*LG.w+X];n++}}b[y*LG.w+xx]=s/n}a=b}
 let m=0;for(const v of a)m+=v*v;m=Math.sqrt(m)||1;for(let i=0;i<a.length;i++)a[i]/=m;return a}
/* căn giữa theo chiều ngang trong ô để bé viết lệch trái/phải vẫn nhận */
function centerX(cv){const w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data;let x0=w,x1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>30){if(x<x0)x0=x;if(x>x1)x1=x}if(x1<0)return null;const o=off(w,h);o.getContext('2d').drawImage(cv,(w-(x1+x0+1))/2,0);return o}
let TPL=null;
/* các cặp chữ dễ lẫn khi viết tay: cho phép nếu điểm gần nhau */
const CONF={i:'lj',l:'it',j:'i',t:'l',o:'ac',a:'o',c:'o',n:'h',h:'n',u:'vy',v:'uy',y:'v',g:'q',q:'g',b:'h',e:'c'};
function templates(B){const key=Math.round(B.bw)+'x'+Math.round(B.bh);if(TPL&&TPL.key===key)return TPL;const fonts=[HAND,'sans-serif'];const out=[];
 for(const ch of 'abcdefghijklmnopqrstuvwxyz')for(const f of fonts){const c=off(B.bw,B.bh),x=c.getContext('2d');x.font=`700 ${B.fs}px ${f}`;x.fillStyle='#000';const w=x.measureText(ch).width;x.fillText(ch,(B.bw-w)/2,B.base-B.y0);out.push({ch,g:gridOf(centerX(c)||c)})}
 TPL={key,list:out};return TPL}
function recogBox(pad,B,i){const r=B.box(i);const ss=pad.strokes.filter(s=>{const cx=s.pts.reduce((a,p)=>a+p[0],0)/s.pts.length;return cx>=r.x-B.gap/2&&cx<r.x+r.w+B.gap/2});if(!ss.length)return null;
 const c=off(r.w,r.h),x=c.getContext('2d');x.strokeStyle='#000';x.lineCap='round';x.lineJoin='round';x.lineWidth=Math.max(4,B.fs*.11);
 for(const s of ss){x.beginPath();s.pts.forEach((p,k)=>k?x.lineTo(p[0]-r.x,p[1]-r.y):x.moveTo(p[0]-r.x,p[1]-r.y));x.stroke()}
 const g=gridOf(centerX(c)||c);const T=templates(B);const sc={};for(const t of T.list){let s=0;for(let k=0;k<g.length;k++)s+=g[k]*t.g[k];if(!(t.ch in sc)||s>sc[t.ch])sc[t.ch]=s}
 return Object.entries(sc).sort((a,b)=>b[1]-a[1])}

/* ---------- ngân hàng bài tập (lấy từ truyện) ---------- */
const okWord=w=>/^[a-z]{3,9}$/.test(w)&&GLOSS[w];
const ALLW=[...new Set(THEMES.flatMap(t=>t[1]))].filter(okWord);
function vocabOf(n){const L=LESSONS[n];return[...new Set([...(L?L.voc:[]),...storyVocab(S(n))])].filter(okWord)}
function blankable(s,pool){const ws=words(s).filter(w=>/^[a-z]{3,9}$/.test(w)&&!STOP.has(w)&&look(w));const pref=ws.filter(w=>pool.includes((look(w)||[])[0]));return pref.length?pref:ws}
function fill(arr,n,extra){const out=[...new Set(arr)];for(const w of shuffle(extra))if(out.length>=n)break;else if(!out.includes(w))out.push(w);return out.slice(0,n)}
const sameStem=(a,b)=>a.slice(0,3)===b.slice(0,3)||(look(a)||[a])[0]===(look(b)||[b])[0];
function mkCircle(s,ans,pool){const others=shuffle(pool.filter(w=>w!==ans&&!sameStem(w,ans)&&!new RegExp('\\b'+w+'\\b','i').test(s)&&Math.abs(w.length-ans.length)<=4));const opts=fill(others.slice(0,2),2,ALLW.filter(w=>w!==ans&&!sameStem(w,ans)));return{type:'circle',sent:s,ans,opts:shuffle([ans,...opts])}}
function storySet(n){const st=S(n);const v=shuffle(vocabOf(n));const pool=fill(v,8,ALLW);const ss=shuffle(sents(st.b).filter(s=>words(s).length>=3&&words(s).length<=10));const items=[];
 items.push({type:'trace',text:pool[0],vi:GLOSS[pool[0]]});
 items.push({type:'match',pairs:pool.slice(1,5).map(w=>[w,GLOSS[w]])});
 let used=new Set();
 for(const s of ss){const b=blankable(s,pool);if(b.length){const a=b[0];items.push(mkCircle(s,a,pool));used.add(s);break}}
 const lw=pool[5];items.push({type:'listen',ans:lw,opts:shuffle([lw,...fill(pool.filter(w=>w!==lw&&!sameStem(w,lw)).slice(4),2,ALLW.filter(w=>w!==lw&&!sameStem(w,lw)))])});
 for(const s of ss){if(used.has(s))continue;const b=blankable(s,pool).filter(w=>w.length<=7);if(b.length){items.push({type:'write',sent:s,ans:b[0]});used.add(s);break}}
 const cs=sents(st.b).filter(s=>s.length>=10&&s.length<=34).sort((a,b)=>a.length-b.length)[0]||sents(st.b).sort((a,b)=>a.length-b.length)[0];items.push({type:'copy',text:cs});
 return items}
function randSent(){for(let k=0;k<50;k++){const st=STORIES[Math.random()*100|0];const s=shuffle(sents(st.b).filter(x=>words(x).length>=3&&words(x).length<=10))[0];if(!s)continue;const b=blankable(s,ALLW);if(b.length)return{s,a:b[Math.random()*b.length|0],n:st.n}}return{s:'She sees a lion.',a:'lion',n:1}}
function typeSet(kind,arg){const W=shuffle(arg!==undefined&&THEMES[arg]?THEMES[arg][1].filter(okWord):ALLW);const items=[];
 for(let i=0;i<5;i++){
  if(kind==='trace')items.push({type:'trace',text:W[i%W.length],vi:GLOSS[W[i%W.length]]});
  else if(kind==='match'){let ws=W.slice(i*4,i*4+4);if(ws.length<4)ws=shuffle(ALLW).slice(0,4);items.push({type:'match',pairs:ws.map(w=>[w,GLOSS[w]])})}
  else if(kind==='circle'){const r=randSent();items.push(mkCircle(r.s,r.a,ALLW))}
  else if(kind==='listen'){const a=W[i];items.push({type:'listen',ans:a,opts:shuffle([a,...shuffle(W.filter(w=>w!==a&&!sameStem(w,a))).slice(0,2)])})}
  else if(kind==='write'){let r;for(let k=0;k<20;k++){r=randSent();if(r.a.length<=7)break}items.push({type:'write',sent:r.s,ans:r.a})}
  else if(kind==='copy'){let s;for(let k=0;k<40;k++){const st=STORIES[Math.random()*100|0];s=sents(st.b).filter(x=>x.length>=10&&x.length<=30)[0];if(s)break}items.push({type:'copy',text:s||'I like to read.'})}}
 return items}
const LETTER_WORDS={A:'apple',B:'banana',C:'cat',D:'dog',E:'egg',F:'fish',G:'gift',H:'horse',I:'ice cream',J:'juice',K:'kiwi',L:'lion',M:'mouse',N:'nose',O:'orange',P:'pizza',Q:'queen',R:'rabbit',S:'sun',T:'turtle',U:'uncle',V:'vet',W:'wolf',X:'box',Y:'yellow',Z:'zoo'};
const TYPES=[['trace','Tô từ vựng','Tô theo chữ mẫu chấm mờ, máy chấm độ phủ kín.','#1f5fbf'],['match','Nối từ với nghĩa','Kẻ đường nối từ tiếng Anh với nghĩa tiếng Việt.','#2e8b57'],['circle','Khoanh đáp án đúng','Đọc câu, khoanh tròn từ còn thiếu.','#e8483b'],['listen','Nghe và khoanh','Nghe từ, khoanh tròn đúng chữ.','#c98a00'],['write','Nghe và viết từ','Nghe câu, tự viết từ còn thiếu.','#7a4fc4'],['copy','Chép câu','Tô cả câu ngắn trong truyện.','#0f8a8a']];
const TNAME=Object.fromEntries(TYPES.map(t=>[t[0],t[1]]));

/* ---------- phiên luyện tập ---------- */
let SES=null;
function practiceRoute(a){let m;
 if(m=a.match(/^story-(\d+)$/)){const n=Math.min(100,Math.max(1,+m[1]));if(!SES||SES.key!==a)SES={key:a,kind:'story',story:n,label:'Truyện '+n+': '+S(n).t,items:storySet(n),i:0,res:[]};return runView('Luyện tập truyện '+n,'story-'+n)}
 if(m=a.match(/^type-([a-z]+)(?:-(\d+))?$/)){const k=m[1],arg=m[2]!==undefined?+m[2]:undefined;if(!TNAME[k])return{html:practiceHub(),title:'2. Luyện tập'};if(!SES||SES.key!==a)SES={key:a,kind:k,label:TNAME[k]+(arg!==undefined?' · '+THEMES[arg][0]:''),items:typeSet(k,arg),i:0,res:[]};return runView(TNAME[k],null,arg!==undefined?'vocab':null)}
 if(m=a.match(/^letter-([A-Z])$/)){const L=m[1];if(!SES||SES.key!==a)SES={key:a,kind:'letter',letter:L,label:'Chữ '+L,items:[{type:'trace',text:L+' '+L.toLowerCase(),vi:'Chữ cái '+L,say:L},{type:'trace',text:LETTER_WORDS[L],vi:GLOSS[LETTER_WORDS[L]]||'',say:LETTER_WORDS[L]}],i:0,res:[]};return runView('Tô chữ '+L,null,'letters')}
 return{html:practiceHub(),title:'2. Luyện tập'}}
function runView(title,storyBack,back){const s=SES;
 if(s.i>=s.items.length)return{html:finishView(),title,back:back||(storyBack?null:'practice')};
 const it=s.items[s.i];const R=RENDER[it.type](it);
 const dots=s.items.map((_,i)=>`<i class="${i<s.i?'d':i===s.i?'c':''}"></i>`).join('');
 const tt=$('#toast');if(tt)tt.hidden=true;MOUNT=()=>{const root=$('#exroot');R.mount(root,stars=>itemDone(stars,R))};
 return{title,back:back||'practice',html:`<section class="band"><div class="wrap ex" id="exroot">
<div class="exhead"><span class="note" style="font-weight:800">${esc(s.label)} · Bài ${s.i+1}/${s.items.length}</span><div class="dots">${dots}</div></div>
<div class="ask">${R.say?`<button class="spk" data-say="${esc(R.say)}" aria-label="Nghe">${SPK}</button>`:''}<p>${R.ask}<span class="vi2">${R.askVi||''}</span></p></div>
${R.html}
<div class="extools">${R.noUndo?'':`<button class="ibtn" data-pad="undo">${ICON.undo}<span>Hoàn tác</span></button><button class="ibtn" data-pad="clear">${ICON.clear}<span>Xóa</span></button>`}<span class="sp"></span>${R.check?`<button class="btn blue" id="exCheck">${R.check}</button>`:''}<button class="btn alt" id="exSkip">Bỏ qua</button></div>
<div class="res" id="exRes" hidden></div>
</div></section>`}}
let CURPAD=null;
function itemDone(stars,R){const s=SES;if(s.doneNow)return;s.doneNow=true;s.res[s.i]=stars;chime(stars>0);
 const msg=stars===3?'Tuyệt vời!':stars===2?'Giỏi lắm!':stars===1?'Cố lên, gần đúng rồi!':'Chưa đúng, làm lại nhé!';
 const r=$('#exRes');r.hidden=false;r.innerHTML=`${starsHtml(stars)}<span style="flex:1">${msg}${R.after?'<br><span class="note">'+R.after()+'</span>':''}</span>${stars<3?'<button class="btn alt sm" id="exRetry">Làm lại</button>':''}<button class="btn green" id="exNext">${s.i+1<s.items.length?'Bài tiếp':'Xem kết quả'}</button>`;
 const c=$('#exCheck');if(c)c.disabled=true;const k=$('#exSkip');if(k)k.hidden=true;
 setTimeout(()=>{const n=$('#exNext');if(n)n.focus({preventScroll:true});r.scrollIntoView({block:'nearest',behavior:'smooth'})},60)}
function finishView(){const s=SES;const got=s.res.reduce((a,b)=>a+(b||0),0),max=s.items.length*3;
 if(!s.saved){s.saved=true;savePractice(s.kind==='story'?'story':s.kind==='letter'?'letter':s.kind,s.label,got,max,s.kind==='story'?{story:s.story}:s.kind==='letter'?{letter:s.letter}:null)}
 const big=Math.round(3*got/max);
 const nextL=s.kind==='letter'?String.fromCharCode(s.letter.charCodeAt(0)+1):null;
 return `<section class="band"><div class="wrap ex"><div class="panel finish"><h1>${big===3?'Xuất sắc!':big===2?'Làm tốt lắm!':'Hoàn thành rồi!'}</h1>${starsHtml(big)}<p style="font:800 24px var(--head)">${got}/${max} sao</p><p class="note">${esc(s.label)} · đã lưu vào tiến độ của ${esc(USERS[cur].name)}</p>
<div class="rows" style="max-width:520px;margin:16px auto;text-align:left">${s.items.map((it,i)=>`<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><span>${i+1}. ${esc(TNAME[it.type]||'Tô chữ')}${it.type==='copy'||it.type==='trace'?': '+esc(it.text):it.ans?': '+esc(it.ans):''}</span>${starsHtml(s.res[i]||0)}</div>`).join('')}</div>
<p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn" id="exAgain">Làm lại bộ này</button>${s.kind==='story'?`${s.story<100?`<a class="btn blue" href="#pr-story-${s.story+1}">Truyện ${s.story+1}</a>`:''}<a class="btn alt" href="#story-${s.story}">Đọc lại truyện</a>`:nextL&&nextL<='Z'?`<a class="btn blue" href="#pr-letter-${nextL}">Chữ ${nextL}</a>`:''}<a class="btn alt" href="#practice">Chọn bài khác</a></p></div></div></section>`}

/* ---------- từng dạng bài ---------- */
const RENDER={
 trace(it){const lines=it.text.length>16?wrapLines(it.text,16):[it.text];let L=null;
  return{ask:'Tô theo chữ mẫu: <span style="font-family:'+HAND.replace(/"/g,"'")+'">'+esc(it.text)+'</span>',askVi:esc(it.vi||'')+' · bắt đầu ở chấm xanh',say:it.say||it.text,check:'Chấm điểm',
  html:`<div class="board">${padHtml(lines.length>1?'tall':'')}</div>`,
  mount(root,done){const pad=new Pad(root.querySelector('.pad'),{guide:(x,W,H)=>{L=layoutText(x,W,H,lines,lines.length>1?110:170);drawRules(x,W,L);drawModel(x,L)}});CURPAD=pad;
   UNMOUNT=()=>pad.destroy();$('#exCheck').onclick=()=>{if(!pad.strokes.length){toast('Bé hãy dùng bút tô lên chữ mẫu nhé');return}const sc=scoreTrace(pad,L);const st=starsOf(sc);if(st===0){chime(false);toast('Chưa phủ kín chữ mẫu, bé tô thêm nhé!');return}pad.locked=true;say(it.say||it.text);done(st)}}}},
 copy(it){const r=RENDER.trace(Object.assign({},it,{vi:'Chép câu trong truyện'}));r.ask='Chép câu: tô theo chữ mẫu';r.askVi=esc(it.text);return r},
 match(it){const L=shuffle(it.pairs),Rr=shuffle(it.pairs);let mistakes=0,done0=null;const made=new Set();let flash=null;
  return{ask:'Nối từ tiếng Anh với nghĩa đúng',askVi:'Kẻ một đường từ ô bên trái sang ô bên phải',noUndo:true,
  html:`<div class="board">${padHtml('tall',`<div class="mt"><div class="L">${L.map(p=>`<span data-k="${esc(p[0])}">${esc(p[0])}</span>`).join('')}</div><div class="R">${Rr.map(p=>`<span data-k="${esc(p[0])}">${esc(p[1])}</span>`).join('')}</div></div>`)}</div>`,
  mount(root,done){done0=done;const wrap=root.querySelector('.pad');const pad=new Pad(wrap,{guide:(x,W,H,pd)=>{
    const ls=[...wrap.querySelectorAll('.L span')],rs=[...wrap.querySelectorAll('.R span')];
    for(const k of made){const a=ls.find(e=>e.dataset.k===k),b=rs.find(e=>e.dataset.k===k);if(!a||!b)continue;const ra=relRect(a,pd),rb=relRect(b,pd);x.strokeStyle='#2e8b57';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(ra.x+ra.w,ra.y+ra.h/2);x.lineTo(rb.x,rb.y+rb.h/2);x.stroke()}
    if(flash){x.strokeStyle='#e8483b';x.lineWidth=6;x.setLineDash([10,10]);x.beginPath();x.moveTo(flash[0],flash[1]);x.lineTo(flash[2],flash[3]);x.stroke();x.setLineDash([])}},
   onStroke:(s,pd)=>{const a=s.pts[0],b=s.pts[s.pts.length-1];const ls=[...wrap.querySelectorAll('.L span')],rs=[...wrap.querySelectorAll('.R span')];
    const hit=(p,arr)=>arr.find(e=>inRect(p,relRect(e,pd),16));let l=hit(a,ls),r=hit(b,rs);if(!l||!r){l=hit(b,ls);r=hit(a,rs)}
    pd.drop(s,l&&r?0:350);if(!l||!r)return;const k=l.dataset.k;if(made.has(k))return;
    if(k===r.dataset.k){made.add(k);l.classList.add('ok');r.classList.add('ok');say(k);pd.drawGuide();if(made.size===it.pairs.length){pd.locked=true;setTimeout(()=>done(mistakes===0?3:mistakes<=2?2:1),400)}}
    else{mistakes++;chime(false);const ra=relRect(l,pd),rb=relRect(r,pd);flash=[ra.x+ra.w,ra.y+ra.h/2,rb.x,rb.y+rb.h/2];pd.drawGuide();setTimeout(()=>{flash=null;pd.drawGuide()},800)}}});
   CURPAD=pad;UNMOUNT=()=>pad.destroy()}}},
 circle(it){const parts=it.sent.split(new RegExp('\\b'+it.ans+'\\b'));let mistakes=0;
  return{ask:'Khoanh tròn từ đúng để điền vào chỗ trống',askVi:'Dùng bút vẽ một vòng tròn quanh đáp án',noUndo:true,
  html:`<div class="board"><div class="sent">${esc(parts[0])}<span class="gap"></span>${esc(parts.slice(1).join(it.ans))}</div>${padHtml('short',`<div class="opt3">${it.opts.map(o=>`<span data-o="${esc(o)}">${esc(o)}</span>`).join('')}</div>`)}</div>`,
  after:()=>esc(it.sent),
  mount(root,done){const wrap=root.querySelector('.pad');const pad=new Pad(wrap,{onStroke:(s,pd)=>circlePick(s,pd,wrap,it.ans,ok=>{if(ok){pd.locked=true;{const g=root.querySelector('.gap');g.textContent=it.ans;g.classList.add('f')}say(it.sent);done(mistakes===0?3:mistakes===1?2:1)}else mistakes++})});CURPAD=pad;UNMOUNT=()=>pad.destroy()}}},
 listen(it){let mistakes=0;
  return{ask:'Nghe rồi khoanh tròn từ bé nghe được',askVi:'Bấm loa để nghe lại',say:it.ans,noUndo:true,
  html:`<div class="board"><div class="center" style="padding-top:16px"><button class="btn blue" data-say="${esc(it.ans)}" style="min-height:64px;font-size:20px">${SPK.replace('<svg','<svg width="30" height="30"')} Nghe</button></div>${padHtml('short',`<div class="opt3">${it.opts.map(o=>`<span data-o="${esc(o)}">${esc(o)}</span>`).join('')}</div>`)}</div>`,
  after:()=>esc(it.ans)+' = '+esc(GLOSS[it.ans]||''),
  mount(root,done){setTimeout(()=>say(it.ans),400);const wrap=root.querySelector('.pad');const pad=new Pad(wrap,{onStroke:(s,pd)=>circlePick(s,pd,wrap,it.ans,ok=>{if(ok){pd.locked=true;done(mistakes===0?3:mistakes===1?2:1)}else{mistakes++;setTimeout(()=>say(it.ans),500)}})});CURPAD=pad;UNMOUNT=()=>pad.destroy()}}},
 write(it){const parts=it.sent.split(new RegExp('\\b'+it.ans+'\\b'));let B=null,hint=false,pad=null,marks=null,right=0;const n=it.ans.length;
  return{ask:'Nghe câu và viết từ còn thiếu, mỗi ô một chữ',askVi:'Gợi ý nghĩa: '+esc((look(it.ans)||['',''])[1]||'')+' · từ có '+n+' chữ cái',say:it.sent,check:'Kiểm tra',
  html:`<div class="board"><div class="sent">${esc(parts[0])}<span class="gap"></span>${esc(parts.slice(1).join(it.ans))}</div>${padHtml('short')}</div><p style="margin:8px 0 0"><button class="btn alt sm" id="exHint">Gợi ý chữ cái đầu</button></p>`,
  after:()=>'Đúng '+right+'/'+n+' chữ cái. Máy nhận dạng chữ viết tay gần đúng. <button class="btn alt sm" id="exOver">Người lớn xác nhận bé viết đúng</button>',
  mount(root,done){pad=new Pad(root.querySelector('.pad'),{guide:(x,W,H)=>{B=boxLayout(W,H,n);drawBoxes(x,B);x.font=`700 ${B.fs}px ${HAND}`;
     if(hint&&!marks){const r=B.box(0);x.fillStyle='#dfe8f7';const w=x.measureText(it.ans[0]).width;x.fillText(it.ans[0],r.x+(r.w-w)/2,B.base)}
     if(marks)marks.forEach((ok,i)=>{const r=B.box(i);x.strokeStyle=ok?'#2e8b57':'#e8483b';x.lineWidth=4;x.strokeRect(r.x+2,r.y+2,r.w-4,r.h-4);if(!ok){x.fillStyle='rgba(232,72,59,.28)';const w=x.measureText(it.ans[i]).width;x.fillText(it.ans[i],r.x+(r.w-w)/2,B.base)}})}});
   CURPAD=pad;UNMOUNT=()=>pad.destroy();
   $('#exHint').onclick=()=>{hint=true;pad.drawGuide()};
   $('#exCheck').onclick=()=>{if(!pad.strokes.length){toast('Bé hãy viết mỗi chữ cái vào một ô nhé');return}
    marks=[...it.ans].map((ch,i)=>{const r=recogBox(pad,B,i);if(!r)return false;return r[0][0]===ch||(r[1][0]===ch&&(CONF[ch]||'').includes(r[0][0])&&r[0][1]-r[1][1]<.05)});
    right=marks.filter(Boolean).length;const f=right/n;let st=f===1?3:f>=.7?2:f>=.4?1:0;if(hint&&st>2)st=2;
    pad.locked=true;pad.drawGuide();{const g=root.querySelector('.gap');g.textContent=it.ans;g.classList.add('f')}say(it.sent);done(st);
    const ov=$('#exOver');if(ov)ov.onclick=()=>{SES.res[SES.i]=3;$('#exRes').querySelector('.stars').outerHTML=starsHtml(3);ov.remove();chime(true)}}}}}
};
function wrapLines(t,max){const ws=t.split(' ');const out=[];let l='';for(const w of ws){if((l+' '+w).trim().length>max&&l){out.push(l);l=w}else l=(l+' '+w).trim()}if(l)out.push(l);return out}
function circlePick(s,pd,wrap,ans,cb){const pts=s.pts;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
 const diag=Math.hypot(x1-x0,y1-y0),a=pts[0],b=pts[pts.length-1],closed=pts.length>8&&Math.hypot(a[0]-b[0],a[1]-b[1])<.5*diag;
 const spans=[...wrap.querySelectorAll('.opt3 span')];let pick=null;
 if(closed){const ins=spans.filter(e=>{const r=relRect(e,pd);return inPoly([r.x+r.w/2,r.y+r.h/2],pts)});if(ins.length>1){toast('Khoanh một đáp án thôi nhé');pd.drop(s,300);return}pick=ins[0]}
 if(!pick){let best=0;for(const e of spans){const r=relRect(e,pd);const n=pts.filter(p=>inRect(p,r,10)).length/pts.length;if(n>best){best=n;pick=e}}if(best<.5)pick=null}
 if(!pick){pd.drop(s,400);toast('Bé vẽ vòng tròn quanh một đáp án nhé');return}
 if(pick.dataset.o===ans){pick.classList.add('ok');s.col='#2e8b57';pd.redraw();cb(true)}
 else{pick.classList.add('no');chime(false);s.col='#e8483b';pd.redraw();setTimeout(()=>pick.classList.remove('no'),800);pd.drop(s,700);cb(false)}}

/* ---------- trang Luyện tập ---------- */
function practiceHub(){const p=P[cur];return `<section class="band"><div class="wrap lesson">
<div class="panel" style="border-color:#e8483b"><h2>Cầm bút lên nào!</h2><p class="note" style="font-size:15px">Dùng Apple Pencil, bút cảm ứng Android hoặc ngón tay. Khi app nhận ra bút, tay tì lên màn hình sẽ không vẽ nhầm. ${PEN.penOnly?'<b>Đang bật: chỉ nhận bút.</b>':''} <a href="#settings">Cài đặt bút</a></p></div>
<div><h2>Luyện theo dạng bài</h2><div class="hub">
<a class="hubc" href="#letters" style="--c:#16325c"><span class="big" style="font-family:${HAND.replace(/"/g,"'")}">Aa</span><h3>Tô chữ cái</h3><p>26 chữ cái hoa và thường, kèm một từ mẫu. Đã tô ${Object.keys(p.letters||{}).length}/26.</p></a>
${TYPES.map(t=>{const e=(p.ex||{})[t[0]];return `<a class="hubc" href="#pr-type-${t[0]}" style="--c:${t[3]}"><h3>${t[1]}</h3><p>${t[2]}</p><p class="note">${e?`Đã làm ${e.n} lượt · ${e.stars}/${e.max} sao`:'5 câu mỗi lượt'}</p></a>`}).join('')}
</div></div>
<div class="panel"><h2>Luyện theo truyện</h2><p class="note">Mỗi truyện có 6 bài: tô từ, nối nghĩa, khoanh đáp án, nghe và khoanh, nghe và viết, chép câu. <span class="lg l2"></span>Đã luyện <span class="lg l1"></span>Đã đọc</p>
<div class="map" style="max-width:none;grid-template-columns:repeat(auto-fill,minmax(58px,1fr))">${STORIES.map(st=>{const d=p.done[st.n];return `<a class="${d?'l2':p.visited[st.n]?'l1':'l0'}" href="#pr-story-${st.n}" title="${esc(st.t)}" style="font-size:16px">${st.n}${d?`<small style="display:block;font-size:11px;line-height:1">${d.score}/${d.total}</small>`:''}</a>`}).join('')}</div></div>
</div></section>`}
function lettersView(){const p=P[cur];return `<section class="band"><div class="wrap"><p class="note">Chạm vào một chữ để tô chữ hoa, chữ thường và một từ bắt đầu bằng chữ đó.</p><div class="letters">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l=>`<a href="#pr-letter-${l}">${l}${l.toLowerCase()}${p.letters&&p.letters[l]?`<small>${'★'.repeat(p.letters[l])}</small>`:''}</a>`).join('')}</div></div></section>`}
let deferredInstall=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
function settingsView(){const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 MOUNT=()=>{const pad=new Pad($('.pad'),{guide:(x,W,H)=>{const L=layoutText(x,W,H,['Hello'],120);drawRules(x,W,L);drawModel(x,L)}});CURPAD=pad;UNMOUNT=()=>pad.destroy();offlineStatus()};
 return `<section class="band"><div class="wrap lesson">
<div class="panel"><h2>Bút cảm ứng</h2>
<div class="set"><div><b>Chỉ nhận bút cảm ứng</b><br><span class="note">Bật khi bé dùng Apple Pencil hoặc bút Android để tay tì lên màn hình không vẽ nhầm. Tắt nếu bé viết bằng ngón tay.</span></div><button class="tog ${PEN.penOnly?'on':''}" id="tgPen" aria-label="Chỉ nhận bút cảm ứng" aria-pressed="${PEN.penOnly}"></button></div>
<div class="set"><div><b>Độ to nét bút</b></div><div class="tools" style="margin:0">${[['s','Nhỏ'],['m','Vừa'],['l','To']].map(([k,t])=>`<button class="chip ${PEN.size===k?'on':''}" data-psize="${k}">${t}</button>`).join('')}</div></div>
<div class="set"><div><b>Màu mực</b></div><div class="sw">${['#1f5fbf','#16325c','#e8483b','#2e8b57','#7a4fc4'].map(c=>`<button class="${PEN.color===c?'on':''}" data-pcol="${c}" style="background:${c}" aria-label="Màu ${c}"></button>`).join('')}</div></div>
<p style="margin:14px 0 6px"><b>Viết thử</b></p><div class="board">${padHtml('short')}</div><div class="extools"><button class="ibtn" data-pad="clear">${ICON.clear}<span>Xóa</span></button></div></div>
<div class="panel"><h2>Dùng không cần mạng</h2><p id="offSt" class="note">Đang kiểm tra…</p>
<p class="note">Truyện có file ghi âm (${Object.keys(REC).length} truyện) phát bằng giọng ghi âm thật ngay cả khi không có mạng. Các từ và câu khác đọc bằng giọng có sẵn trên máy.</p></div>
<div class="panel"><h2>Cài app vào máy</h2>${standalone?'<p><b>App đã được cài và đang chạy toàn màn hình.</b></p>':''}
<p><b>iPad (Safari):</b> bấm nút Chia sẻ (ô vuông có mũi tên lên) → <b>Thêm vào MH chính</b> → Thêm.</p>
<p><b>Máy tính bảng Android (Chrome):</b> bấm ⋮ → <b>Cài đặt ứng dụng</b> (hoặc <b>Thêm vào màn hình chính</b>).</p>
${!isIOS?`<p><button class="btn blue" id="btnInstall" ${deferredInstall?'':'hidden'}>Cài app ngay</button></p>`:''}
<p class="note">Sau khi cài, mở app một lần khi có mạng để máy tải đủ bài học và file ghi âm. Từ lần sau dùng được cả khi không có mạng.</p></div>
</div></section>`}
async function offlineStatus(){const el=$('#offSt');if(!el)return;try{if(!('serviceWorker' in navigator)||!window.caches){el.textContent='Trình duyệt này chưa hỗ trợ chạy không cần mạng.';return}
 const keys=await caches.keys();const k=keys.find(x=>x.startsWith('behoc-core-'));if(!k){el.textContent='Chưa tải xong dữ liệu để dùng không cần mạng. Hãy mở app khi có mạng và đợi một lát.';return}
 const n=(await(await caches.open(k)).keys()).length;const ctl=!!navigator.serviceWorker.controller;el.innerHTML=`<b style="color:var(--green)">${ctl?'Sẵn sàng dùng không cần mạng.':'Đã tải dữ liệu.'}</b> Đã lưu ${n} tệp trên máy (bài học, phông chữ, file ghi âm).${ctl?'':' Mở lại app một lần để bắt đầu dùng bản đã lưu.'}`}catch(e){el.textContent='Không kiểm tra được.'}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.pad&&CURPAD){if(d.pad==='undo')CURPAD.undo();else CURPAD.clear();return}
 if(t.id==='exSkip'){SES.res[SES.i]=0;SES.i++;SES.doneNow=false;route();return}
 if(t.id==='exNext'){SES.i++;SES.doneNow=false;route();return}
 if(t.id==='exRetry'){SES.doneNow=false;SES.res[SES.i]=undefined;route();return}
 if(t.id==='exAgain'){const k=SES.key;SES=null;practiceRoute(k);route();return}
 if(t.id==='tgPen'){PEN.penOnly=!PEN.penOnly;savePen();t.classList.toggle('on',PEN.penOnly);t.setAttribute('aria-pressed',PEN.penOnly);if(!PEN.penOnly)sawPen=false;return}
 if(d.psize){PEN.size=d.psize;savePen();document.querySelectorAll('[data-psize]').forEach(b=>b.classList.toggle('on',b===t));if(CURPAD)CURPAD.redraw();return}
 if(d.pcol){PEN.color=d.pcol;savePen();document.querySelectorAll('[data-pcol]').forEach(b=>b.classList.toggle('on',b===t));if(CURPAD)CURPAD.redraw();return}
 if(t.id==='btnInstall'&&deferredInstall){deferredInstall.prompt();deferredInstall=null;t.hidden=true;return}});
/* làm mới bài khi mở lại từ danh sách */
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(SES&&('pr-'+SES.key)!==h)SES=null});

if(document.fonts&&document.fonts.load)document.fonts.load('700 40px Hand').then(()=>{if(CURPAD)CURPAD.drawGuide()}).catch(()=>{});
