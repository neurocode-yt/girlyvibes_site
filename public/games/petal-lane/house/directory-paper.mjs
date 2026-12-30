import {themes,tint} from './petals.mjs';
import {spots,levels} from './layout.mjs';
import {directoryRows,stopName,stopNumber} from './directory-plan.mjs';

// Print the current level onto a single reusable scroll. Separate the
// numbered marks for neighbouring stations in the gallery and on the roof.
export const paperW=1200,paperH=720;
export const petalXY=i=>[933+144*(i%2),159+139*((i/2)|0)];
export const tabXY=i=>[110,151+i*105];
export function pinXY(id){
  const pins={
    gate:[508,585],fountain:[599,525],cafe:[327,536],winter:[740,543],
    library:[337,151],storyShelf:[289,232],talks:[310,383],pantry:[771,287],
    kitchen:[700,369],desk:[460,418],flowers:[569,416],ballroom:[613,215],
    theatre:[324,440],grotto:[729,467],dream:[444,164],calm:[611,164],
    braids:[300,436],vanity:[631,306],alcove:[612,493]
  };
  if(Object.hasOwn(pins,id))return pins[id];
  const [,x,z]=spots[id];
  const [u,v]=({post:[-34,-26],mailbox:[13,-26],salon:[-36,33],pins:[13,33],
    nursery:[0,10],wardrobe:[-33,-43],studio:[-14,38],loft:[-24,-8],pavilion:[69,-19],swing:[-6,-31],sundial:[-14,20],tea:[28,12],bed:[-13,-11],
    archive:[0,15]})[id]??[0,0];
  return [527+x*11.6+u,297+z*10.9+v];
}
export function floorPaper(){
  const map=Art.texture(paperW,paperH,()=>{}),g=map.image.getContext('2d');
  const berry='#993256',ink='#512744',gold='#c38c44',cream='#fff6d8';
  const glyphs=themes.map(r=>new Path2D(r[3]));
  function rect(x,y,w,h,color,line=0){
    if(line){g.lineWidth=line;g.strokeStyle=color;g.strokeRect(x,y,w,h)}
    else {g.fillStyle=color;g.fillRect(x,y,w,h)}
  }
  function circle(x,y,r,c,w=0){
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
  }
  function text(s,x,y,color,size,max=600){
    g.font='bold '+size+'px Georgia, serif';g.fillStyle=color;g.fillText(s,x,y,max);
  }
  let previous='';
  function print(f,selected,stamp,mask,lang,discovered,title){
    const key=[f,selected,stamp,mask,lang,discovered].join('/');
    if(key===previous)return;
    previous=key;
    const ar=lang==='ar',level=levels[f+1];
    g.save();g.textAlign='center';g.textBaseline='middle';
    const ground=g.createLinearGradient(0,0,1200,0);
    for(const [t,c] of [[0,'#e5b975'],[.06,'#fff0c7'],[.47,'#fff7e8'],[.94,'#ffedcd'],[1,'#e5b975']])ground.addColorStop(t,c);
    rect(0,0,1200,720,ground);
    for(const i of [16,24,35])rect(i,i,1200-2*i,720-2*i,i===24?berry:gold,i===24?4:2);
    for(const x of [47,1153])for(const y of [47,673]){
      for(let j=0;j<6;j++)circle(x+12*Math.cos(j*Math.PI/3),y+12*Math.sin(j*Math.PI/3),10,'#d28d92');
      circle(x,y,8,gold);
    }
    g.direction=ar?'rtl':'ltr';
    text(level[ar?2:1],523,68,berry,47);
    text(stopName(selected,lang,title),523,647,ink,43,566);
    text(ar?'البتلات':'Petals',1005,70,ink,39);
    g.direction='ltr';
    levels.forEach(([name],i)=>{
      const [x,y]=tabXY(i),active=i===f+1;
      circle(x,y,42,gold);circle(x,y,37,active?berry:cream);
      text(name,x,y+1,active?cream:ink,44);
    });
    // A schematic plan of the actual wings, stair wells, court and roof.
    rect(248,112,558,370,'#e3bf91');rect(254,118,546,358,'#fdf0de');
    rect(412,119,231,356,f===1?'#aa7765':'#fae1cc');
    if(f===1){rect(414,119,227,158,'#fae1cc');rect(415,274,223,8,gold)}
    if(f===0){rect(393,481,268,127,'#c4dac3');circle(604,577,32,'#8acaca');circle(604,577,22,cream)}
    if(f===3){
      circle(527,214,61,'#b2adce');
      for(const u of [377,656])rect(u,480,41,87,'#efb599');
      rect(360,539,338,53,'#e6b38d');
    }
    for(const u of [278,755]){
      rect(u,152,40,106,'#a88873');
      for(let i=0;i<8;i++)rect(u+4,157+i*12,32,5,cream);
    }
    for(const u of [334,674])for(const y of [129,439])circle(u,y,16,'#e9aa9f');
    // Gold walkways, the eight-window rosette and the little garden path.
    for(const u of [402,650])rect(u,123,3,346,'#d6ac72');
    for(const [u,v] of [[249,112],[805,112],[249,478],[805,478]]){
      circle(u,v,19,'#e7b2b1');circle(u,v,17,gold,3);circle(u,v,6,cream);
    }
    if(f===0||f===1){
      const y=322;
      circle(527,y,64,cream);circle(527,y,62,gold,3);
      for(let j=0;j<8;j++){
        g.save();g.translate(527,y);g.rotate(j*Math.PI/4);
        g.fillStyle=tint(j);g.strokeStyle=gold;g.lineWidth=2;
        g.beginPath();g.ellipse(0,-34,12,21,0,0,Math.PI*2);g.fill();g.stroke();g.restore();
      }
      circle(527,y,12,berry);
    }
    if(f===0){
      rect(513,484,28,124,'#f4cfad');
      for(const u of [421,465,631])for(const v of [511,548]){
        circle(u,v,16,'#7faa80');circle(u-5,v-4,9,'#b2d59a');
      }
    }
    rect(846,104,4,508,gold);
    directoryRows(f,discovered).forEach(id=>{
      const [x,y]=pinXY(id),active=selected===id,marked=id===stamp;
      if(marked){
        for(let a=0;a<24;a++)circle(x+41*Math.cos(a*Math.PI/12),y+41*Math.sin(a*Math.PI/12),4,'#be3137');
        circle(x,y,36,'#be3137',5);
      }
      circle(x,y,30,active?gold:ink);circle(x,y,26,active?berry:cream);
      text(stopNumber(id),x,y+1,active?'white':ink,33);
    });
    for(let i=0;i<8;i++){
      const [x,y]=petalXY(i),lit=mask&(1<<i);
      circle(x,y,61,lit?'#ae692d':'#ba987a');circle(x,y,56,lit?tint(i):'#f2dfc8');
      circle(x,y,45,cream);
      g.save();g.translate(x-39,y-39);g.scale(3.25,3.25);
      g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';
      g.strokeStyle=lit?ink:'#926e5e';g.stroke(glyphs[i]);g.restore();
      if(lit){circle(x+41,y+42,16,berry);text('✓',x+41,y+43,'white',22)}
    }
    text('G I R L Y   V I B E S',1006,645,berry,23,247);
    g.restore();map.needsUpdate=true;
  }
  return {map,print};
}
