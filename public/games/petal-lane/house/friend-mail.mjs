// Only these local characters and notes can be sent. Store the choices, so
// illustrated cards and replies can be read in either language at any time.
export const friends=[
  {name:['Coco','كوكو'],replies:[
    ['I kept your note under my pillow. My ears are still doing a happy dance!','خبّأت بطاقتك تحت وسادتي. ما زالت أذناي ترقصان من الفرح!'],
    ['I made it up the big steps today. One hop, a rest, then another hop.','صعدت الدرج الكبير اليوم. قفزة ثم استراحة ثم قفزة أخرى.'],
    ['Meet me by the fountain! I’ll bring two carrots and a tiny paper boat.','نلتقي عند النافورة! سأحضر جزرتين وقاربًا صغيرًا من الورق.'],
  ]},
  {name:['Pip','بيب'],replies:[
    ['I sang your thank-you to the roses. A little bee hummed along.','غنّيت كلمات شكرك للورد. وشاركتني نحلة صغيرة بطنينها.'],
    ['I tried my new song on the balcony. I missed one note and kept singing!','جرّبت أغنيتي الجديدة في الشرفة. أخطأت في نغمة وواصلت الغناء!'],
    ['Let’s play echo on the bridge. You whistle first and I’ll copy you!','لنلعب لعبة الصدى على الجسر. صفّري أولًا وسأقلّدك!'],
  ]},
  {name:['Poppy','بوبي'],replies:[
    ['I pressed a tiny flower for you between the pages of my favorite story.','جفّفت لك زهرة صغيرة بين صفحات قصتي المفضّلة.'],
    ['I read a whole story out loud today. My tail only shook on the first page.','قرأت قصة كاملة بصوت عالٍ اليوم. ارتجف ذيلي في الصفحة الأولى فقط.'],
    ['How about hide-and-seek in the library? I’ll try to tuck my tail in this time.','ما رأيك بالغميضة في المكتبة؟ سأحاول إخفاء ذيلي هذه المرّة.'],
  ]},
];
export const notes=[
  ['Thanks for helping me!','شكرًا لمساعدتك!'],
  ['I’m proud of you!','أنا فخورة بك!'],
  ['Let’s play together!','هيا نلعب معًا!'],
];
export const stamps=[['Rose','وردة'],['Moon','قمر'],['Butterfly','فراشة']];
const valid=(choices,i)=>Number.isInteger(i)&&i>=0&&i<choices.length;
const blank=()=>({friend:0,note:0,stamp:-1,wax:false});
export const indexOfCard=c=>c.friend*notes.length+c.note;
export function restorePost(raw,hasSeal=false){
  const read=c=>{
    if(!valid(friends,c?.friend)||!valid(notes,c?.note))return null;
    return {friend:c.friend,note:c.note,stamp:valid(stamps,c.stamp)?c.stamp:-1,
      wax:hasSeal&&c.wax===true};
  };
  const current=read(raw?.card),card=current||blank();
  let phase='writing';
  if(current&&raw.phase==='folded')phase='folded';
  if(card.stamp>=0&&['posted','waiting'].includes(raw?.phase))phase=raw.phase;
  if(phase==='writing'){card.stamp=-1;card.wax=false}
  // One keepsake per friend and note. Replays can refresh its decorations.
  const replies=Array.from({length:friends.length*notes.length},(_,i)=>{
    const c=read(raw?.replies?.[i]);
    return c&&c.stamp>=0&&indexOfCard(c)===i?c:null;
  });
  return {card,phase,replies};
}
export function mailAction(data,action,value){
  const box=data.post,{card,phase}=box;
  if(phase==='writing'){
    if(action==='friend'&&valid(friends,value))card.friend=value;
    else if(action==='note'&&valid(notes,value))card.note=value;
    else if(action==='fold')box.phase='folded';
    else return false;
  }else if(phase==='folded'){
    if(action==='stamp'&&valid(stamps,value))card.stamp=value;
    else if(action==='wax'&&data.roof?.dial?.seal===true)card.wax=!card.wax;
    else if(action==='unfold'){box.phase='writing';card.stamp=-1;card.wax=false}
    else if(action==='post'&&valid(stamps,card.stamp))box.phase='posted';
    else return false;
  }else if(phase==='posted'&&action==='raise')box.phase='waiting';
  else if(phase==='waiting'&&action==='open'){
    box.replies[indexOfCard(card)]={...card};
    box.card=blank();box.phase='writing';
  }else return false;
  return true;
}
export function tidyPost(box){
  if(box.phase==='writing'||box.phase==='folded'){
    box.card=blank();box.phase='writing';
  }
}
