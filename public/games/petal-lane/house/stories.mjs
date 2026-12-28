import {boundStory} from './swallow-book.mjs';
// Original, short offline reads. These books are independent of the review
// queue for channel episodes. A flower is a zero-based spread in one book.
export const stories=[
  {id:'tarts',title:['Seven berries','سبع حبّات توت'],topic:['Maths','رياضيات'],mood:['Playful','مرحة'],minutes:1,
    colour:0xb63862,room:'kitchen',link:['Breakfast island','طاولة الفطور'],pages:[
      ['Two tarts. Seven berries. Maryam gave each tart three. One berry rolled away.','فطيرتان وسبع حبّات توت. وضعت مريم ثلاث حبّات على كل فطيرة. تدحرجت حبّة.'],
      ['It stopped by two tiny forks. “Aha!” She cut the last berry in half.','توقّفت الحبّة عند شوكتين صغيرتين. قالت مريم «وجدتها!» وقسمت الحبّة نصفين.'],
      ['Three and a half each. She flipped the halves into two little red smiles.','ثلاث حبّات ونصف لكل فطيرة. قلبت مريم النصفين فظهرت ابتسامتان حمراوان.'],
    ]},
  {id:'beans',title:['A window race','سباق الشباك'],topic:['Nature','طبيعة'],mood:['Curious','فضولية'],minutes:2,
    colour:0x257968,room:'pantry',link:['East window','الشباك الشرقي'],pages:[
      ['Two bean shoots raced up the sill. Lina drew their heights on a card.','تسابقت نبتتا فاصوليا على حافّة الشباك. رسمت لينا طولهما على بطاقة.'],
      ['By Friday, both leaned to the right. What was over there?','يوم الجمعة مالت النبتتان إلى اليمين. ماذا يوجد هناك؟'],
      ['The sunny end of the window! Lina turned just the striped pot around.','هناك ضوء الشمس! أدارت لينا الأصيص المخطّط وحده.'],
      ['She kept the water the same. Three days later, a new tip curled back toward the light.','أبقت كمّية الماء كما هي. بعد ثلاثة أيام انحنت قمّة جديدة نحو الضوء.'],
      ['Lina drew the bend. Her race chart had become a map of the sun.','رسمت لينا الانحناءة. تحوّل جدول السباق إلى خريطة للشمس.'],
    ]},
  {id:'note',title:['An extra chair','كرسيّ إضافي'],topic:['Friends','صداقة'],mood:['Gentle','هادئة'],minutes:1,
    colour:0x674894,room:'school',link:['School Studio','مرسم المدرسة'],pages:[
      ['A new girl stood beside the art table. “Want to draw with us?” asked Noor.','وقفت فتاة جديدة بجوار طاولة الرسم. سألتها نور «تحبّين ترسمي معنا؟»'],
      ['“Can I just watch?” Noor slid over a chair and kept drawing.','«ممكن أتفرّج بس؟» قرّبت نور كرسيًا وأكملت رسمها.'],
      ['At break, Noor found a tiny paper boat on her chair. “Tomorrow, let’s make two.”','في الفسحة وجدت نور قاربًا ورقيًا على كرسيّها. «غدًا نصنع قاربين معًا».'],
    ]},
];
export function onShelf(order){
  return order?[...stories,boundStory(order)]:stories;
}
export function restoreFlowers(raw,order){
  const kept={};
  for(const {id,pages} of onShelf(order)){
    const n=raw?.[id];
    if(Number.isInteger(n)&&n>=0&&n<pages.length)kept[id]=n;
  }
  return kept;
}
export function catalogue({topic,mood,minutes},order){
  return onShelf(order).filter(s=>(!topic||topic===s.topic[0])&&(!mood||mood===s.mood[0])&&(!minutes||s.minutes===minutes));
}
