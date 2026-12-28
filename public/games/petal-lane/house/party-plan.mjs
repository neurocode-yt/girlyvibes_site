// The two places belong to the ballroom. No drinks, credits or stock
// are removed from the kitchen, café or the player's hands.
export const company=[['Noura','نورة'],['Layla','ليلى']];
export const drinks=[['Rose milk','حليب الورد'],['Peach tea','شاي الخوخ']];
export const sweets=[['Mint macaron','ماكرون النعناع'],['Berry cake','كعكة التوت']];
export const tableX=i=>i?9.11:4.29;
export const inward=i=>i?-1:1;
export const vaseX=i=>tableX(i)-.317*inward(i);
export const order=(t,i)=>t.swap?1-i:i;
export function placeSave(raw,i){
  const pick=x=>x===1||x===0?x:-1;
  const t={drink:pick(raw?.drink),sweet:pick(raw?.sweet),swap:raw?.swap===true};
  t.served=raw?.served===true&&t.drink===order(t,i)&&t.sweet===1-t.drink;
  return t;
}
export function request(s,i){
  const t=s.places[i],n=order(t,i);
  if(!s.party)return 'party';
  if(t.served)return 'served';
  if(s.flowers[i]===-1)return 'flowers';
  if(t.drink!==n)return 'drink';
  if(t.sweet!==1-n)return 'sweet';
  return 'ready';
}
export function offer(s,i){
  if(request(s,i)!=='ready')return false;
  s.places[i].served=true;
  return true;
}
export function clearPlace(s,i){
  const t=s.places[i];
  s.places[i]=placeSave({swap:t.served?!t.swap:t.swap},i);
}
