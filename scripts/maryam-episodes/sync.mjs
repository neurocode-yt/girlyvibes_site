// Read-only channel audit by default. Only aggregate counts go to stdout.
// Optional reviewer snapshots go outside the source tree, never into public/.
import {readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {resolve,relative,dirname,basename,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {channel,candidates} from './catalog.mjs';
import {collectUploads,reconcile,summary,youtube} from './uploads.mjs';

const root=realpathSync(fileURLToPath(new URL('../../',import.meta.url)));
function outside(path){
  const destination=resolve(realpathSync(dirname(resolve(path))),basename(path));
  const rel=relative(root,destination);
  if(!rel.startsWith('..'+sep)&&!isAbsolute(rel))throw Error('Use a private directory outside the project');
  return destination;
}
async function main(){
  const [flag='--audit',output,input,...extra]=process.argv.slice(2);
  const audit=flag==='--audit';
  if(extra.length||(audit?output:!['--full','--recent'].includes(flag)||!output||flag==='--recent'&&!input)){
    throw Error('Use --audit, --full NEW [PREVIOUS] or --recent NEW PREVIOUS');
  }
  const dest=output&&outside(output);
  const previous=input?JSON.parse(readFileSync(outside(realpathSync(input)),'utf8')):null;
  if(input&&(previous?.schemaVersion!==1||previous.channelId!==channel||!Array.isArray(previous.records))){
    throw Error('Invalid starting inventory');
  }
  const api=youtube(process.env.YOUTUBE_API_KEY||process.env.VITE_YOUTUBE_API_KEY);
  const scan=await collectUploads(api,flag==='--recent'?'recent':'full');
  const records=reconcile(previous?.records||[],scan);
  const report=summary(scan,scan.mode==='full'?Object.keys(candidates):[]);
  if(audit){
    const recent=await collectUploads(api,'recent');
    const same=recent.total===scan.total&&recent.videoCount===scan.videoCount&&
      recent.listed.every((id,i)=>scan.listed[i]===id)&&
      recent.records.every((row,i)=>JSON.stringify(row)===JSON.stringify(scan.records[i]));
    console.log('Maryam channel check '+JSON.stringify({...report,recent:recent.listed.length,same}));
    if(!same||report.duplicate||report.available!==report.reported||report.missing)process.exitCode=1;
    return;
  }
  const scannedAt=new Date().toISOString();
  const snapshot={schemaVersion:1,channelId:channel,scannedAt,mode:scan.mode,
    fullScanAt:scan.mode==='full'?scannedAt:previous.fullScanAt,records};
  writeFileSync(dest,JSON.stringify(snapshot,null,2)+'\n',{flag:'wx',mode:0o600});
  console.log('Maryam inventory '+JSON.stringify(report));
}
main().catch(error=>{
  // Never include an API response, a key or a private review in build logs.
  const message=error.message;
  console.error(/^(Metadata request failed|A server-side|Use |Incomplete playlist|Repeated page|Invalid starting|Wrong channel|Playlist changed)/.test(message)?
    message:'Could not complete the metadata check. No game changes were made.');
  process.exitCode=1;
});
