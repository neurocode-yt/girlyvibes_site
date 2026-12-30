// Local editorial proof only. Do not write to public/, dist/ or the game
// selection. The temporary house guest and all draft data live in this file.
import {readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {basename,dirname,resolve,relative,sep,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {buildCatalog,channel} from './catalog.mjs';
import {screeningInfo} from './review.mjs';
import {byRoom} from '../../public/games/petal-lane/house/floorplan.mjs';
import {activities} from '../../public/games/petal-lane/house/house-cards.mjs';

const root=realpathSync(fileURLToPath(new URL('../../',import.meta.url)));
const house=resolve(root,'public/games/petal-lane/house');
const read=file=>readFileSync(file,'utf8');
function privatePath(file){
  const rel=relative(root,file);
  if(!rel.startsWith('..'+sep)&&!isAbsolute(rel))throw Error();
  return file;
}
const privateData=file=>JSON.parse(read(privatePath(realpathSync(file))));
function prepare(draft,scan){
  const proposal=JSON.parse(read(new URL('./candidates.json',import.meta.url)));
  const catalog=buildCatalog(proposal);
  const version=proposal.records.map(r=>[r.id,r.originalTitle,r.duration]);
  if(JSON.stringify(draft.version)!==JSON.stringify(version)||draft.drafts?.length!==version.length||
    scan.channelId!==channel||scan.mode!=='full'||scan.schemaVersion!==1)throw Error();
  const cards=[];
  for(const [i,row] of proposal.records.entries()){
    // Keep worksheet indices stable, but never bundle a Short in the theatre.
    if(row.format==='short')continue;
    const d=draft.drafts[i];
    if(d.state==='withheld'||d.state==='unreviewed')continue;
    if(!['pending','approved'].includes(d.state))throw Error();
    const a=activities.find(c=>c.id===d.activityId);
    if(!a||byRoom[a.room].number!==row.room.id)throw Error();
    const pair=n=>['en','ar'].map((lang,k)=>{
      const t=d[lang+n];
      if(n===5&&!t)return null;
      if(typeof t!=='string'||!(k?/\p{Script=Arabic}/u:/[a-z]/i).test(t))throw Error();
      return t.trim();
    });
    const question=pair(5);
    if(!!question[0]!==!!question[1])throw Error();
    const matches=scan.records.filter(r=>r.id===row.id);
    const watch=matches.length===1&&matches[0].availability==='available'&&
      matches[0].originalTitle===row.originalTitle&&matches[0].duration===row.duration;
    // Construct only the fields displayed in the house. Never include
    // reviewer names, private notes, transcript files or decision flags.
    cards.push({id:'video-'+row.id,activity:a.id,room:a.room,target:a.target,theme:a.theme,subject:a.subject??null,
      original:row.originalTitle,seconds:catalog[row.id].seconds,title:pair(0),focus:pair(1),
      takeaways:[0,1].map(k=>[2,3,4].map(n=>pair(n)[k])),question,watch,
      ...screeningInfo(row,watch?matches[0]:null,d.playback)});
  }
  if(!cards.length)throw Error();
  return cards;
}
async function theatre(cards){
  const result=await build({
    bundle:true,write:false,format:'iife',target:'es2022',logLevel:'silent',legalComments:'inline',
    stdin:{resolveDir:house,contents:read(new URL('./preview-entry.mjs',import.meta.url))},
    plugins:[{name:'private-proof',setup(builder){
      builder.onLoad({filter:/[\\/]published-episodes\.mjs$/},()=>({
        contents:'export const published='+JSON.stringify(cards),loader:'js',
      }));
    }}],
  });
  const inline=code=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>';
  return read(resolve(house,'index.html'))
    .replace('<base href="/games/petal-lane/house/">','')
    .replace('<title>Maryam House · Petal Lane</title>','<title>Private review · Maryam House</title>')
    .replace(/<link rel="stylesheet" href="\.\/house\.css(?:\?[^"]*)?">/,()=>'<style>'+read(resolve(house,'house.css'))+
      '#chapter{font-size:0}#chapter::after{content:"PRIVATE DRAFT · مسودة";font-size:11px;color:#822248}</style>')
    .replace(/<script src="(\.\.\/[\w./-]+\.js)"><\/script>/g,(_,file)=>inline(read(resolve(house,file))))
    .replace(/<script type="module">[\s\S]*?<\/script>/,()=>inline(result.outputFiles[0].text));
}
try{
  const [draft,inventory,output,...extra]=process.argv.slice(2);
  if(extra.length||!output?.endsWith('.html'))throw Error();
  const dest=privatePath(resolve(realpathSync(dirname(resolve(output))),basename(output)));
  const cards=prepare(privateData(draft),privateData(inventory));
  writeFileSync(dest,await theatre(cards),{flag:'wx',mode:0o600});
  console.log('Private A03 preview · '+cards.length+' cards, '+cards.filter(c=>c.watch).length+' matching sources.');
}catch{
  console.error('Use preview.mjs DRAFT FULL_INVENTORY NEW.html outside the project. Check both languages, activity choices and source versions.');
  process.exitCode=1;
}
