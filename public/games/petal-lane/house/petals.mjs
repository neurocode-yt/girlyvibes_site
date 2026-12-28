// One order, palette and drawing per theme, from the rose glass to the bridge.
// Coordinates are 24-unit vector strokes shared by Canvas and inline SVG.
export const themes=[
  ['School','المدرسة',0xb388f5,'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'],
  ['Courage','الشجاعة',0xfd6584,'M12 2Q16 5 21 5V11Q21 18 12 22Q3 18 3 11V5Q8 5 12 2ZM8 11L11 14L16 9'],
  ['Friendship','الصداقة',0xffa564,'M2 5H22V19H2ZM2 6L12 14L22 6M3 18L9 12M21 18L15 12'],
  ['Making','الإبداع',0xffda62,'M4 15L16 3Q18 1 20 3L21 4Q23 6 21 8L9 20L2 22ZM4 15L9 20M14 5L19 10'],
  ['Calm','الهدوء',0x66d1ab,'M3 8L12 3L21 8ZM5 8L7 20H17L19 8M5 21H19M12 12L14 15L12 17L10 15Z'],
  ['Style','الأناقة',0x64cfee,'M9 6C9 1 16 1 15 6Q15 8 12 9V11L22 17V19H2V17L12 11'],
  ['Curiosity','الفضول',0x879afa,'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z'],
  ['Care','الرعاية',0xf48acb,'M12 21C9 18 2 14 2 8C2 2 9 1 12 7C15 1 22 2 22 8C22 14 15 18 12 21Z'],
];
export const tint=i=>'#'+themes[i][2].toString(16).padStart(6,'0');
export function petalMask(data){
  let mask=data.charm?1:0;
  if(data.salon?.courage)mask|=1<<1;
  if(data.post?.replies?.some(Boolean))mask|=1<<2;
  if(data.loft?.print)mask|=1<<3;
  if(data.roof?.pattern)mask|=1<<4;
  if(data.fitting?.sketch)mask|=1<<5;
  if(data.bow||data.court?.mark||data.archive?.mark)mask|=1<<6;
  if(data.nursery?.square!=null)mask|=1<<7;
  return mask;
}
export const litIndices=mask=>themes.map((_,i)=>i).filter(i=>mask&(1<<i));
export function rosePainter(texture,leadwork){
  // Redraw only when the guest's earned colors change. Replaying the paths
  // avoids retaining a second 4 MiB copy of the texture on mobile.
  const g=texture.image.getContext('2d');
  const petals=themes.map(([, , ,d])=>new Path2D(d));
  let previous=-1;
  return mask=>{
    mask=Number(mask);
    if(mask===previous)return;
    previous=mask;
    g.save();g.resetTransform();g.clearRect(0,0,1024,1024);
    g.save();leadwork(g);g.restore();
    g.translate(512,512);
    themes.forEach((item,i)=>{
      const lit=!!(mask&(1<<i)),a=i*Math.PI/4;
      g.save();g.rotate(a);
      g.beginPath();g.moveTo(0,-124);
      g.bezierCurveTo(-129,-159,-109,-314,0,-393);
      g.bezierCurveTo(109,-314,129,-159,0,-124);
      g.fillStyle=tint(i);g.globalAlpha=lit?.98:.55;g.fill();
      g.globalAlpha=1;g.strokeStyle=lit?'#fff7ae':'#9e664a';g.lineWidth=lit?10:6;g.stroke();
      g.translate(0,-244);g.rotate(-a);
      g.beginPath();g.arc(0,0,61,0,Math.PI*2);
      g.fillStyle=lit?'#fff9d1':'#fff1ec';g.fill();
      g.lineWidth=lit?8:5;g.strokeStyle=lit?'#f9ba44':'#ab6855';g.stroke();
      if(lit){
        g.beginPath();g.arc(0,0,71,0,Math.PI*2);
        g.strokeStyle='#fff7c5';g.lineWidth=4;g.stroke();
      }
      g.scale(4.08,4.08);g.translate(-12,-12);
      g.lineJoin=g.lineCap='round';
      g.lineWidth=lit?2.5:2.15;g.strokeStyle=lit?'#462546':'#77465a';
      g.stroke(petals[i]);g.restore();
    });
    g.restore();texture.needsUpdate=true;return true;
  };
}
