import {restoreFlight} from './flight-plan.mjs';

// A bound copy has a life of its own. Only the immutable order of stops
// travels between rooms and goes into the guest save. Each spread has an
// opening, a first visit, a return visit or an ending for that location.
export const jacket={
  id:'star',title:['One lost star','نجمة تائهة'],colour:0x284375,
  topic:['Sky','السماء'],mood:['Dreamy','حالمة'],room:'theatre',link:['Lantern Theatre','مسرح الفوانيس'],
};
const opening=[
  ['A star caught on the castle flag. A swallow untangled its five points. “Let’s find you a home.”','علقت نجمة بعَلَم القلعة. حرّرت سنونوة أطرافها الخمسة وقالت «لنبحث لكِ عن بيت».'],
  ['A swallow went to sip a drop of dew. “Wait! I’m a lost star,” squeaked the drop.','أرادت سنونوة أن ترتشف قطرة ندى. صاحت القطرة «انتظري! أنا نجمة تائهة».'],
  ['The moon had a passenger on its chin. “Can you find this little star a home?” it asked a swallow.','على ذقن القمر جلست نجمة صغيرة. سأل القمر سنونوة «هل تجدين لها بيتًا؟».'],
  ['A swallow heard a tiny sneeze in the lantern. A lost star was tickling its nose on the wick.','سمعت سنونوة عطسة خفيفة في الفانوس. كانت الفتيلة تدغدغ أنف نجمة تائهة.'],
  ['One of the swallow’s eggs was shining. It shook off a feather. “I’m a star. Where do I belong?”','لمعت بيضة في عش السنونوة. نفضت عنها ريشة وقالت «أنا نجمة. أين بيتي؟».'],
];
const visit=[
  ['The swallow tapped a window. A sleepy princess offered a velvet pocket for the ride.','نقرت السنونوة شباكًا. أعطتها أميرة ناعسة جيبًا مخمليًا لتحمل النجمة.'],
  ['Fireflies crowded around the star. “Just like us!” They lit a path between the roses.','تجمّعت اليراعات حول النجمة. «إنها تشبهنا!» وأضاءت لها طريقًا بين الورود.'],
  ['“Try my silver swing,” said the moon. One push sent the two friends sailing.','قال القمر «جرّبا أرجوحتي الفضية». وبدفعة واحدة انطلقت الصديقتان.'],
  ['They circled the lantern. Its keeper drew them a map on the back of a moth’s wing.','دارتا حول الفانوس. رسم لهما الحارس خريطة على ظهر جناح عثّة.'],
  ['The swallow rested in her nest. The little star warmed three speckled eggs under its glow.','استراحت السنونوة في عشّها. دفّأت النجمة الصغيرة بضوئها ثلاث بيضات منقّطة.'],
];
const again=[
  ['Back at the castle, a row of candles winked. The star winked back, one point at a time.','عند عودتهما إلى القلعة غمز صفّ من الشموع. ردّت النجمة الغمزة طرفًا طرفًا.'],
  ['The roses had folded up for the night. A single petal opened to wave them on.','أغلقت الورود بتلاتها ليلًا. تفتّحت بتلة واحدة لتلوّح لهما.'],
  ['The moon grinned at them again. “Getting closer!” A silver beam caught the swallow’s tail.','ابتسم القمر لهما من جديد. «اقتربتما!» لامس شعاع فضّي ذيل السنونوة.'],
  ['The lantern flashed twice this time. “Good luck!” called the keeper from the tower.','ومض الفانوس مرّتين هذه المرّة. نادى الحارس من البرج «بالتوفيق!».'],
  ['A feather floated up from the nest. The star tucked it behind one point for luck.','طارت ريشة من العش. خبّأتها النجمة خلف أحد أطرافها لترافقها في رحلتها.'],
];
// Only a six-stop flight can revisit its starting point twice before
// the ending. Give that third pass its own line instead of repeating one.
const third=[
  ['On their third visit, the castle clock struck midnight. The two friends raced its echo.','في زيارتهما الثالثة دقّت ساعة القلعة منتصف الليل. تسابقت الصديقتان مع صداها.'],
  ['On their third turn above the garden, the star saw its reflection in a dewdrop. “Hello, twin!”','في دورتهما الثالثة فوق الحديقة رأت النجمة صورتها في قطرة ندى. «أهلًا يا توأمتي!»'],
  ['Three times around the moon! The swallow drew a silver spiral with the tips of her wings.','ثلاث دورات حول القمر! رسمت السنونوة لولبًا فضّيًا بطرفي جناحيها.'],
  ['On the third visit, the keeper opened the lantern door. A gust of warm air lifted them both.','في الزيارة الثالثة فتح الحارس باب الفانوس. رفعتهما نسمة دافئة معًا.'],
  ['This time they heard a tap, tap, tap from inside one egg. The star held its breath.','هذه المرّة سمعتا ثلاث نقرات من داخل بيضة. حبست النجمة أنفاسها.'],
];
const ending=[
  ['High on the castle gate was a star-shaped hole. Click! Now the way home is always lit.','فوق بوّابة القلعة فتحة على شكل نجمة. طقّ! استقرّت فيها وأضاءت طريق العودة إلى الأبد.'],
  ['A tiny white flower opened. Its heart was just the right size. That is why one rose glows at night.','تفتّحت زهرة بيضاء صغيرة. كان قلبها على مقاس النجمة تمامًا. لذلك تضيء وردة واحدة ليلًا.'],
  ['The star slipped into the moon’s curve. “Here!” Every night the swallow waves to her from below.','انزلقت النجمة إلى حضن الهلال. «هنا بيتي!» وكلّ ليلة تلوّح لها السنونوة من الأسفل.'],
  ['“Here I can guide other lost stars!” She settled in the tower lantern. The swallow flew home by its light.','«هنا أستطيع إرشاد النجوم التائهة!» سكنت فانوس البرج وعادت السنونوة إلى بيتها على ضوئه.'],
  ['A beak poked out of an egg. The star curled up beside it. The smallest chick had a night-light.','طلّ منقار من بيضة. تكوّرت النجمة إلى جانبه. صار لأصغر فرخ مصباح ليلي.'],
];
export function restoreBook(raw){
  const order=restoreFlight(raw);
  return order.length>=2&&order.length===raw.length?order:null;
}
export function bindBook(data){
  const order=restoreBook(data.theatre.flight);
  if(!order||order.join('')===data.flightBook?.join(''))return false;
  data.flightBook=order;
  delete data.bookmarks.star;
  return true;
}
const cache=new WeakMap();
export function boundStory(order){
  if(!order)return null;
  if(!cache.has(order)){
    const pages=order.map((stop,i)=>{
      const prior=order.slice(0,i).filter(p=>p===stop).length;
      const lines=i===0?opening:i===order.length-1?ending:[visit,again,third][prior];
      return lines[stop];
    });
    cache.set(order,{...jacket,pages,minutes:pages.length>3?2:1,order,edition:order.join('')});
  }
  return cache.get(order);
}
