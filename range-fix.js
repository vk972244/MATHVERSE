/* MATHVERSE range, rules and effects */
/* "None of the above" is the correct answer on about 8% of questions (was 20%) */
const NONE_P=0.08;
function buildOptions(text,ans){
const set=new Set([ans]);
let tries=0;
const big=Math.abs(ans)>200;
while(set.size<4&&tries++<80){
const delta=Math.max(1,Math.round(Math.abs(ans)*.05));
let w;
if(big&&Math.random()<.5){const dg=[10,100,1000][rnd(0,2)];w=ans+(Math.random()<.5?dg:-dg)*rnd(1,3)}
else w=ans+rnd(-4,4)*delta+(Math.random()<.5?rnd(1,9):-rnd(1,9));
if(w!==ans&&(ans<0||w>=0))set.add(+w.toFixed(2))
}
let opts=shuffle([...set]).slice(0,4);
if(!opts.includes(ans))opts[rnd(0,3)]=ans;
let correct;
if(Math.random()<NONE_P){const i=opts.indexOf(ans);let w;do{w=ans+rnd(1,15)}while(opts.includes(w));opts[i]=w;correct=4}
else correct=opts.indexOf(ans);
return{text,opts:opts.map(String),correct}
}
function fracQuestion(p){
const num=Math.round(p*10),den=1000,g=gcd(num,den);
const right=(num/g)+'/'+(den/g);
const pool=['1/2','1/4','3/4','1/5','2/5','3/5','1/8','1/10','3/20','1/20','1/40','3/8','1/3','2/3','5/8','7/8','7/20','9/20'].filter(x=>x!==right);
shuffle(pool);
const opts=[right,pool[0],pool[1],pool[2]];
shuffle(opts);
let correctIdx;
if(Math.random()<NONE_P){opts[opts.indexOf(right)]=pool[3];correctIdx=4}
else correctIdx=opts.indexOf(right);
return{text:p+'%'+T().pctFrac+' = ?',opts,correct:correctIdx}
}
/* number rules: Easy mostly 1-2 digit, sometimes 3. Normal 2-3 digit. God of War 4-5 digit, 6 digit very rarely.
   Square, Cube, Percentage use the manual range slider. Numbers never repeat inside one question. */
function pickDigits(){
const r=Math.random(),m=cfg.mode;
if(m==='easy')return r<.40?1:r<.90?2:3;
if(m==='normal')return r<.55?2:3;
return r<.015?6:r<.515?4:5
}
function nd(d){return rnd(d===1?1:Math.pow(10,d-1),Math.pow(10,d)-1)}
function pickNum(){return nd(pickDigits())}
function pickPair(){let a=pickNum(),b=pickNum(),t=0;while(b===a&&t++<40)b=pickNum();if(b===a)b=a+1;return[a,b]}
function rN(){return rnd(cfg.range.min,cfg.range.max)}
/* Square, Cube, Percentage: the mode sets the level, the slider only limits it from inside */
const SQ_R={easy:[1,99],normal:[13,40],god:[31,99]};
const CU_R={easy:[1,9],normal:[6,15],god:[11,30]};
const PC_R={easy:[1,20,20],normal:[5,40,20],god:[10,99,40]};
/* the slider is active only when every selected segment is Square, Cube or Percentage */
function sliderOn(){return [...cfg.ops].every(o=>o==='sq'||o==='cu'||o==='pct')}
function mr(a,b){
if(!sliderOn())return rnd(a,b);
const lo=Math.max(a,cfg.range.min),hi=Math.min(b,cfg.range.max);
return lo<=hi?rnd(lo,hi):rnd(a,b)
}

