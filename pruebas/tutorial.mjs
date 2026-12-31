import{chromium}from'playwright';import fs from'fs';fs.mkdirSync('capturas',{recursive:true});
/* juega el tutorial con clics de verdad. Solo necesita el servidor: usa la dirección sin base de datos */
const b=await chromium.launch(),ok=(n,c,x='')=>{console.log(c?'OK ':'MAL',n,x);if(!c)process.exitCode=1};
const est=p=>p.evaluate(()=>JSON.parse(localStorage['naipes-abismo']));
await Promise.all([['movil',{viewport:{width:360,height:740},hasTouch:true,isMobile:true}],['compu',{viewport:{width:1200,height:800}}]].map(async([nom,vp])=>{
const err=[],p=await(await b.newContext(vp)).newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='warning'&&err.push(m.text()));await p.route(/fonts\.g/,r=>r.abort());
await p.goto('http://127.0.0.1:5001/');await p.screenshot({path:`capturas/t-${nom}-inicio.png`,fullPage:true});ok(nom+': arranca solo',await p.isVisible('.guia'));
let muere=nom==='compu',ultimo=-1,tapado=[],fuera=[];
for(let n=0;n<60;n++){const{S}=await est(p);if(S.scr==='tutfin')break;
if(S.tut!==ultimo){ultimo=S.tut;await p.waitForTimeout(450);await p.screenshot({path:`capturas/t-${nom}-${String(S.tut+1).padStart(2,'0')}.png`});
const v=await p.evaluate(()=>{const e=document.querySelector('.aqui');if(!e)return'';const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return!t||!e.contains(t)?'tapado':''});if(v)tapado.push(S.tut+1);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))fuera.push(S.tut+1);
if(S.tut===1){await p.keyboard.press('2');ok(nom+': no deja saltarse el paso',(await est(p)).S.tut===1&&!(await est(p)).S.wp);await p.reload();ok(nom+': sigue al recargar',await p.isVisible('.guia'))}}
if(S.tut===20&&muere){muere=false;await p.evaluate(()=>{const g=JSON.parse(localStorage['naipes-abismo']);g.S.hp=1;localStorage['naipes-abismo']=JSON.stringify(g)});await p.reload();const i=S.room.findIndex(c=>c&&c.s==='b');await p.click(`[data-a=play][data-i="${i}"][data-w="0"]`);const r=(await est(p)).S;ok('caer repite la sala con toda la vida',r.scr==='room'&&r.hp===r.max&&r.tut===20);continue}
const q=p.locator('.aqui, .guia [data-a=tuto-ok]').first();if(await q.count())await q.click();else{const s=S.room,w=s.findIndex(c=>c&&c.s==='d'),i=w>=0?w:s.findIndex(c=>c&&c.s==='b');await p.click(i>=0?`[data-a=play][data-i="${i}"]:not([disabled])`:'[data-a=play]:not([disabled])')}}
const{S,M}=await est(p);await p.screenshot({path:`capturas/t-${nom}-fin.png`,fullPage:true});
ok(nom+': llega al final',S.scr==='tutfin',S.scr+' '+S.tut);ok(nom+': no cuenta como partida',!M.runs&&!M.best&&!Object.keys(M.xp).length&&!Object.keys(M.st).length&&!M.sn);ok(nom+': nada tapado',!tapado.length,tapado);ok(nom+': sin desborde',!fuera.length,fuera);
await p.click('[data-a=start]');const f=await est(p);ok(nom+': empieza una partida normal',f.M.runs===1&&f.S.tut==null&&!await p.$('.guia'));
await p.click('[data-a=quit]');await p.click('[data-a=quit]');await p.click('[data-a=tuto]');await p.click('[data-a=quit]');await p.click('[data-a=quit]');ok(nom+': se puede repetir y saltar',!(await est(p)).S);await p.reload();ok(nom+': no vuelve a salir solo',!await p.isVisible('.guia'));ok(nom+': sin errores',!err.length,err.slice(0,3))}));
await b.close();
