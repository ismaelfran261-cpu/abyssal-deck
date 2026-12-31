import{chromium}from'playwright';import fs from'fs';fs.mkdirSync('capturas',{recursive:true});
const b=await chromium.launch();const log=[];const ok=(n,c,x='')=>console.log(c?'OK ':'MAL',n,x);
const FS='http://127.0.0.1:8080/v1/projects/demo-x/databases/(default)/documents';
const todo=async c=>((await(await fetch(`${FS}/${c}?pageSize=300`,{headers:{Authorization:'Bearer owner'}})).json()).documents||[]);
await fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-x/databases/(default)/documents',{method:'DELETE'});
const nueva=async(o={})=>{const c=await b.newContext({viewport:{width:1200,height:900},...o});/* con el tutorial ya visto */await c.addInitScript(()=>{localStorage['naipes-abismo']??='{"M":{"tu":1}}'});const p=await c.newPage();p.on('pageerror',e=>log.push('PAGEERR '+e.message));p.on('console',m=>['error','warning'].includes(m.type())&&!/fonts|ERR_/.test(m.text())&&log.push(m.text()));await p.route(/fonts\.g/,r=>r.abort());return p};
const p=await nueva();await p.goto('http://127.0.0.1:5000/');await p.waitForSelector('#pie:not([hidden])');
await p.screenshot({path:'capturas/s-inicio.png',fullPage:true});
// juega al azar hasta morir varias veces, mismo click que un jugador
const jugar=async(pg,n)=>pg.evaluate(async n=>{for(let i=0,f=0;i<4000&&f<n;i++){const q=[...document.querySelectorAll('#app [data-a]:not([disabled])')].filter(e=>!['help','deck','quit','tuto','snd','rel','noest','fb','hero','ab'].includes(e.dataset.a));if(!q.length)break;const e=q[Math.floor(Math.random()*q.length)];if(e.dataset.a==='title')f++;e.click();if(i%20===0)await new Promise(r=>setTimeout(r,20))}},n);
await jugar(p,6);await p.waitForTimeout(2500);
let d=await todo('partidas');ok('partidas guardadas',d.length>=6,d.length+' '+d.map(x=>x.fields.r.stringValue));ok('sin cola',await p.evaluate(()=>Object.keys(JSON.parse(localStorage['naipes-abismo']).M.q||{}).length)===0);
console.log(JSON.stringify(d[0].fields).slice(0,700));
// salir a medias
if(await p.$('[data-a=title]'))await p.click('[data-a=title]');if(await p.$('[data-a=start]'))await p.click('[data-a=start]');await p.click('[data-a=quit]');await p.click('[data-a=quit]');await p.waitForTimeout(800);d=await todo('partidas');ok('salir se registra',d.some(x=>x.fields.r.stringValue==='sale'));
// comentario y error con texto hostil
await p.click('[data-a=start]');await p.click('#fb-abrir');await p.screenshot({path:'capturas/s-fb.png'});await p.click('#fb-ok');ok('vacío avisa',await p.isVisible('#fb-er'));
await p.click('[data-t=error]');await p.fill('#fb-tx','El cofre <img src=x onerror="window.X=1"> no abre\ny "se" traba');await p.fill('#fb-ap','Ana <b>');await p.click('#fb-ok');await p.waitForSelector('text=¡Gracias!');await p.click('#fb-x');
let c=await todo('comentarios');ok('error llegó',c.length===1&&c[0].fields.ctx.stringValue.includes('partida'),c[0]?.fields.ctx.stringValue.length);
// sin red
await p.context().setOffline(true);await p.click('#fb-abrir');await p.fill('#fb-tx','Sin red');await p.click('#fb-ok');await p.waitForSelector('text=Mensaje guardado');await p.click('#fb-x');await p.context().setOffline(false);await p.waitForTimeout(1500);ok('reintento',(await todo('comentarios')).length===2);
// teclas en el cuadro no juegan
const m=await nueva({viewport:{width:360,height:740},hasTouch:true,isMobile:true});await m.goto('http://127.0.0.1:5000/');await m.waitForSelector('#pie:not([hidden])');await m.screenshot({path:'capturas/s-movil.png',fullPage:true});await m.click('[data-a=noest]');await m.waitForTimeout(200);const n0=(await todo('partidas')).length;await jugar(m,1);await m.waitForTimeout(700);ok('no enviar respeta',(await todo('partidas')).length===n0);await m.click('#fb-abrir');await m.screenshot({path:'capturas/s-movil-fb.png'});ok('sin desborde móvil',await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
// reglas
const w=async(path,f,extra={})=>(await fetch(`${FS}:commit`,{method:'POST',headers:extra,body:JSON.stringify({writes:[{update:{name:'projects/demo-x/databases/(default)/documents/'+path,fields:f},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]}]})})).status;
ok('lectura ajena negada',(await fetch(FS+'/partidas')).status===403&&(await fetch(FS+'/comentarios')).status===403);
const g=d.find(x=>x.fields.r.stringValue!=='sigue'),{t,...gf}=g.fields;ok('partida terminada no cambia',await w('partidas/'+g.name.split('/').pop(),gf)===403);
ok('basura negada',await w('partidas/hola',gf)===403&&await w('otra/x',{a:{stringValue:'x'}})===403);
ok('texto enorme negado',await w('comentarios/abcdefghijkmnpqrstuv',{...Object.fromEntries(Object.entries(c[0].fields).filter(([k])=>k!=='t')),tx:{stringValue:'x'.repeat(2000)}})===403);
// panel: otra cuenta y dueño
const A='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=fake';
const entrar=async(pg,mail)=>pg.evaluate(async mail=>{const{GoogleAuthProvider,signInWithCredential}=await import('/panel/lib/firebase-auth.js');await signInWithCredential(window.__auth,GoogleAuthProvider.credential(JSON.stringify({sub:mail,email:mail,email_verified:true})))},mail);
const x=await p.context().newPage();x.on('pageerror',e=>log.push('PANEL '+e.message));await x.route(/fonts\.g/,r=>r.abort());await x.goto('http://127.0.0.1:5000/panel/');await x.waitForSelector('#login:not([disabled])');await entrar(x,'otro@example.com');await x.waitForFunction(()=>document.getElementById('aviso').textContent);ok('otra cuenta fuera',!(await x.isVisible('#panel')),await x.textContent('#aviso'));
await entrar(x,'dueno@example.com');await x.waitForSelector('#panel:not([hidden])');ok('sin mis partidas',(await x.textContent('#cifras')).startsWith('0'));await x.uncheck('#f-y');ok('html inerte',!(await x.evaluate(()=>window.X)));await x.screenshot({path:'capturas/s-panel.png',fullPage:true});
await x.click('[data-ok]');await x.waitForTimeout(500);ok('atendido',(await todo('comentarios')).some(q=>q.fields.ok?.booleanValue));await x.setViewportSize({width:360,height:740});ok('panel móvil sin desborde',await x.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
const y=await p.context().newPage();await y.route(/fonts\.g/,r=>r.abort());await y.goto('http://127.0.0.1:5000/panel/');await y.waitForSelector('#login:not([disabled])');await entrar(y,'colaborador@example.com');await y.waitForSelector('#panel:not([hidden])');await y.waitForSelector('[data-ok]');const antes=(await todo('comentarios')).filter(q=>q.fields.ok?.booleanValue).length;await y.click('[data-ok]');await y.waitForTimeout(500);ok('colaborador ve y marca',(await todo('comentarios')).filter(q=>q.fields.ok?.booleanValue).length!==antes);
// sin firebase: como en el enlace actual
const z=await nueva();await z.goto('http://127.0.0.1:5001/');await z.waitForTimeout(500);await jugar(z,1);ok('sin web: oculto y sin cola',!(await z.isVisible('#pie'))&&await z.evaluate(()=>!Object.keys(JSON.parse(localStorage['naipes-abismo']).M.q||{}).length));
console.log('LOG',log.slice(0,8));await b.close();