function genQuestion(){
const ops=[...cfg.ops];
const op=ops[rnd(0,ops.length-1)];
if(op==='bank')return bankQuestion();
if(op==='rat')return ratioQuestion();
const t=T();
let text,ans;
if(op==='add'){const[a,b]=pickPair();text=a+' + '+b+' = ?';ans=a+b}
else if(op==='sub'){let[a,b]=pickPair();if(b>a)[a,b]=[b,a];text=a+' - '+b+' = ?';ans=a-b}
else if(op==='mul'){const[a,b]=pickPair();text=a+' x '+b+' = ?';ans=a*b}
else if(op==='div'){
let[b,q]=pickPair(),g=0;
while((b<2||q<2)&&g++<40)[b,q]=pickPair();
if(b<2)b=2;if(q<2)q=2;
text=(b*q)+' / '+b+' = ?';ans=q
}
else if(op==='sq'){const r=SQ_R[cfg.mode],a=mr(r[0],r[1]);text=a+t.sqT+' = ?';ans=a*a}
else if(op==='cu'){const r=CU_R[cfg.mode],a=mr(r[0],r[1]);text=a+t.cuT+' = ?';ans=a*a*a}
else{
const m=cfg.mode;
const all=m==='god'?[12.5,37.5,62.5,87.5,16,24,36,45,55,8,15,35,65]:m==='normal'?[10,20,25,50,75,5,40,60,12.5,15,30,35]:[10,20,25,50,75,5,40,60];
const pr=PC_R[m],base=mr(pr[0],pr[1])*pr[2];
const pcts=all.filter(x=>Number.isInteger(base*x));
const p=pcts[rnd(0,pcts.length-1)];
if(m!=='easy'&&rnd(0,5)===0)return fracQuestion(p);
text=p+'%'+t.pctOf+base+' = ?';ans=+(base*p/100).toFixed(2)
}
return buildOptions(text,ans)
}

function ratioQuestion(){
const d=pickDigits();
const g=Math.max(2,d<=1?rnd(2,4):nd(d-1));
let ra=rnd(1,9),rb=rnd(1,9),t=0;
while((ra===rb||gcd(ra,rb)!==1)&&t++<60){ra=rnd(1,9);rb=rnd(1,9)}
if(ra===rb||gcd(ra,rb)!==1){ra=2;rb=3}
const right=ra+':'+rb;
const text=(ra*g)+' : '+(rb*g);
const set=new Set([right]);
t=0;
while(set.size<4&&t++<60){
const x=Math.max(1,ra+rnd(-2,2)),y=Math.max(1,rb+rnd(-2,2));
if(x+':'+y!==right&&gcd(x,y)===1&&x!==y)set.add(x+':'+y)
}
let opts=shuffle([...set]).slice(0,4);
if(!opts.includes(right))opts[0]=right;
shuffle(opts);
let correct;
if(Math.random()<NONE_P){opts[opts.indexOf(right)]=(ra+3)+':'+(rb+2);correct=4}
else correct=opts.indexOf(right);
return{text,opts,correct,isRatio:true}
}

/* longer memory so questions do not repeat; 3+5 and 5+3 count as the same */
let _hist=[],_histGame=null;
function qKey(q){
const m=String(q.text).replace(/\s+/g,'').match(/^(\d+)([+x])(\d+)=\?$/);
if(m){const a=+m[1],b=+m[3];return a<b?a+m[2]+b:b+m[2]+a}
return String(q.text).replace(/\s+/g,'')
}
function makeQuestion(){
if(_histGame!==S){_hist=[];_histGame=S}
let q=genQuestion(),k=qKey(q),tries=0;
while(_hist.includes(k)&&tries++<150){q=genQuestion();k=qKey(q)}
if(_hist.includes(k)){_hist=_hist.slice(-3);tries=0;while(_hist.includes(k)&&tries++<60){q=genQuestion();k=qKey(q)}}
_hist.push(k);
if(_hist.length>60)_hist.shift();
return q
}

/* level label shows the digits of the biggest number in the question */
function digitsNow(){
const n=((S&&S.q&&S.q.text)||'1').match(/\d+/g)||['1'];
return Math.max.apply(null,n.map(x=>x.length))
}

