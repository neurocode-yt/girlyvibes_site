// House-only fitting samples use the three always-available Petal Lane palettes.
// The street wardrobe and its unlocks stay in the original save.
export const swatches=[
  ['Berry blush','توت', 'rose',0xed376c,0xc72355,0xff8fb6],
  ['Lilac dream','ليلكي','lilac',0x9768ec,0x6038b2,0xf8baff],
  ['Mint swirl','نعناع','mint',0x24bfa9,0x137d8c,0xffed95],
];
const index=(n,max=2)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const garment=raw=>({dress:index(raw?.dress),trim:index(raw?.trim),scarf:raw?.scarf===true});
const craft=raw=>({mode:raw?.mode==='wrap'?'wrap':'braid',length:index(raw?.length),count:index(raw?.count,3),
  clasp:raw?.count===3&&[0,1].includes(raw?.clasp)?raw.clasp:null});
export function fittingSave(r){
  const outfit=garment(r?.draft);
  return {rail:r?.rail===true,hanger:index(r?.hanger),draft:outfit,
    favorite:r?.favorite&&typeof r.favorite==='object'?garment(r.favorite):null,
    work:craft(r?.work),sketch:r?.sketch&&craft(r.sketch).clasp!==null?{...garment(r.sketch),...craft(r.sketch)}:null};
}
export function fit(s,id,n){
  const w=s.work;
  if(id==='rail')s.rail=!s.rail;
  else if(id==='turn'&&s.rail)s.hanger=[0,1,2].includes(n)?n:(s.hanger+1)%3;
  else if(id==='wear'&&s.rail)s.draft.dress=s.hanger;
  else if(id==='trim'&&[0,1,2].includes(n))s.draft.trim=n;
  else if(id==='scarf')s.draft.scarf=!s.draft.scarf;
  else if(id==='display')s.favorite=garment(s.draft);
  else if(id==='return'){s.rail=false;s.hanger=0;s.draft=garment()}
  else if(id==='favorite'&&s.favorite)s.draft=garment(s.favorite);
  else if(id==='mode'&&['wrap','braid'].includes(n)&&w.mode!==n)s.work=craft({mode:n,length:w.length});
  else if(id==='length')w.length=(w.length+1)%3;
  else if(id==='cross'&&w.count<3)w.count++;
  else if(id==='undo'&&w.clasp!==null)w.clasp=null;
  else if(id==='undo'&&w.count>0)w.count--;
  else if(id==='clasp'&&w.count===3&&[0,1].includes(n))w.clasp=n;
  else if(id==='print'&&w.clasp!==null)s.sketch={...garment(s.favorite??s.draft),...w};
  else if(id==='reopen'&&s.sketch){s.favorite=garment(s.sketch);s.draft=garment(s.sketch);s.work=craft(s.sketch)}
  else return false;
  return true;
}
