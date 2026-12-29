// Build a private worksheet with candidate metadata, same-room activities
// and optional saved draft fields. Nothing in public/ reads this file.
import {readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {relative,resolve,dirname,basename,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildCatalog,channel} from './catalog.mjs';
import {activities} from '../../public/games/petal-lane/house/house-cards.mjs';
import {byRoom} from '../../public/games/petal-lane/house/floorplan.mjs';

const root=realpathSync(fileURLToPath(new URL('../../',import.meta.url)));
function outside(path){
  const rel=relative(root,path);
  return rel.startsWith('..'+sep)||isAbsolute(rel);
}
try{
  const [inventory,output,draft,...rest]=process.argv.slice(2);
  if(rest.length||!inventory||!output||!output.endsWith('.html'))throw Error();
  const src=realpathSync(inventory),dest=resolve(realpathSync(dirname(resolve(output))),basename(output));
  if(!outside(src)||!outside(dest))throw Error();
  const scan=JSON.parse(readFileSync(src,'utf8'));
  if(scan.mode!=='full'||scan.channelId!==channel||scan.schemaVersion!==1)throw Error();
  const proposal=JSON.parse(readFileSync(new URL('./candidates.json',import.meta.url),'utf8'));
  const catalog=buildCatalog(proposal);
  const list=proposal.records.map(row=>{
    const {seconds}=catalog[row.id];
    const matches=scan.records.filter(item=>item.id===row.id);
    const ok=matches.length===1&&matches[0].availability==='available'&&
      matches[0].originalTitle===row.originalTitle&&matches[0].duration===row.duration;
    const options=activities.filter(c=>byRoom[c.room].number===row.room.id).map(({id,title})=>({id,title}));
    return {ok,seconds,options,captionsListed:ok?matches[0].captionsListed??null:null};
  });
  let initial;
  if(draft){
    const file=realpathSync(draft);
    if(!outside(file))throw Error();
    const {version,drafts}=JSON.parse(readFileSync(file,'utf8'));
    const expected=proposal.records.map(r=>[r.id,r.originalTitle,r.duration]);
    if(JSON.stringify(version)!==JSON.stringify(expected)||!Array.isArray(drafts)||drafts.length!==list.length||
      !drafts.every(d=>d&&['unreviewed','pending','approved','withheld'].includes(d.state)&&
        Object.values(d).every(v=>typeof v==='string'||typeof v==='boolean')))throw Error();
    initial=drafts;
  }
  const data=JSON.stringify({proposal,list,initial}).replaceAll('<','\\u003c');
  const html=readFileSync(new URL('./desk.html',import.meta.url),'utf8').replace('/*INPUT*/null',()=>data);
  writeFileSync(dest,html,{flag:'wx',mode:0o600});
  console.log('Private worksheet created. '+list.filter(a=>a.ok).length+' of '+list.length+' metadata matches.');
}catch{
  console.error('Use desk.mjs FULL_INVENTORY NEW.html [DRAFT] with all paths outside the project.');
  process.exitCode=1;
}