/* range slider only matters for Square, Cube and Percentage */
function updateRangeLabels(){
$('range-min-value').textContent=cfg.range.min;
$('range-max-value').textContent=cfg.range.max;
$('range-example').textContent=LANG==='hi'
?'वर्ग, घन और प्रतिशत मोड के लेवल के अंदर '+cfg.range.min+' से '+cfg.range.max+' तक सीमित रहेंगे'
:'Square, Cube and Percentage stay within '+cfg.range.min+' to '+cfg.range.max+' and the mode level'
}
function syncRangeVisibility(){
const show=sliderOn();
$('h_range').classList.toggle('hidden',!show);
document.querySelector('.range-control').classList.toggle('hidden',!show);
$('h_range').textContent=LANG==='hi'?'वर्ग, घन और प्रतिशत की रेंज':'Range for Square, Cube & Percentage';
updateRangeLabels()
}
const _buildMenu=buildMenu;
buildMenu=function(){_buildMenu();syncRangeVisibility()};
$('ops').addEventListener('click',()=>setTimeout(syncRangeVisibility,0));

/* shrink long numbers so they fit on screen */
const _showQ=showQ;
showQ=function(){
_showQ();
const q=$('question'),L=q.textContent.length;
q.style.fontSize=L>=24?'26px':L>=19?'32px':L>=14?'40px':'';
document.querySelectorAll('.opt:not(.none)').forEach(b=>{
const n=b.textContent.length;
b.style.fontSize=n>=12?'20px':n>=10?'24px':n>=8?'30px':''
})
};
syncRangeVisibility();

/* Bank questions keep their own exam-style levels (Clerk, PO, Calculative) and ignore the slider.
   This restores them in case an older range block is still pasted inside index.html. */
function bankTerm(m){
if(m==='easy'){
const k=rnd(0,2);
if(k===0){const a=rnd(2,12),b=rnd(2,12);return{t:a+' × '+b,v:a*b}}
if(k===1){const d=rnd(2,12),q=rnd(2,20);return{t:(q*d)+' ÷ '+d,v:q}}
const n=rnd(3,60);return{t:String(n),v:n}
}
if(m==='normal'){
const k=rnd(0,4);
if(k===0){const n=rnd(5,25);return{t:'√'+(n*n),v:n}}
if(k===1){const p=[10,15,20,25,30,40,50,60,75][rnd(0,8)],b=rnd(4,40)*20;return{t:p+'% of '+b,v:b*p/100}}
if(k===2){const f=[[1,2],[1,3],[1,4],[3,4],[2,5],[3,5]][rnd(0,5)],b=rnd(2,30)*60;return{t:f[0]+'/'+f[1]+' of '+b,v:b*f[0]/f[1]}}
if(k===3){const a=rnd(3,20),b=rnd(2,12),c=rnd(2,9);return{t:'('+a+' + '+b+') × '+c,v:(a+b)*c}}
const d=rnd(4,16),q=rnd(5,30);return{t:(q*d)+' ÷ '+d,v:q}
}
const k=rnd(0,5);
if(k===0){const a=rnd(11,39),b=rnd(11,39);return{t:a+' × '+b,v:a*b}}
if(k===1){const n=rnd(12,40);return{t:n+'²',v:n*n}}
if(k===2){const n=rnd(4,12);return{t:n+'³',v:n*n*n}}
if(k===3){const n=rnd(15,45);return{t:'√'+(n*n),v:n}}
if(k===4){const d=rnd(12,30),q=rnd(20,90);return{t:(q*d)+' ÷ '+d,v:q}}
const a=rnd(10,200)*2;return{t:a+' × 0.5',v:a*0.5}
}
function bankMissing(m){
const k=rnd(0,2);
let text,ans;
if(k===0){
const a=rnd(3,25),x=rnd(4,60),b=rnd(5,80),plus=Math.random()<.5;
const c=plus?x*a+b:x*a-b;
text='? × '+a+(plus?' + ':' − ')+b+' = '+c;ans=x;
}
else if(k===1){
const a=rnd(3,15),q=rnd(4,40),b=rnd(5,60);
text='? ÷ '+a+' + '+b+' = '+(q+b);ans=q*a;
}
else{
const x=rnd(5,90),b=rnd(4,30)*100;
text='? % of '+b+' = '+(x*b/100);ans=x;
}
return Object.assign(buildOptions(text,ans),{bank:m||'normal'});
}

