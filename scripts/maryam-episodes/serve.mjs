// Serve only the generated cinema. Never expose its parent folder, private
// inventory, transcripts or review documents via the local web server.
import {createServer} from 'node:http';
import {readFile,realpath} from 'node:fs/promises';
import {relative,sep,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

const host='127.0.0.1',port=4186;
const [path,...extra]=process.argv.slice(2);
const root=await realpath(fileURLToPath(new URL('../../',import.meta.url)));
const file=await realpath(path),rel=relative(root,file);
if(extra.length||!file.endsWith('.html')||!rel.startsWith('..'+sep)&&!isAbsolute(rel))throw Error('Choose a private theatre HTML file');
async function theatre(){
  const html=await readFile(file,'utf8');
  if(!html.includes('<title>Private review · Maryam House</title>'))throw Error('Expected an A03 private preview');
  return html;
}
await theatre();
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"frame-ancestors 'none'; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'none'");
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  if(req.headers.host!==host+':'+port||req.url!=='/'||!['GET','HEAD'].includes(req.method)){
    res.writeHead(404);res.end();return;
  }
  try{
    const html=await theatre();
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    res.end(req.method==='HEAD'?undefined:html);
  }catch{res.writeHead(503);res.end('Rebuild the private theatre and reload.')}
}).listen(port,host,()=>console.log('Private cinema at http://'+host+':'+port+'/'));
