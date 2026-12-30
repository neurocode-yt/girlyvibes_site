// Shared 128 px swatches keep all tints on one instanced material per finish.
// Paint in near-white so instance colours remain the source of the palette.
export function surfaceLibrary(T,art){
  const rand=art.random(171271);
  function swatch(draw){
    const map=art.texture(128,128,(g,w,h)=>{
      g.fillStyle='#fffdfa';g.fillRect(0,0,w,h);draw(g,w,h);
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=2;
    return map;
  }
  function stroke(g,path,colour,width=1){
    g.beginPath();path.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=colour;g.lineWidth=width;g.stroke();
  }
  const grain=swatch(g=>{
    for(let i=0;i<56;i++){
      const y=128*rand(),a=2+rand()*3;
      const points=Array.from({length:33},(_,j)=>{
        const x=j*4,r=Math.hypot((x-71)*.36,y-76);
        return [x,y+a*Math.sin(j*Math.PI/16+y*.063)+(y<76?-1:1)*7*Math.exp(-r*r/89)];
      });
      for(const shift of [-128,0,128])stroke(g,points.map(([x,v])=>[x,v+shift]),i%4?'#6f391521':'#9e582c40',.43+rand()*.81);
    }
    for(let r=1;r<=4;r++){
      g.beginPath();g.ellipse(71,76,4*r,1.48*r,.068,0,Math.PI*2);
      g.lineWidth=1;g.strokeStyle='#67290728';g.stroke();
    }
  });
  const stone=swatch(g=>{
    for(let i=0;i<2300;i++){
      g.fillStyle=i%6?'#a2796710':'#72584b21';
      g.fillRect(128*rand(),128*rand(),.6+rand()*2.45,.6+rand());
    }
    for(let i=0;i<5;i++){
      const y=12+i*24;
      stroke(g,Array.from({length:33},(_,j)=>[j*4,y+2.6*Math.sin(j*Math.PI/8)+rand()*3]),'#99675113',1.2);
    }
  });
  const silk=swatch(g=>{
    for(let i=-128;i<128;i+=4)stroke(g,[[i,0],[i+128,128]],'#90557a21',1.32);
    for(let i=0;i<128;i+=4)stroke(g,[[0,i],[128,i]],'#522b530e');
  });
  const velvet=swatch(g=>{
    g.fillStyle='#efe8ee';g.fillRect(0,0,128,128);
    for(let i=0;i<4600;i++){
      g.fillStyle=i%2?'#fff3dd7c':'#59174725';
      g.fillRect(128*rand(),128*rand(),.91,1+rand()*2);
    }
  });
  const glass=swatch(g=>{
    const gradient=g.createLinearGradient(0,0,32,128);
    for(const [at,c] of [[0,'#9fbedc'],[.36,'#d3e3f4'],[.72,'#fef1e4'],[1,'#ffcfbe']])gradient.addColorStop(at,c);
    g.fillStyle=gradient;g.fillRect(0,0,128,128);
    for(const x of [23,34,98])stroke(g,[[x+45,0],[x-33,128]],'#ffffff88',x===23?3:11);
  });
  const brass=swatch(g=>{
    for(let i=0;i<128;i++){
      g.fillStyle='rgba(171,105,50,'+(.05+rand()*.14)+')';g.fillRect(0,i,128,1);
    }
  });
  const satin=(name,map,specular,shininess,extra={})=>new T.MeshPhongMaterial({name,map,specular,shininess,...extra});
  return {
    matte:new T.MeshLambertMaterial(),light:new T.MeshBasicMaterial(),
    gold:satin('brass',brass,0xb4884d,52),
    oak:satin('oak',grain,0x513328,17),
    limestone:satin('limestone',stone,0x292321,9),
    silk:satin('silk',silk,0x6b484b,27),
    velvet:satin('velvet',velvet,0x1b0b1a,6),
    glass:satin('glass',glass,0x7d8da1,72,{side:T.DoubleSide,emissive:0x554a51,emissiveMap:glass})
  };
}
export function surfaceOf(palette,type,colour,size,explicit){
  if(colour===palette.velvet&&(!explicit||explicit==='silk'))return 'velvet';
  if(explicit)return explicit;
  if(colour===palette.brass||colour===palette.gold)return 'gold';
  if(colour===palette.oak&&type==='box')return 'oak';
  if((colour===palette.cream||colour===palette.shell)&&(type==='box'||type==='post')&&size>=1.1)return 'limestone';
  return 'matte';
}
