/* base de datos de prueba: usa las reglas del repositorio, con sus cuentas de ejemplo. Necesita Java 25 o posterior */
import fs from'fs';import path from'path';import{spawn}from'child_process';
const raiz=path.resolve(import.meta.dirname,'..'),d=path.join(raiz,'.emulador');fs.mkdirSync(d,{recursive:true});
fs.copyFileSync(path.join(raiz,'firestore.rules'),path.join(d,'firestore.rules'));
fs.writeFileSync(path.join(d,'firebase.json'),JSON.stringify({firestore:{rules:'firestore.rules'},emulators:{firestore:{port:8080},auth:{port:9099},ui:{enabled:false}}}));
spawn('npx firebase emulators:start --only firestore,auth --project demo-x',{cwd:d,stdio:'inherit',shell:true}).on('exit',c=>process.exit(c??0));
