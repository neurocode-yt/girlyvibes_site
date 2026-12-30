// A local editor process. Only the two generated files inside its dedicated
// directory rotate. It cannot write published-episodes.mjs or push a release.
import {readFileSync,realpathSync,existsSync,mkdirSync,renameSync,unlinkSync,writeFileSync} from 'node:fs';
import {join,relative,sep,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {channel} from './catalog.mjs';
import {youtube,collectUploads,reconcile} from './uploads.mjs';

const here=fileURLToPath(new URL('./',import.meta.url));
const root=realpathSync(join(here,'../..'));
function outside(path){
  const file=realpathSync(path),rel=relative(root,file);
  if(!rel.startsWith('..'+sep)&&!isAbsolute(rel))throw Error();
  return file;
}
function inputs(){
  const [start,draft,mode,...extra]=process.argv.slice(2);
  if(extra.length||mode&&mode!=='--once')throw Error();
  const base=outside(start),source=outside(draft);
  const previous=JSON.parse(readFileSync(base,'utf8'));
  if(previous.channelId!==channel||previous.mode!=='full'||previous.schemaVersion!==1||!previous.records.length)throw Error();
  const api=youtube(process.env.YOUTUBE_API_KEY||process.env.VITE_YOUTUBE_API_KEY);
  const dir=join(source,'..','Channel-review');
  if(!existsSync(dir)){
    mkdirSync(dir,{mode:0o700});
    writeFileSync(join(dir,'.maryam-inbox'),channel,{flag:'wx',mode:0o600});
  }
  if(outside(dir)!==dir||readFileSync(join(dir,'.maryam-inbox'),'utf8')!==channel)throw Error();
  return {base,source,api,previous,dir,once:mode==='--once'};
}
async function refresh({base,source,api,previous,dir}){
  const scan=await collectUploads(api);
  const records=reconcile(previous.records,scan);
  const scannedAt=new Date().toISOString();
  const data={schemaVersion:1,channelId:channel,scannedAt,fullScanAt:scannedAt,mode:'full',records};
  const old=new Set(previous.records.map(r=>r.id));
  const count=records.filter(r=>!old.has(r.id)&&r.availability==='available').length;
  const name=join(dir,randomUUID());
  const file=name+'.json',sheet=name+'.html';
  try{
    writeFileSync(file,JSON.stringify(data),{flag:'wx',mode:0o600});
    execFileSync(process.execPath,[join(here,'desk.mjs'),file,sheet,source,base],{stdio:'pipe',windowsHide:true});
    renameSync(file,join(dir,'Inventory.json'));
    renameSync(sheet,join(dir,'Review.html'));
    console.log(scannedAt+' · '+scan.records.length+' uploads checked · '+count+' new since baseline.');
  }finally{
    for(const path of [file,sheet])if(existsSync(path))unlinkSync(path);
  }
}
try{
  const options=inputs();
  async function refreshAgain(){
    try{await refresh(options)}
    catch{
      console.error('Channel refresh failed. Check connectivity, the private inventory and the matching draft.');
      if(options.once)process.exitCode=1;
    }
    if(!options.once)setTimeout(refreshAgain,3600000);
  }
  await refreshAgain();
}catch{
  console.error('Use watch.mjs BASELINE DRAFT [--once] with private files and a server-side API key.');
  process.exitCode=1;
}
