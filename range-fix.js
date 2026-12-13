/* MATHVERSE strict range fix: every question number stays inside the chosen range */
function rN(){return rnd(cfg.range.min,cfg.range.max)}

function genQuestion(){
const ops=[...cfg.ops];
const op=ops[rnd(0,ops.length-1)];
if(op==='bank')return bankQuestion();
const t=T();
let text,ans;
if(op==='add'){
const a=rN(),b=rN();
text=a+' + '+b+' = ?';ans=a+b
}
else if(op==='sub'){
let a=rN(),b=rN();
if(b>a)[a,b]=[b,a];
text=a+' - '+b+' = ?';ans=a-b
}
else if(op==='mul'){
const a=rN(),b=rN();
text=a+' x '+b+' = ?';ans=a*b
}
else if(op==='div'){
const b=rN(),q=rN();
text=(b*q)+' / '+b+' = ?';ans=q
}
else if(op==='sq'){
const a=rN();
text=a+t.sqT+' = ?';ans=a*a
}
else if(op==='cu'){
const a=rN();
text=a+t.cuT+' = ?';ans=a*a*a
}
else if(op==='rat'){
return ratioQuestion()
}
else{
const m=cfg.mode;
const pcts=m==='god'?[12.5,37.5,62.5,87.5,16,24,36,45,55,8,15,35,65]:m==='normal'?[10,20,25,50,75,5,40,60,12.5,15,30,35]:[10,20,25,50,75,5,40,60];
const p=pcts[rnd(0,pcts.length-1)];
const base=rN();
if(rnd(0,2)===0&&m!=='easy')return fracQuestion(p);
text=p+'%'+t.pctOf+base+' = ?';
ans=+(base*p/100).toFixed(2)
}
return buildOptions(text,ans);
}

function ratioQuestion(){
let a=rN(),b=rN();
if(a===b){if(b<cfg.range.max)b++;else b--}
const g=gcd(a,b);
const ra=a/g,rb=b/g;
const right=ra+':'+rb;
const text=a+' : '+b;
const set=new Set([right]);
let tries=0;
while(set.size<4&&tries++<60){
const x=Math.max(1,ra+rnd(-2,2));
const y=Math.max(1,rb+rnd(-2,2));
const s=x+':'+y;
if(s!==right&&gcd(x,y)===1&&x!==y)set.add(s)
}
let opts=shuffle([...set]).slice(0,4);
if(!opts.includes(right))opts[0]=right;
shuffle(opts);
let correct;
if(Math.random()<.2){
opts[opts.indexOf(right)]=(ra+3)+':'+(rb+2);
correct=4
}else correct=opts.indexOf(right);
return{text,opts,correct,isRatio:true}
}

function bankTerm(m){
if(m==='easy'){
const k=rnd(0,2);
if(k===0){const a=rN(),b=rN();return{t:a+' × '+b,v:a*b}}
if(k===1){const d=rN(),q=rN();return{t:(q*d)+' ÷ '+d,v:q}}
const n=rN();return{t:String(n),v:n}
}
if(m==='normal'){
const k=rnd(0,4);
if(k===0){const n=rN();return{t:'√'+(n*n),v:n}}
if(k===1){const p=[10,15,20,25,30,40,50,60,75][rnd(0,8)],b=rN();return{t:p+'% of '+b,v:b*p/100}}
if(k===2){
const b=rN();
const fs=[[1,2],[1,3],[1,4],[3,4],[2,5],[3,5]].filter(f=>b%f[1]===0);
if(fs.length){const f=fs[rnd(0,fs.length-1)];return{t:f[0]+'/'+f[1]+' of '+b,v:b*f[0]/f[1]}}
return{t:String(b),v:b}
}
if(k===3){const a=rN(),b=rN(),c=rN();return{t:'('+a+' + '+b+') × '+c,v:(a+b)*c}}
const d=rN(),q=rN();return{t:(q*d)+' ÷ '+d,v:q}
}
const k=rnd(0,5);
if(k===0){const a=rN(),b=rN();return{t:a+' × '+b,v:a*b}}
if(k===1){const n=rN();return{t:n+'²',v:n*n}}
if(k===2){const n=rN();return{t:n+'³',v:n*n*n}}
if(k===3){const n=rN();return{t:'√'+(n*n),v:n}}
if(k===4){const d=rN(),q=rN();return{t:(q*d)+' ÷ '+d,v:q}}
const a=rN();return{t:a+' × 0.5',v:a*0.5}
}

function bankMissing(m){
const k=rnd(0,2);
let text,ans;
if(k===0){
const a=rN(),x=rN(),b=rN();
const plus=Math.random()<.5||x*a-b<=0;
const c=plus?x*a+b:x*a-b;
text='? × '+a+(plus?' + ':' − ')+b+' = '+c;ans=x;
}
else if(k===1){
const a=rN(),q=rN(),b=rN();
text='? ÷ '+a+' + '+b+' = '+(q+b);ans=q*a;
}
else{
const x=rN(),b=rN();
text='? % of '+b+' = '+(+(x*b/100).toFixed(2));ans=x;
}
return Object.assign(buildOptions(text,ans),{bank:m||'normal'});
}

/* ===== NO-REPEAT FIX: keeps a longer memory and treats 3+5 and 5+3 as the same question ===== */
let _hist=[],_histGame=null;
function qKey(q){
const m=String(q.text).replace(/\s+/g,'').match(/^(\d+)([+x])(\d+)=\?$/);
if(m){const a=+m[1],b=+m[3];return (a<b?a+m[2]+b:b+m[2]+a)}
return String(q.text).replace(/\s+/g,'')
}
function makeQuestion(){
if(_histGame!==S){_hist=[];_histGame=S}
let q=genQuestion(),k=qKey(q),tries=0;
while(_hist.includes(k)&&tries++<150){q=genQuestion();k=qKey(q)}
if(_hist.includes(k)){
/* every possible question was used: start a new round, but never repeat the last 3 straight away */
_hist=_hist.slice(-3);tries=0;
while(_hist.includes(k)&&tries++<60){q=genQuestion();k=qKey(q)}
}
_hist.push(k);
if(_hist.length>60)_hist.shift();
return q
}