/* Lock guard: if the slider is not active, a range change is ignored everywhere */
const _syncRangeOrig=typeof syncRange==='function'?syncRange:null;
if(_syncRangeOrig){
syncRange=function(which){if(!sliderOn())return;_syncRangeOrig(which)}
}


/* ===== v1.4: bank layout, level labels, streak flame ===== */
/* remove the "N digit level" label from every mode; bank and ratio keep their own label */
function fitBankQuestion(){
const q=$('question');
if(!q||!$('qwrap').classList.contains('bank-mode'))return;
let size=28;
q.style.fontSize=size+'px';
while(q.scrollWidth>q.clientWidth&&size>12){
size-=1;
q.style.fontSize=size+'px';
}
}
const _showQ2=showQ;
showQ=function(){
_showQ2();
const q=$('question'),qw=$('qwrap'),lvl=$('lvl');
const isBank=!!S.q.bank;
qw.classList.toggle('bank-mode',isBank);
if(isBank){
q.textContent=S.q.text;
q.style.fontSize='28px';
lvl.classList.remove('hidden');
requestAnimationFrame(fitBankQuestion);
}
else if(S.q.isRatio){
lvl.classList.remove('hidden');
lvl.textContent=LANG==='hi'?'अनुपात ज्ञात करें':'Find the Ratio';
}
else{
lvl.textContent='';
lvl.classList.add('hidden');
}
};
window.addEventListener('resize',fitBankQuestion);

/* streak flame every 5 correct answers in a row, in every mode */
const _updHud2=updHud;
updHud=function(){
_updHud2();
if(!S||S.over)return;
if(S.streak>0&&S.streak%5===0&&S.lastFlame!==S.streak){
S.lastFlame=S.streak;
flameAt($('streak-badge'))
}
};
function flameAt(b){
b.classList.remove('flame');void b.offsetWidth;b.classList.add('flame');
setTimeout(()=>b.classList.remove('flame'),1600);
const r=b.getBoundingClientRect();
for(let i=0;i<6;i++){
const f=document.createElement('span');
f.className='flame-p';
f.textContent='🔥';
f.style.left=(r.left+r.width/2+(Math.random()*40-20))+'px';
f.style.top=(r.top)+'px';
f.style.setProperty('--dx',(Math.random()*60-30)+'px');
f.style.animationDelay=(i*0.07)+'s';
document.body.appendChild(f);
setTimeout(()=>f.remove(),1600)
}
}

(function(){
const st=document.createElement('style');
st.textContent=`
#qwrap.bank-mode #question{
width:calc(100% - 8px);max-width:100%;margin:4px;padding:10px 8px;
line-height:1.2;white-space:nowrap;overflow:hidden;overflow-wrap:normal;word-break:keep-all;
background:linear-gradient(#fffaf0,#eadcb4);border:1px solid #b8892b;border-radius:14px;
box-shadow:inset 0 1px 0 #fff,0 4px 12px rgba(90,60,20,.25)}
#qwrap.bank-mode #lvl{letter-spacing:.5px}
#streak-badge.flame{border-color:#e0622a;box-shadow:0 0 14px rgba(255,120,30,.9);animation:flameGlow .5s ease-in-out 3}
@keyframes flameGlow{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
.flame-p{position:fixed;z-index:70;pointer-events:none;font-size:22px;transform:translate(-50%,0);animation:flameUp 1.3s ease-out forwards}
@keyframes flameUp{0%{opacity:1;transform:translate(-50%,0) scale(.6)}100%{opacity:0;transform:translate(calc(-50% + var(--dx,0px)),-90px) scale(1.4)}}
@media (prefers-reduced-motion:reduce){.flame-p{display:none}#streak-badge.flame{animation:none}}
`;
document.head.appendChild(st)
})();

(function(){
const st=document.createElement('style');
st.textContent=`
#qwrap{min-height:0;overflow-y:auto}
#opts{flex:none;align-content:start}
.opt{height:min(90px,11vh)}
.opt.none{height:min(60px,8vh)}
#question{max-width:100%}
`;
document.head.appendChild(st)
})();


