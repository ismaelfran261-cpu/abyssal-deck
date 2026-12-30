const fs=require('fs');const [,,file,N='40',SA='60',cfg='']=process.argv;
let src=fs.readFileSync(file,'utf8').split('/*ENGINE*/')[1].split('/*END*/')[0];
if(cfg)for(const p of cfg.split('@@')){const[a,b]=p.split('=>>');if(!src.includes(a))throw a;src=src.replace(a,b)}
const E=new Function(src+';return{newRun,play,flee,canFlee,useItem,learn,take,buy,shop,startFloor,sell,isM,canW,mval,wval,loss,SK,HE,HC,fee,boss,SZ,grab,spoil3,power,EL,IT,TG,pickC,buyC,price,enter,EF,EV,PK,choose,choosePk,leaveEv,leaveShop,pickS1,apply,fits,costS}')();
const cl=o=>structuredClone(o);
let R=Math.random;
function val(S){if(S.scr==='end')return S.win?1e4:-1e4;let v=Math.min(S.hp,S.max)*2+S.sh+S.gold*.25+S.inv.length*3+S.sk.length*3+S.xpT*.05;
 if(S.scr==='camp')v+=60;const mons=[...S.room.filter(Boolean),...S.deck].filter(E.isM);v-=mons.reduce((a,c)=>a+c.v,0)*.35;
 v-=0;if(S.wp){const l=S.wp.last??99;v+=E.wval(S)*Math.min(1.4,.3+l/14)}
 return v}
function opts(S){const o=[];S.room.forEach((c,i)=>{if(!c)return;if(c.s==='k'){if(S.gold>=E.fee(S,c))o.push([i,1]);o.push([i,0])}else if(E.isM(c)){if(E.canW(S,c))o.push([i,1]);o.push([i,0])}else o.push([i,0])});return o}
function plan(S,n){const f0=S.fl,r0=S.rooms;let best=null,bv=-1e9;
 for(let t=0;t<n;t++){const s=cl(S);let first=null;
  while(s.scr==='room'&&s.fl===f0&&s.rooms===r0){const o=opts(s);if(!o.length)break;let m;
   if(R()<.45)m=o[Math.floor(R()*o.length)];else{ // greedy: monstruos fuertes con arma primero, menor pérdida
    let b=-1e9;for(const x of o){const c=s.room[x[0]];let q=R()*4;if(E.isM(c)){const l=E.loss(s,c,x[1]);q+=-l*1.5+(x[1]?E.mval(s,c)*.5:0);if(l>=s.hp)q-=100}else if(c.s==='h')q+=Math.min(c.v,s.max-s.hp)-(s.drunk?8:0);else if(c.s==='d')q+=c.v-(s.wp?s.wp.v*.8*(s.wp.last==null?1:s.wp.last/14):0);else q+=3;if(q>b){b=q;m=x}}}
   first=first||m;s.seed=(R()*2**31)|0;E.play(s,...m);if(s.scr==='lvl')break}
  const v=val(s);if(v>bv){bv=v;best=first}}
 return[best,bv]}
const evn={};let nsh=0,nst=0;const pk=[0,0],tot={d:0,l:0};
function score(S,c,P){const n=S.dk.length,w=S.dk.filter(x=>x.s==='d').length,p=S.dk.filter(x=>x.s==='h').length;
 if(E.isM(c)){if(P==='help')return -1;const g={tesoro:4,vital:6,guarda:4,filoso:5,sabio:5,botin:7,coloso:7,forja:6}[c.g]-(c.v>9?2:0)-({corrosivo:2,furioso:2,maldito:1.5,venenoso:1.5}[c.t]||0);return P==='enemy'?g+10:g}
 if(P==='enemy')return -1;
 if(c.s==='d')return c.v-1-(w/n>.27?5:0);if(c.s==='h')return c.v-1-(p/n>.27?6:0);return 3.5}
