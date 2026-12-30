/* publica la web y, con --reglas, los permisos de la base de datos con los correos de cuentas.json */
import fs from'fs';import path from'path';import{spawnSync}from'child_process';
const raiz=import.meta.dirname,d=path.join(raiz,'.publicar'),reglas=process.argv.includes('--reglas');
fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);
const conf=JSON.parse(fs.readFileSync(path.join(raiz,'firebase.json'),'utf8'));
fs.cpSync(path.join(raiz,'public'),path.join(d,'public'),{recursive:true});
if(reglas){
  let c;try{c=JSON.parse(fs.readFileSync(path.join(raiz,'cuentas.json'),'utf8'))}catch{throw Error('Falta cuentas.json con la lista de correos. Mira «Publicar» en el README.')}
  if(!Array.isArray(c)||!c.length||c.some(x=>!/^[^\s'"\\@]+@[^\s'"\\@]+\.[a-z]+$/i.test(x)||x.endsWith('@example.com')))throw Error('cuentas.json no contiene una lista de correos válida');
  const a=fs.readFileSync(path.join(raiz,'firestore.rules'),'utf8'),b=a.replace(/token\.email in \[[^\]]*\]/,()=>`token.email in [${c.map(x=>`'${x}'`).join(', ')}]`);
  if(a===b)throw Error('No encontré la lista de correos en firestore.rules');
  fs.writeFileSync(path.join(d,'firestore.rules'),b);
}else delete conf.firestore;
fs.writeFileSync(path.join(d,'firebase.json'),JSON.stringify(conf));fs.copyFileSync(path.join(raiz,'.firebaserc'),path.join(d,'.firebaserc'));
if(process.argv.includes('--ensayo')){console.log('Preparado en .publicar, sin publicar nada');process.exit()}
process.exit(spawnSync(`npx firebase deploy --only hosting${reglas?',firestore:rules':''}`,{cwd:d,stdio:'inherit',shell:true}).status??1);
