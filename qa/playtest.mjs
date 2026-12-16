import {createServer} from 'node:http';
import {readFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
const profile=mkdtempSync(join(tmpdir(),'plnet-qa-'));
const read=p=>readFileSync(p,'utf8');
const run=process.argv[2]||'full';
const server=createServer((req,res)=>{
 const path=decodeURIComponent(req.url.split('?')[0]);
 if(path==='/log'){let data='';req.on('data',x=>data+=x);req.on('end',()=>{console.log(data.slice(0,4000));res.end();if(data.startsWith('DONE')||data.startsWith('FAIL')) stop(data.startsWith('FAIL')?1:0)});return}
 if(path==='/'){res.setHeader('content-type','text/html; charset=utf-8');res.end(read('index.html').replace('<head>',`<head><link rel="stylesheet" href="/src/style.css"><script>window.report=x=>fetch('/log',{method:'POST',body:String(x)});window.onerror=(m,s,l)=>report('FAIL '+m+' '+l);window.onunhandledrejection=e=>report('FAIL '+e.reason.stack);window.qaMode=${JSON.stringify(run)}</script>`));return}
 if(path==='/src/main.js'){res.setHeader('content-type','text/javascript');res.end(read('src/main.js').replace("import './style.css';",'')+'\n'+read('qa/balance.js')+'\n'+read('qa/scenarios.js'));return}
 if(/^\/(src\/(narrative.js|style.css|fonts\/[\w. -]+)|assets\/[\w. -]+|Music\/[\w. ()-]+)$/.test(path)){
 try{const content=readFileSync('.'+path);res.setHeader('content-type',({js:'text/javascript',css:'text/css',mp3:'audio/mpeg',otf:'font/otf',ttf:'font/ttf',jpg:'image/jpeg'})[path.split('.').pop()]||'application/octet-stream');res.end(content);return}catch{}}
 res.writeHead(404);res.end();
});
let edge;
function stop(code){edge?.kill();server.close();process.exitCode=code;setTimeout(()=>process.exit(code),500).unref()}
server.listen(0,'127.0.0.1',()=>{
 edge=spawn(process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--user-data-dir='+profile,'--window-size='+(process.argv[3]||'1366,768'),'http://127.0.0.1:'+server.address().port],{windowsHide:true,stdio:'ignore'});
 edge.on('error',e=>{console.error(e);stop(1)});
 setTimeout(()=>{console.error('timeout');stop(1)},210000).unref();
});