function run(h,n){const S=E.newRun(h,+(process.env.AB||0),(R()*2**31)|0,+(process.env.RK||1));let g=0;const sz={};
 while(S.scr!=='end'&&g++<3000){
  if(S.scr==='lvl'){S.pick.sort((a,b)=>E.SK[b][2]-E.SK[a][2]);E.learn(S,S.pick[0]);continue}
  if(S.scr==='event'){const e=S.ev;evn[e.k]=(evn[e.k]||0)+1;if(e.done)E.leaveEv(S);else if(e.pick){const o=S.dk.map((c,i)=>i).filter(i=>E.PK[e.pick][1](S.dk[i]));o.sort((a,b)=>{const f=i=>{const c=S.dk[i];return E.isM(c)?-c.v:c.v};return f(b)-f(a)});E.choosePk(S,e.pick==='rm'?o[o.length-1]:o[0])}else{const o=[0,1,2].filter(i=>E.EV[e.k][2][i][2](S));E.choose(S,o[Math.floor(R()*o.length)])}continue}
  if(S.scr==='hall'){const D=process.env.DOOR||'rand',n=S.doors.length;let i=Math.floor(R()*n);if(D==='good'&&n>1)i=S.doors.findIndex(d=>E.EF[d.e][3]==='b'),i=i<0?0:i;if(D==='bad'&&n>1)i=S.doors.findIndex(d=>E.EF[d.e][3]!=='b');E.enter(S,i);continue}
  if(S.scr==='card'){const P=process.env.POL||'mix';let b=-1,bv=P==='none'?1e9:P==='rand'?-1:.5;S.oc.forEach((c,i)=>{const v=P==='rand'?R():score(S,c,P);if(v>bv){bv=v;b=i}});E.pickC(S,b);if(b>=0)pk[E.isM(S.dk[S.dk.length-1])?0:1]++;continue}
  if(S.scr==='camp'||S.scr==='shop'){const sh=S.scr==='shop';if(sh)nsh++;if(process.env.STK!=='0')for(const i of[2,0,1]){E.pickS1(S,i);if(S.ap==null)continue;const k=S.stks[i].k,o=S.dk.map((c,i)=>i).filter(i=>E.fits(S.dk[i],k)).sort((a,b)=>E.isM(S.dk[a])?S.dk[a].v-S.dk[b].v:S.dk[b].v-S.dk[a].v);E.apply(S,o[0]);nst++}
  if(sh){if((process.env.POL||'mix')!=='none')S.cds.forEach((c,i)=>{if(score(S,c,process.env.POL||'mix')>2)E.buyC(S,i)});if(S.max-S.hp>5)E.buy(S,'cura');E.buy(S,'rel');E.leaveShop(S);continue}
  if((process.env.POL||'mix')!=='none')S.cds.forEach((c,i)=>{if(score(S,c,process.env.POL||'mix')>2)E.buyC(S,i)});E.take(S,S.offer[0]);if(E.grab){E.grab(S,[...S.loot].sort((a,b)=>E.IT[b][2]-E.IT[a][2])[0]);if(S.hold)E.sell(S,-1)}for(const id of['cura','rel','arma','poc','caza','stk']){if(id==='cura'&&S.max-S.hp<6)continue;E.buy(S,id)}E.startFloor(S);continue}
  sz[S.fl]=Math.max(sz[S.fl]||0,S.room.length);
  let[m,v]=plan(S,n);const danger=v<val(S)-14;
  if(S.inv.length&&(danger||E.boss(S))){let b=v,bi=-1;S.inv.forEach((k,i)=>{const s=cl(S);if(!E.useItem(s,i))return;const q=plan(s,n)[1];if(q>b+3){b=q;bi=i}});if(bi>=0){E.useItem(S,bi);continue}}
  if(S.hold)E.sell(S,-1);
  if(danger&&E.canFlee(S)&&v<val(S)-20){E.flee(S);continue}
  E.play(S,...m)}
 tot.d+=S.dk.length;tot.l+=S.lv;return{win:S.win?1:0,fl:S.fl,rooms:S.rooms,sz}}
for(const h of Object.keys(E.HE)){let w=0,d=[0,0,0,0,0],rm=0,mx=[0,0,0,0,0];for(let i=0;i<+N;i++){const r=run(h,+SA);w+=r.win;if(!r.win)d[r.fl]++;rm+=r.rooms;for(const k in r.sz)mx[k]=Math.max(mx[k],r.sz[k])}
 console.log(h.padEnd(11),(100*w/N).toFixed(0)+'%','muertes/piso',d.join(' '),'salas',(rm/N).toFixed(0),'max cartas',mx.join(' '))}

console.log('elegidas enemigo/ayuda',pk.join('/'),'mazo final',(tot.d/N/3).toFixed(0),'nivel',(tot.l/N/3).toFixed(1));
console.log('eventos vistos',Object.keys(evn).length,'por partida',(Object.values(evn).reduce((a,b)=>a+b,0)/2/N/3).toFixed(1));
console.log('tiendas del camino por partida',(nsh/N/3).toFixed(1),'calcomanías compradas',(nst/N/3).toFixed(1));