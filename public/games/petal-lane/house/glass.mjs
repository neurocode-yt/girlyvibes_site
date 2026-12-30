import {rosePainter} from './petals.mjs';
const T=THREE, tau=Math.PI*2;
function circle(g,x,y,r,fill,edge,width) {
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill();
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
}
export function glass() {
  const rng=Art.random(276);
  const tile=Art.texture(768,768,(g,w)=>{
    g.fillStyle='#d9b697';g.fillRect(0,0,w,w);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*192,y=j*192;
      g.fillStyle=(i+j)%2?'#faeadc':'#f4dbc8';g.fillRect(x+1,y+1,190,190);
      g.strokeStyle='#fffaed';g.strokeRect(x+2,y+2,187,187);
      for(let n=0;n<12;n++){
        g.beginPath();g.strokeStyle=n%2?'#9c766311':'#ffffff45';g.lineWidth=rng()*2;
        g.moveTo(x+rng()*188,y+3);g.bezierCurveTo(x+rng()*180,y+60,x+100,y+143,x+rng()*184,y+185);g.stroke();
      }
    }
    for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
      g.save();g.translate(i*192,j*192);g.rotate(Math.PI/4);
      g.fillStyle='#c5976b';g.fillRect(-12,-12,24,24);g.fillStyle='#956055';g.fillRect(-8,-8,16,16);g.restore();
    }
  });
  const oak=Art.texture(768,768,(g,w)=>{
    g.fillStyle='#744535';g.fillRect(0,0,w,w);
    for(let i=0;i<16;i++)for(let j=-1;j<4;j++){
      const x=48*i,y=j*256+64*(i%4);
      g.fillStyle=['#b16d51','#c98963','#d19369','#bd785b','#df9d75'][Math.floor(rng()*5)];
      g.fillRect(x+1,y+1,46,254);
      for(let k=0;k<23;k++){
        const a=x+3+rng()*41;
        g.beginPath();g.strokeStyle=k%2?'#ffa97064':'#51272128';g.lineWidth=rng()+.2;
        g.moveTo(a,y+2);g.bezierCurveTo(a+7*rng(),y+188,a-rng()*8,y+192,a,y+254);g.stroke()
      }
    }
  });
  const carpet=Art.texture(512,512,(g,w)=>{
    g.fillStyle='#a73459';g.fillRect(0,0,w,w);
    for(let x=0;x<=w;x+=64)for(let y=0;y<=w;y+=64){
      g.save();g.translate(x,y);g.rotate(Math.PI/4);
      g.strokeStyle='#f58aa64f';g.lineWidth=2;g.strokeRect(-22,-22,44,44);g.restore();
      for(let i=0;i<4;i++)circle(g,x+7*Math.cos(i*tau/4),y+7*Math.sin(i*tau/4),4,'#f8be8f66')
    }
    for(const x of [12,28,484,500]){g.fillStyle='#f2cc8f';g.fillRect(x,0,4,512)}
    for(let y=0;y<w;y+=16)for(const x of [22,494])circle(g,x,y,3,'#f5d3ae');
  });
  for(const t of [oak,tile,carpet])t.wrapS=t.wrapT=T.RepeatWrapping;
  function leadwork(g){
    g.translate(512,512);
    const glow=g.createRadialGradient(0,0,24,0,0,480);
    glow.addColorStop(0,'#fffce3');glow.addColorStop(.34,'#fff2c1');glow.addColorStop(.68,'#ffabbc');glow.addColorStop(1,'#d5577b');
    circle(g,0,0,504,glow,'#965946',10);
    for(const r of [497,475,426,403,143,133])circle(g,0,0,r,'transparent','#aa6d4f',7);
    for(let i=0;i<64;i++){
      g.rotate(tau/64);circle(g,0,448,18,i%2?'#ffeadb':'#fac8b1','#b87851',4);
      circle(g,0,487,6,'#fff5c7');
    }
    for(let i=0;i<8;i++){
      g.save();g.rotate(i*tau/8);
      for(let j=0;j<3;j++){
        const y=395-34*j;
        g.beginPath();g.moveTo(0,95+26*j);
        const b=158-28*j;
        g.bezierCurveTo(-b,153,-b,355,0,y);g.bezierCurveTo(b,355,b,153,0,95+26*j);
        g.fillStyle=['#ffe5bc','#ff9eb1',i%2?'#f8d0ee':'#ffcead'][j];
        g.fill();g.lineWidth=j===2?4:8;g.strokeStyle='#9c5c44';g.stroke();
      }
      circle(g,0,237,26,'#fffbd3','#b3734d',6);
      g.rotate(tau/16);
      for(const [r,a] of [[345,43],[268,21],[215,12]])circle(g,0,r,a,'#fff8cf','#c57c46',6);
      g.restore();
    }
    circle(g,0,0,128,'#ffecd1','#a2543b',9);circle(g,0,0,111,'#fff8c9','#df8c52',7);
    g.beginPath();g.moveTo(0,74);g.bezierCurveTo(-158,-31,-46,-119,0,-52);g.bezierCurveTo(46,-119,158,-31,0,74);
    g.fillStyle='#de3666';g.fill();g.stroke();
  }
  // Reuse the same canvas for every window and the floor reflection.
  const lace=Art.texture(1024,1024,()=>{});
  const paintRose=rosePainter(lace,leadwork);
  paintRose(0);
  const stained=new T.MeshBasicMaterial({map:lace,side:T.DoubleSide,transparent:true});
  const pool=new T.MeshBasicMaterial({map:lace,transparent:true,opacity:.69,depthWrite:false,color:0xffeeee});
  const sky=Art.texture(1024,1024,(g,w,h)=>{
    const c=g.createLinearGradient(0,0,0,h);for(const [i,v] of [[0,'#544685'],[.26,'#a48fc9'],[.415,'#ffadad'],[.49,'#ffe3b6'],[.59,'#d9a2aa'],[1,'#7f9275']])c.addColorStop(i,v);
    g.fillStyle=c;g.fillRect(0,0,w,h);
    for(let i=0;i<120;i++){
      const x=rng()*w,y=rng()*385;circle(g,x,y,.5+rng()*1.7,'#fffbe8bd');
    }
    for(let i=0;i<108;i++){
      const x=rng()*w,y=360+rng()*130;
      g.fillStyle=i%2?'#fff1cf25':'#f49bba22';g.beginPath();g.ellipse(x,y,28+rng()*135,2+rng()*8,0,0,tau);g.fill();
    }
  });
  return {tile,oak,carpet,stained,pool,sky,paintRose};
}

export function surfaces(kit,tex){
  const {mesh,box}=kit;
  const floorMats={};
  for(const id of ['tile','oak','carpet']){
    floorMats[id]=new T.MeshPhongMaterial({map:tex[id],specular:{carpet:0x090502,tile:0x53433f,oak:0x482a22}[id],
      shininess:{carpet:5,tile:34,oak:17}[id]});
  }
  function floor(x,z,y,w,d,id='tile'){
    const geo=new T.PlaneGeometry(w,d),uv=geo.attributes.uv;
    for(let i=0;i<4;i++){
      uv.setXY(i,id==='carpet'?uv.getX(i):(x-w/2+uv.getX(i)*w)/5,
        id==='carpet'?uv.getY(i)*d/w:(-z-d/2+uv.getY(i)*d)/5);
    }
    mesh(geo,floorMats[id],x,y+.002,z,-Math.PI/2);
    if(id!=='carpet')box(x,y-.137,z,w,.268,d,0xf4d9c0);
  }
  return floor;
}