/* ===== v1.5: Banking simplification stays on ONE horizontal line ===== */
function fitBankQuestion(){
  const q=$('question'),wrap=$('qwrap');
  if(!q||!wrap||!wrap.classList.contains('bank-mode'))return;
  q.style.display='block';
  q.style.whiteSpace='nowrap';
  q.style.wordBreak='normal';
  q.style.overflow='hidden';
  q.style.width='100%';
  q.style.maxWidth='100%';
  q.style.flex='0 0 auto';
  let size=22;
  q.style.fontSize=size+'px';
  const available=Math.max(40,wrap.clientWidth-20);
  while(q.scrollWidth>available&&size>9){
    size-=1;
    q.style.fontSize=size+'px';
  }
}

/* Banking level uses larger values without changing how many terms/questions appear.
   Normal: mostly 2-3 digit values. Hard: mostly 3-4 digit values. */
function bankTerm(m){
  const normal=()=>rnd(100,999);
  const hard=()=>rnd(1000,9999);
  if(m==='easy'){
    const k=rnd(0,2);
    if(k===0){const a=rnd(2,12),b=rnd(2,12);return{t:a+' × '+b,v:a*b}}
    if(k===1){const d=rnd(2,12),q=rnd(2,20);return{t:(q*d)+' ÷ '+d,v:q}}
    const n=rnd(3,60);return{t:String(n),v:n}
  }
  if(m==='normal'){
    const k=rnd(0,4);
    if(k===0){const n=rnd(10,31);return{t:'√'+(n*n),v:n}}
    if(k===1){const p=[10,15,20,25,30,40,50,60,75][rnd(0,8)],b=normal();return{t:p+'% of '+b,v:b*p/100}}
    if(k===2){const f=[[1,2],[1,3],[1,4],[3,4],[2,5],[3,5]][rnd(0,5)],b=rnd(100,999)*f[1];return{t:f[0]+'/'+f[1]+' of '+b,v:b*f[0]/f[1]}}
    if(k===3){const a=rnd(10,99),b=rnd(10,99),c=rnd(2,12);return{t:'('+a+' + '+b+') × '+c,v:(a+b)*c}}
    const d=rnd(12,99),q=rnd(10,99);return{t:(q*d)+' ÷ '+d,v:q}
  }
  const k=rnd(0,5);
  if(k===0){const a=rnd(100,999),b=rnd(10,99);return{t:a+' × '+b,v:a*b}}
  if(k===1){const n=rnd(20,99);return{t:n+'²',v:n*n}}
  if(k===2){const n=rnd(10,30);return{t:n+'³',v:n*n*n}}
  if(k===3){const n=rnd(30,99);return{t:'√'+(n*n),v:n}}
  if(k===4){const d=rnd(20,99),q=rnd(100,999);return{t:(q*d)+' ÷ '+d,v:q}}
  const a=hard();return{t:a+' × 0.5',v:a*0.5}
}
function bankMissing(m){
  const k=rnd(0,2);
  let text,ans;
  if(k===0){
    const a=m==='normal'?rnd(10,99):rnd(100,999);
    const x=m==='normal'?rnd(10,99):rnd(100,999);
    const b=m==='normal'?rnd(100,999):rnd(1000,9999);
    const plus=Math.random()<.5||x*a-b<=0;
    const c=plus?x*a+b:x*a-b;
    text='? × '+a+(plus?' + ':' − ')+b+' = '+c;ans=x;
  }else if(k===1){
    const a=m==='normal'?rnd(10,99):rnd(100,999);
    const q=m==='normal'?rnd(10,99):rnd(100,999);
    const b=m==='normal'?rnd(100,999):rnd(1000,9999);
    text='? ÷ '+a+' + '+b+' = '+(q+b);ans=q*a;
  }else{
    const x=m==='normal'?rnd(10,99):rnd(100,999);
    const b=m==='normal'?rnd(100,999):rnd(1000,9999);
    text='? % of '+b+' = '+(+(x*b/100).toFixed(2));ans=x;
  }
  return Object.assign(buildOptions(text,ans),{bank:m||'normal'});
}
(function(){
  const st=document.createElement('style');
  st.textContent=`
    #qwrap.bank-mode{align-items:stretch;overflow:hidden}
    #qwrap.bank-mode #question{
      display:block!important;flex:0 0 auto!important;
      width:100%!important;max-width:100%!important;
      white-space:nowrap!important;word-break:normal!important;
      overflow:hidden!important;overflow-wrap:normal!important;
      text-align:center;line-height:1.15;
      padding:8px 4px;margin:0;
    }`;
  document.head.appendChild(st);
})();


