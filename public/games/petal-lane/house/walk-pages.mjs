import {byRoom} from './floorplan.mjs';
import {levels} from './layout.mjs';
import {tint} from './petals.mjs';
import {spreadSize} from './reading-plan.mjs';

const perLeaf=spreadSize/2,top=75,pitch=124;

// Leaf 0 comes first in reading order in either language. The hit test
// uses the same print margins and row centres as the painter.
export function entryAt(leaf,u,v){
  const y=(1-v)*504-top;
  if(u<.06||u>.94||y<0||y>=pitch*perLeaf)return -1;
  return leaf*perLeaf+Math.floor(y/pitch);
}

export function printWalk(texture,spread,leaf,selected,lang){
  const g=texture.image.getContext('2d'),ar=lang==='ar';
  const ink='#542844',gold='#b97939',rose='#913153';
  const label=(text,x,y,size,width,tone=ink)=>{
    g.fillStyle=tone;g.font='bold '+size+'px '+(ar?'sans-serif':'Georgia,serif');
    g.fillText(text,x,y,width);
  };
  const dot=(x,y,r,color)=>{
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();
  };
  g.save();g.direction=ar?'rtl':'ltr';g.textAlign='center';
  g.fillStyle='#fff4dc';g.fillRect(0,0,384,504);
  g.strokeStyle=gold;
  for(const pad of [11,18]){
    g.lineWidth=pad===11?4:1;g.strokeRect(pad,pad,384-pad*2,504-pad*2);
  }
  for(const x of [19,365])for(const y of [19,485])dot(x,y,6,gold);
  label(ar?'جولتي':'My walk',192,59,32,240,rose);
  const first=leaf*perLeaf,x=ar?310:74,mid=ar?155:229;
  const rows=spread.rows.slice(first,first+perLeaf);
  if(rows.length){
    g.fillStyle=gold;g.fillRect(x-2,top+pitch/2,4,(rows.length-1)*pitch);
    rows.forEach(({index,card},i)=>{
      const y=top+(i+.5)*pitch,room=byRoom[card.room];
      if(card===selected){
        g.fillStyle='#fbd7cb';g.fillRect(29,y-52,326,104);
        g.strokeStyle=rose;g.lineWidth=2;g.strokeRect(29,y-52,326,104);
      }
      dot(x,y,32,gold);dot(x,y,29,'#fff9eb');dot(x,y,26,tint(card.theme));
      label(index+1,x,y+10,30,45);
      label(card.title[ar?1:0],mid,y-4,27,222);
      label(levels[room.f+1][0]+' · '+room[lang],mid,y+31,23,219,rose);
    });
    if(rows.length<perLeaf){
      // Finish the ribbon with a flower in the unused space.
      const y=top+pitch*(rows.length+perLeaf)/2;
      g.save();g.translate(192,y);
      for(let i=0;i<8;i++){
        g.rotate(Math.PI/4);dot(0,-22,15,gold);dot(0,-22,13,'#f8bfae');
      }
      dot(0,0,16,rose);dot(0,0,11,'#ffe5a3');
      g.restore();
    }
    label(ar?'المسي فكرة لفتحها':'Tap an idea to open it',192,473,22,295,rose);
  }else{
    // A pressed rose marks the end of a short list.
    g.translate(192,231);
    for(let i=0;i<8;i++){
      g.rotate(Math.PI/4);dot(0,-57,39,gold);dot(0,-57,36,i%2?'#f5b8ae':'#fcd7bf');
    }
    dot(0,0,42,rose);dot(0,0,34,'#ffe5a3');dot(0,0,17,gold);
    label(spread.count?(ar?'نهاية الجولة':'End of walk'):(ar?'لا توجد نتائج':'No matches'),0,159,29,275);
  }
  g.restore();texture.needsUpdate=true;
}
