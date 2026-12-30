import {starPicture} from './swallow-art.mjs';
// The book jackets and paper are painted locally. One changing texture per
// visible leaf keeps the camera, lamp, wood, covers and moving pages in 3D.
const gold='#e2a553',cream='#fff4d6',ink='#582743',berry='#bc3458',leaf='#267969',night='#524484';
const tau=Math.PI*2;
function brushes(g){
  const oval=(x,y,w,h,c,a=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill();
  };
  function shape(c,...pts){
    g.beginPath();g.moveTo(...pts.shift());
    for(const p of pts)g.lineTo(...p);
    g.closePath();g.fillStyle=c;g.fill();
  }
  function stroke(c,w,...pts){
    g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;
    g.beginPath();g.moveTo(...pts.shift());
    for(const p of pts)p.length===4?g.quadraticCurveTo(...p):g.lineTo(...p);
    g.stroke();
  }
  function flower(x,y,s){
    for(let i=0;i<5;i++){
      const t=tau*i/5;oval(x+Math.cos(t)*s,y+Math.sin(t)*s,s*.97,s*.71,'#f995a6',t);
    }
    oval(x,y,s*.69,s*.69,cream);
  }
  function label(text,x,y,font,c,w=348){
    g.font=font;g.textAlign='center';g.fillStyle=c;g.fillText(text,x,y,w);
  }
  return {oval,shape,stroke,flower,label};
}
function picture(g,id,p){
  const {oval,shape,stroke,flower}=brushes(g);
  // Centre of the oval miniature, in the plane of the paper.
  oval(0,0,158,171,'#edbf78');
  oval(0,0,152,165,'#fff9de');
  g.save();
  const sky=g.createLinearGradient(0,-158,0,158);
  sky.addColorStop(0,id==='note'?'#b9a6ed':'#94d9de');sky.addColorStop(.69,'#fff0ca');sky.addColorStop(1,'#f9b7ad');
  oval(0,0,146,159,sky);g.clip();
  oval(86,-88,42,42,'#fff4ad');
  for(const x of [-111,-78,-41])oval(x,-102,36,x===-78?24:12,'#fffaf0');
  oval(-99,67,230,89,'#80bc99');oval(143,74,224,111,'#479c87');
  g.fillStyle='#f2ac89';g.fillRect(-170,44,340,160);
  for(let y=54;y<156;y+=19)stroke('#ffd6a9',2,[-170,y],[170,y]);
  if(id==='tarts'){
    function fruit(x,y){
      oval(x,y,15,17,'#b4194b');oval(x,y-3,13,13,'#eb456b');oval(x-5,y-7,3,4,'#ffe7c8');
      oval(x+5,y-17,10,4,leaf,-.62);
    }
    for(const x of [-68,68]){
      oval(x,63,68,35,'#d9857c');oval(x,56,67,33,'#fff7ec');oval(x,58,52,22,'#9dd2cc');
      oval(x,44,51,26,'#995031');oval(x,34,54,31,'#ed9a43');
      for(let i=-4;i<=4;i++)oval(x+i*10,53-i*i*.6,5,12,'#cf702f');
      oval(x,27,54,26,'#ffcf76');oval(x,24,46,19,cream);
      for(const dx of [-26,0,26])fruit(x+dx,dx===0?-5:13);
      if(p===2)stroke(berry,8,[x-17,25],[x,44,x+17,25]);
    }
    if(p===0)fruit(0,111);
    if(p===1)for(const x of [-18,18])oval(x,109,9,17,berry,.33);
    for(const x of [-53,53]){
      stroke(cream,7,[x,93],[x,141]);
      stroke(cream,5,[x-7,88],[x-7,101],[x+7,101],[x+7,88]);
    }
  }else if(id==='beans'){
    stroke(cream,9,[0,-180],[0,48]);stroke(cream,9,[-155,-55],[155,-55]);
    for(const x of [-67,67]){
      const q=p?p===2&&x<0?-1:1:0, tip=x+q*38,top=p===0?-6:-57-Math.min(43,p*11);
      oval(x,114,54,10,'#c8796a');
      shape(x<0?berry:'#e08236',[x-42,49],[x+42,49],[x+32,111],[x-32,111]);
      if(x<0)for(const y of [73,94])stroke('#ffceb3',9,[x-33,y],[x+33,y]);
      stroke('#fca552',14,[x-44,52],[x+44,52]);oval(x,46,48,8,'#754d3b');
      stroke(leaf,8,[x,46],[x,-16,tip,top]);
      for(const d of [-1,1])oval(tip+21*d,top-6,29,13,d===1?leaf:'#65a155',-.53*d);
      if(p>=3&&x<0){
        stroke(leaf,6,[x,37],[x-46,-28,tip,top]);
        oval(x-38,-11,22,11,leaf,.6);
      }
      if(p===4)flower(tip,top-21,11);
    }
  }else{
    for(const x of [-62,62]){
      const y=x<0?19:p?3:44;
      for(const d of [-1,1])stroke(ink,10,[x+30*d,y+37],[x+38*d,y+109]);
      stroke(night,68,[x,y-45],[x,y+8]);
      flower(x,y-39,12);
      stroke(ink,18,[x-33,y+40],[x+33,y+40]);stroke('#ef889d',21,[x-34,y+33],[x+34,y+33]);
    }
    if(p===2){
      shape('#fff9df',[14,5],[105,5],[87,31],[37,31]);shape(cream,[29,3],[61,-34],[86,3]);shape('#e7c594',[61,-34],[86,3],[61,3]);
    }else{
      for(const [x,c] of [[-57,berry],[-35,night],[-13,leaf]])stroke(c,9,[x,110],[x+31,84]);
    }
  }
  g.restore();
  for(const x of [-111,111]){
    oval(x+11,115,27,9,leaf,-.64);oval(x-13,122,27,9,'#6faa70',.22);flower(x,110,13);
  }
}
export function paintBook(g,story,spread,side,ar){
  const {label,flower,stroke}=brushes(g);
  const cover=side==='cover',pictureSide=cover||(side==='left')!==ar;
  const base='#'+story.colour.toString(16);
  g.save();g.direction=ar?'rtl':'ltr';
  const paper=g.createLinearGradient(0,0,420,0);
  paper.addColorStop(0,side==='right'?'#d6b28e':'#fff4d7');paper.addColorStop(.14,'#fff7e2');
  paper.addColorStop(.87,'#fff6df');paper.addColorStop(1,side==='left'?'#d6b28e':'#ffeac2');
  g.fillStyle=cover?base:paper;g.fillRect(0,0,420,540);
  g.strokeStyle=cover?'#ffda93':'#dbac76';g.lineWidth=4;g.strokeRect(15,15,390,510);
  g.lineWidth=1.8;g.strokeRect(23,23,374,494);
  for(const x of [26,394])for(const y of [27,513])flower(x,y,10);
  if(pictureSide){
    label(cover?'GIRLY VIBES':story.title[+ar],210,80,cover?'bold 32px Georgia':'bold 36px Georgia',cover?cream:base);
    g.save();g.translate(210,266);
    if(story.order)starPicture(g,brushes(g),story.order,spread,cover);
    else picture(g,story.id,spread);
    g.restore();
    label(cover?story.title[+ar]:String(spread+1)+(ar?' من ':' / ')+story.pages.length,210,486,'bold 35px Georgia',cover?cream:ink);
  }else{
    for(const x of [104,316])stroke(gold,3,[x-49,83],[x+49,83]);flower(210,82,16);
    const words=story.pages[spread][+ar].split(' ');let lines=[],size=35;
    do{
      g.font='bold '+size+'px Georgia';lines=[];
      let line='';
      for(const word of words){
        const trial=line?line+' '+word:word;
        if(g.measureText(trial).width>332&&line){lines.push(line);line=word}
        else line=trial;
      }
      lines.push(line);
      if(lines.length*size*1.37<=344||size<=24)break;
      size--;
    }while(true);
    lines.forEach((s,i)=>label(s,210,282+(i-(lines.length-1)/2)*size*1.37,g.font,ink));
    label('GIRLY VIBES',210,488,'bold 23px Georgia',base);
  }
  g.restore();
}
