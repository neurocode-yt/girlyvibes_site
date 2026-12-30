// Local editor command. Nothing is sent to a service or pushed to a branch.
import {readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {reviewCards,publicModule} from './review.mjs';

const root=realpathSync(fileURLToPath(new URL('../../',import.meta.url)));
function readPrivate(path){
  const file=realpathSync(path);
  const rel=relative(root,file);
  // On Windows a file on a different drive has an absolute relative path.
  if(!rel.startsWith('..'+sep)&&!isAbsolute(rel))throw Error();
  return JSON.parse(readFileSync(file,'utf8'));
}
try{
  const [flag,review,inventory,...rest]=process.argv.slice(2);
  if(!['--check','--export'].includes(flag)||rest.length||!review||!inventory)throw Error();
  const {cards,counts}=reviewCards(readPrivate(review),readPrivate(inventory));
  console.log('Maryam selection '+JSON.stringify({...counts,eligible:cards.length}));
  if(flag==='--export'){
    writeFileSync(resolve(root,'public/games/petal-lane/house/published-episodes.mjs'),publicModule(cards));
  }
}catch(error){
  // Syntax errors can include private input. Only emit our fixed validation
  // messages, and never pass a reviewer name, note or title through to logs.
  if(error instanceof TypeError&&!error.message.startsWith('Episode ')&&
    /^(Record the|Choose an|Missing checks|Incomplete bilingual|A full inventory|Missing reason|Missing full viewing|Invalid or duplicate|Expected a channel)/.test(error.message)){
    console.error(error.message);
  }else console.error('Check the private review and inventory files. Use --check or --export followed by both filenames.');
  process.exitCode=1;
}
