// Static checkout only; this is not an application server or a production proxy.
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {realpath,stat} from 'node:fs/promises';
import {resolve,relative,isAbsolute,extname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=await realpath(fileURLToPath(new URL('../wwwroot/',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
    '.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8',
    '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg',
    '.webp':'image/webp','.avif':'image/avif','.gif':'image/gif','.ico':'image/x-icon',
    '.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.glb':'model/gltf-binary',
    '.gltf':'model/gltf+json','.wasm':'application/wasm','.mp4':'video/mp4','.webm':'video/webm'};
const inside=path=>{const rel=relative(root,path);return !isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('../')&&!rel.startsWith('..\\');};
const fail=(res,status)=>{res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});res.end('Fixture server: '+status);};
const server=createServer(async(req,res)=>{
    if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');fail(res,405);return;}
    try{
        const url=new URL(req.url,'http://127.0.0.1:8766');
        if(url.origin!=='http://127.0.0.1:8766'){fail(res,400);return;}
        const pathname=decodeURIComponent(url.pathname);
        if(pathname.includes('\0')||pathname.includes('\\')||pathname.startsWith('/api/')){fail(res,404);return;}
        const requested=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
        if(!inside(requested)){fail(res,404);return;}
        const file=await realpath(requested);
        if(!inside(file)){fail(res,404);return;}
        const info=await stat(file);
        if(!info.isFile()){fail(res,404);return;}
        res.writeHead(200,{'Content-Type':types[extname(file).toLowerCase()]||'application/octet-stream',
            'Content-Length':info.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
        if(req.method==='HEAD'){res.end();return;}
        const stream=createReadStream(file);
        stream.on('error',()=>res.destroy());
        res.on('close',()=>stream.destroy());
        stream.pipe(res);
    }catch{if(!res.headersSent)fail(res,404);else res.destroy();}
});
server.listen(8766,'127.0.0.1',()=>console.log('Static browser fixtures at http://127.0.0.1:8766'));
