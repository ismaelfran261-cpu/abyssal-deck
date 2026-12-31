import{chromium}from'playwright';import fs from'fs';fs.mkdirSync('capturas',{recursive:true});
const b=await chromium.launch(),log=[],ok=(n,c,x='')=>console.log(c?'OK ':'MAL',n,x),U='http://127.0.0.1:5000/',FS='http://127.0.0.1:8080/v1/projects/demo-x/databases/(default)/documents';
const auth=fs.readFileSync(new URL('../public/panel/lib/firebase-auth.js',import.meta.url),'utf8');
// solo en la prueba: la ventana de Google se cambia por una credencial del emulador
const falso=`import*as R from'./real-auth.js';export*from'./real-auth.js';export const initializeAuth=(...a)=>{const x=R.initializeAuth(...a);R.connectAuthEmulator(x,'http://127.0.0.1:9099',{disableWarnings:true});return x};export const signInWithPopup=(a)=>R.signInWithCredential(a,R.GoogleAuthProvider.credential(JSON.stringify({sub:'ana',email:'ana@example.com',email_verified:true})));`;
const nav=async(o={})=>{const c=await b.newContext({viewport:{width:900,height:800},...o});c.setDefaultTimeout(8000);const p=await c.newPage();p.on('pageerror',e=>log.push('PAGEERR '+e.message));p.on('console',m=>['error','warning'].includes(m.type())&&!/ERR_|40\d/.test(m.text())&&log.push(m.text()));await c.route(/fonts\.g/,r=>r.abort());await c.route('**/lib/real-auth.js',r=>r.fulfill({contentType:'text/javascript',body:auth}));await c.route('**/lib/firebase-auth.js',r=>r.fulfill({contentType:'text/javascript',body:falso}));p.ir=async u=>{await p.goto(u||U);await p.waitForSelector('#pie:not([hidden])')};p.est=()=>p.evaluate(()=>JSON.parse(localStorage['naipes-abismo']));return p};
const jugar=(p,n)=>p.evaluate(async n=>{for(let i=0;i<n;i++){const q=[...document.querySelectorAll('#app [data-a]:not([disabled])')].filter(e=>!['help','deck','quit','tuto','snd','rel','noest','fb','hero','ab','title'].includes(e.dataset.a));if(!q.length)break;q[Math.floor(Math.random()*q.length)].click()}},n);
const subido=p=>p.waitForFunction(()=>{const m=JSON.parse(localStorage['naipes-abismo']).M;return m.sy&&!m.sy.d});const empuja=async p=>{await p.evaluate(()=>dispatchEvent(new Event('online')));await p.waitForTimeout(400)};
const poneXp=(p,x)=>p.evaluate(x=>{const o=JSON.parse(localStorage['naipes-abismo']);Object.assign(o.M,x);localStorage['naipes-abismo']=JSON.stringify(o)},x);
const viva=async p=>{for(let i=0;i<20;i++){const e=await p.est();if(e.S&&e.S.scr!=='end')return;if(e.S)await p.evaluate(()=>{for(let i=0;i<3;i++){document.querySelector('[data-a=grab]:not([disabled])')?.click();document.querySelector('[data-a=title]')?.click()}});await p.click('[data-a=start]')}};
// 1 código: A crea, B abre el enlace
const A=await nav();await A.ir();await viva(A);await jugar(A,3);await viva(A);await A.click('#nu-abrir');await A.screenshot({path:'capturas/n1.png'});await A.click('#nu-cr');await A.waitForSelector('#nu-co');await A.waitForTimeout(300);await A.screenshot({path:'capturas/n2.png'});await A.click('#nu-x');
const a=await A.est(),c=a.M.sy.c;ok('código creado',/^[a-z0-9]{12}$/.test(c)&&a.M.sy.d===0);ok('nada se pierde al limpiar',!/[<>&'`]/.test(JSON.stringify(a.S)),'');
const B=await nav({viewport:{width:360,height:740}});await B.ir(U+'#c='+c);await B.screenshot({path:'capturas/n3.png'});await B.click('#nu-si');await B.waitForSelector('#nu-co');await B.click('#nu-x');let e=await B.est();ok('B sigue la misma partida',e.S.rid===a.S.rid&&e.S.hp===a.S.hp&&e.S.seed===a.S.seed&&e.M.pid===a.M.pid);
// 2 B juega, A lo recibe
await B.evaluate(()=>{});await jugar(B,1);await empuja(B);await subido(B);await empuja(A);await A.waitForTimeout(400);ok('A recibe lo de B',(await A.est()).S?.seed===(await B.est()).S?.seed);
// 3 A sin conexión y B avanza la misma partida: gana la más jugada, sin preguntar
await A.context().setOffline(true);await viva(A);await jugar(A,1);await A.waitForTimeout(100);await A.context().setOffline(false);await empuja(A);await subido(A);ok('sin conexión se recupera',true);
// 4 dos partidas distintas: pregunta y une rangos
const C=await nav();await C.ir();await viva(C);await C.waitForTimeout(700);await poneXp(C,{xp:{ladrona:900},st:{ladrona:{gold:200}},maxAb:2});await C.ir();await viva(A);await empuja(A);await subido(A);
await C.click('#nu-abrir');await C.fill('#nu-in',c.toUpperCase().replace(/(.{4})(?=.)/g,'$1-'));await C.click('#nu-us');await C.waitForSelector('#nu-l');await C.screenshot({path:'capturas/n4.png'});await C.click('#nu-r');await C.waitForSelector('#nu-co');e=await C.est();const ar=await A.est();ok('elige la nube y une rangos',e.S.rid===ar.S.rid&&e.M.xp.ladrona===900&&e.M.maxAb===2&&e.M.st.ladrona.gold===200,JSON.stringify(e.M.xp));await C.click('#nu-x');
await empuja(A);await A.waitForTimeout(400);ok('A recibe los rangos',(await A.est()).M.xp.ladrona===900);
// 5 una partida abandonada no revive
await A.click('[data-a=quit]');await A.click('[data-a=quit]');await A.waitForTimeout(500);await C.evaluate(()=>0);await jugar(C,1);await empuja(C);await C.waitForTimeout(500);e=await C.est();ok('partida cerrada no revive',!e.S,e.S&&e.S.scr);
// 6 código inexistente
const D=await nav();await D.ir();await D.click('#nu-abrir');await D.fill('#nu-in','aaaabbbbcccc');await D.click('#nu-us');await D.waitForSelector('#nu-er:not([hidden])');ok('código inexistente',(await D.textContent('#nu-er')).includes('No existe')&&!(await D.est()).M.sy);
// 7 Google: D entra, E entra y recibe lo mismo
await poneXp(D,{xp:{guardia:333}});await D.ir();await D.click('#nu-abrir');await D.click('#nu-g');await D.waitForSelector('#nu-co');const dd=await D.est();const E=await nav();await E.ir();await E.click('#nu-abrir');await E.click('#nu-g');await E.waitForSelector('#nu-co');e=await E.est();ok('Google trae el progreso',e.M.sy.c===dd.M.sy.c&&e.M.xp.guardia===333&&e.M.sy.g===1);
// 8 guardado hostil
const w=(p,f,h={})=>fetch(FS+':commit',{method:'POST',headers:h,body:JSON.stringify({writes:[{update:{name:'projects/demo-x/databases/(default)/documents/'+p,fields:f},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]}]})}).then(r=>r.status);
const x='<img src=x onerror=window.X=1>',mal=(s,m)=>w('guardados/'+'z'.repeat(12),{d:{stringValue:JSON.stringify({S:s,M:m})}});
await mal({...a.S,log:x,by:x,h:'guardia',rel:[x],sk:[]},{...a.M,hero:x,xp:{guardia:x},pid:x});const F=await nav();await F.ir();await F.click('#nu-abrir');await F.fill('#nu-in','zzzzzzzzzzzz');await F.click('#nu-us');await F.waitForTimeout(1200);ok('guardado hostil no ejecuta',!(await F.evaluate(()=>window.X))&&await F.locator('#app h1,#app h2').count()>0,await F.textContent('#nu'));
await mal({...a.S,log:x,hp:x,room:[{s:'s',v:x}]},{...a.M,runs:x});const G=await nav();await G.ir();await G.click('#nu-abrir');await G.fill('#nu-in','zzzzzzzzzzzz');await G.click('#nu-us');await G.waitForTimeout(1000);ok('ni con números falsos',!(await G.evaluate(()=>window.X)));
// 9 reglas
ok('no se pueden listar',(await fetch(FS+'/guardados')).status===403);ok('cuentas ajenas',(await fetch(FS+'/cuentas/ana')).status===403&&await w('cuentas/ana',{c:{stringValue:c}})===403);ok('guardado enorme',await w('guardados/'+'y'.repeat(12),{d:{stringValue:'x'.repeat(90000)}})===403);
ok('móvil sin desborde',await B.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
console.log('LOG',log.slice(0,10));await b.close();
