// Each window bay always has one piece. Equal plinths leave a permanent
// accessible aisle, including when another guest takes over in the suite.
export const bays=[5.36,7.12,8.88], windowZ=15.68;
export const vanity=[2,2.88,-.73];
export const alcove=[2,bays[1],windowZ];
export const fabrics=[
  ['Blush','وردي',0xf2abc1,0xffdee9],
  ['Wisteria','وستارية',0xb194dd,0xe7d6ff],
  ['Sea glass','نعناعي',0x69c8b1,0xd5f4e7],
  ['Peach','خوخي',0xffb073,0xffe4c6]
];
export const furniture=[['Kitten basket','سلّة القطة'],['Reading seat','مقعد القراءة'],['Display shelf','رفّ الذكريات']];
export function suiteSave(raw){
  const order=raw?.order;
  return {
    order:Array.isArray(order)&&order.length===3&&[0,1,2].every(i=>order.includes(i))?order.slice():[0,1,2],
    color:[0,1,2,3].includes(raw?.color)?raw.color:0,
    lamp:raw?.lamp!==false
  };
}
export function swap(s,piece,bay){
  const previous=s.order.indexOf(piece);
  if(previous<0||!Number.isInteger(bay)||bay<0||bay>=bays.length||bay===previous)return false;
  [s.order[previous],s.order[bay]]=[s.order[bay],piece];
  return true;
}
export function guardSuite(block,rise){
  block(vanity[1],vanity[2],2.04,1.16,2*rise,2.52);
  for(const x of bays)block(x,windowZ,1.62,1.43,2*rise,1.51);
}
// Running water is transient. Opening the plug drains even at full flow.
export function basin(){
  let water=0,tap=0,plug=0,phase=0;
  function advance(v,dt,still){
    const flow=Number(!!v?.tap),closed=Number(!!v?.plug);
    const approach=(a,b)=>still?b:a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*3.5);
    tap=approach(tap,flow);plug=approach(plug,closed);
    water=Math.max(0,Math.min(1,water+dt*(tap*.55-(1-plug)*.95)));
    if(!still)phase=(phase+dt*1.44)%1;
    return {water,tap,plug,phase:still?.5:phase};
  }
  return advance;
}