/* ===== v1.9: fit Banking question to its actual on-screen container ===== */
function fitBankQuestion(){
  const q=$('question'),wrap=$('qwrap');
  if(!q||!wrap||!wrap.classList.contains('bank-mode'))return;

  const box=wrap.getBoundingClientRect();
  const css=getComputedStyle(wrap);
  const available=Math.max(40,box.width-
    (parseFloat(css.paddingLeft)||0)-
    (parseFloat(css.paddingRight)||0)-8);

  q.style.setProperty('display','block','important');
  q.style.setProperty('box-sizing','border-box','important');
  q.style.setProperty('width','100%','important');
  q.style.setProperty('max-width','100%','important');
  q.style.setProperty('min-width','0','important');
  q.style.setProperty('padding','0','important');
  q.style.setProperty('margin','0','important');
  q.style.setProperty('white-space','nowrap','important');
  q.style.setProperty('word-break','normal','important');
  q.style.setProperty('overflow-wrap','normal','important');
  q.style.setProperty('overflow','hidden','important');
  q.style.setProperty('background','transparent','important');
  q.style.setProperty('border','0','important');
  q.style.setProperty('border-radius','0','important');
  q.style.setProperty('box-shadow','none','important');
  q.style.setProperty('text-align','center','important');
  q.style.setProperty('line-height','1.15','important');

  const style=getComputedStyle(q);
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  ctx.font='100px '+style.fontFamily;
  const measured=Math.max(1,ctx.measureText(q.textContent||'').width);
  const target=available*0.94;
  const maxSize=Math.min(150,available*0.44);
  const size=Math.max(10,Math.min(maxSize,100*target/measured));
  q.style.setProperty('font-size',size.toFixed(2)+'px','important');
}
(function(){
  const st=document.createElement('style');
  st.textContent=`
    #qwrap.bank-mode{
      display:flex!important;flex-direction:column!important;
      align-items:stretch!important;justify-content:center!important;
      min-width:0!important;width:100%!important;max-width:100%!important;
      overflow:hidden!important;margin:6px 0!important;padding:0!important;
      border-left:0!important;border-right:0!important;
    }
    #qwrap.bank-mode #question{
      display:block!important;flex:0 1 auto!important;
      width:100%!important;max-width:100%!important;min-width:0!important;
      box-sizing:border-box!important;padding:0!important;margin:0!important;
      border:0!important;border-radius:0!important;
      background:transparent!important;box-shadow:none!important;
      white-space:nowrap!important;overflow:hidden!important;
    }`;
  document.head.appendChild(st);
  const previousShowQ=showQ;
  showQ=function(){
    previousShowQ();
    const wrap=$('qwrap'),q=$('question');
    const isBank=!!(S&&S.q&&S.q.bank);
    wrap.classList.toggle('bank-mode',isBank);
    if(isBank){
      q.textContent=S.q.text;
      requestAnimationFrame(()=>{fitBankQuestion();requestAnimationFrame(fitBankQuestion)});
    }
  };
  window.addEventListener('resize',()=>requestAnimationFrame(fitBankQuestion),{passive:true});
  if(window.ResizeObserver){
    const ro=new ResizeObserver(()=>requestAnimationFrame(fitBankQuestion));
    const wrap=$('qwrap');
    if(wrap)ro.observe(wrap);
  }
})();
