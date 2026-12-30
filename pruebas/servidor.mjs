import http from'http';import fs from'fs';import path from'path';
/* servidor local: el juego con la base de prueba en el puerto 5000, y sin base (como en el enlace antiguo) en el 5001 */
const R=path.resolve(import.meta.dirname,'../public'),T={'.html':'text/html','.js':'text/javascript'};
for(const[puerto,sin]of[[5000,0],[5001,1]])http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/__/firebase/init.json'){if(sin)return r.writeHead(404).end();r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({projectId:'demo-x',apiKey:'fake',authDomain:'x',api:'http://127.0.0.1:8080',emu:1}))}
if(u.endsWith('/'))u+='index.html';const f=path.join(R,u);if(!f.startsWith(R)||!fs.existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(puerto,"127.0.0.1");
