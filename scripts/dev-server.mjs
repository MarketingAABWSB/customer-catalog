import http from 'node:http';
import {createReadStream} from 'node:fs';
import {realpath,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const args=process.argv.slice(2);
let port=5173,host='127.0.0.1';
for(let i=0;i<args.length;i++){
  if(args[i]==='--port')port=Number(args[++i]);
  else if(args[i]==='--host')host=args[++i];
  else if(args[i]!=='--'){console.error(`Unknown option: ${args[i]}`);process.exit(1);}
}
if(!Number.isInteger(port)||port<1||port>65535||typeof host!=='string'||!host){
  console.error('Usage: npm run dev -- --port 5173 --host 127.0.0.1');process.exit(1);
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2'};
const inside=file=>{const relative=path.relative(root,file);return !path.isAbsolute(relative)&&relative!=='..'&&!relative.startsWith('..'+path.sep);};
const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const reply=(status,message)=>{res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8'});res.end(req.method==='HEAD'?undefined:message);};
  if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');reply(405,'Method not allowed');return;}
  let pathname;
  try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{reply(400,'Malformed URL');return;}
  if(pathname.includes('\0')||pathname.split(/[\\/]/).some(part=>part.startsWith('.'))){reply(403,'Forbidden');return;}
  let file=path.resolve(root,'.'+pathname);
  if(!inside(file)){reply(403,'Forbidden');return;}
  try{
    let info=await stat(file);
    if(info.isDirectory()){file=path.join(file,'index.html');info=await stat(file);}
    const resolved=await realpath(file);
    if(!info.isFile()||!inside(resolved)){reply(403,'Forbidden');return;}
    res.writeHead(200,{'Content-Type':types[path.extname(file).toLowerCase()]||'application/octet-stream','Content-Length':info.size});
    if(req.method==='HEAD'){res.end();return;}
    const stream=createReadStream(resolved);stream.on('error',()=>res.destroy());stream.pipe(res);
  }catch(error){reply(error.code==='ENOENT'||error.code==='ENOTDIR'?404:500,error.code==='ENOENT'||error.code==='ENOTDIR'?'File not found':'Unable to read file');}
});
server.on('error',error=>{
  if(error.code==='EADDRINUSE')console.error(`Port ${port} is already in use. Try: npm run dev -- --port ${port+1}`);
  else console.error(`Could not start the catalog: ${error.message}`);
  process.exit(1);
});
server.listen(port,host,()=>{
  console.log('\n  AWC catalog — local development\n');
  console.log(`  Local: http://${host.includes(':')?'['+host+']':host}:${port}\n`);
  console.log('  Serving dist/ · refresh the browser after edits.');
  console.log('  Press Ctrl+C to stop.\n');
});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{server.closeAllConnections();server.close(()=>process.exit(0));});
