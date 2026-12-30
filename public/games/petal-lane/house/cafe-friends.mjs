// The order is the stable link between a table, a guest and their note.
// Turning a card or waving is temporary. No change to existing guest saves.
import {orders} from './outings-plan.mjs';
export const visitors=[
  {
    name:['Rima','ريما'],colors:[0xc17850,0x452841,0x81559f,0xdfbfff],
    hello:['Rima waves. “I love the heart sleeve!”','تلوّح ريما. «أحبّ الغلاف المزيّن بقلب!»'],
    note:[['A heart on my cup','made me smile.'],['رسم القلب على كوبي','جعلني أبتسم.']],
  },{
    name:['Hana','هناء'],colors:[0xf5b787,0x763d29,0xb0435c,0xffb1b0],
    hello:['Hana waves. “Have you seen the roses by the gate?”','تلوّح هناء. «هل رأيتِ الورد عند البوابة؟»'],
    note:[['A flower to match','the roses by the gate!'],['زهرة على كوبي تشبه','الورد عند البوابة!']],
  },{
    name:['Salma','سلمى'],colors:[0x975638,0x2e2b43,0x18766e,0x9be1ca],
    hello:['Salma waves. “I like watching the stars from the roof.”','تلوّح سلمى. «أحبّ مراقبة النجوم من السطح.»'],
    note:[['A little star for my','night at the telescope.'],['نجمة صغيرة لليلتي','مع التلسكوب.']],
  }
];
export const guestAt=table=>orders.findIndex(o=>o.table===table);
export function tableGreeting(i){
  const {name,note}=visitors[i];
  return name.map((n,lang)=>n+(lang?' · شكرًا لكِ! ':' · Thank you! ')+note[lang].join(' '));
}
