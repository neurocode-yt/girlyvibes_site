import {heldItem} from './placement.mjs';

// Short original readings, independent of the channel review queue.
const stations=[
  [['Morning plans','خطط الصباح'],
   ['I opened my planner and found a whole page of jobs. I circled just one, packing my pencils. By breakfast, my bag was ready.','فتحتُ دفتري فوجدتُ صفحة مليئة بالمهام. وضعتُ دائرة حول مهمة واحدة، ترتيب أقلامي. وحين جاء وقت الفطور كانت حقيبتي جاهزة.'],
   ['Which small step helped Maryam start? Choose one thing to lay out tonight.','ما الخطوة الصغيرة التي ساعدت مريم على البدء؟ اختاري شيئًا واحدًا تجهّزينه الليلة.']],
  [['A kind reply','ردّ لطيف'],
   ['My friend missed a line in our play. I sat beside her and whispered the next word. She smiled and finished the scene.','نسيت صديقتي جملة في مسرحيتنا. جلستُ قربها وهمستُ لها بالكلمة التالية. ابتسمت وأكملت المشهد.'],
   ['What helped the scene continue? Think of a quiet way to help a friend.','ما الذي ساعد على استمرار المشهد؟ فكّري في طريقة هادئة لمساعدة صديقة.']],
  [['A rainy day','يوم ممطر'],
   ['The rain kept us inside. We set a cup under a drip and listened to the rhythm. Coco put a paw on the rim and changed the sound.','بقينا في البيت بسبب المطر. وضعنا كوبًا تحت القطرات وأنصتنا إلى إيقاعها. وضعت كوكو كفّها على الحافة فتغيّر الصوت.'],
   ['What changed when Coco touched the cup? Find two different sounds close by.','ماذا تغيّر عندما لمست كوكو الكوب؟ ابحثي عن صوتين مختلفين بالقرب منكِ.']],
];
// Offer narration only when a local, matching browser voice exists. Closing,
// changing topics or switching language stops our own line immediately.
export function stopReading(v){
  if(v?.speech){v.speech=null;window.speechSynthesis?.cancel()}
}
export function talksPanel({v,data,tr,h,line,explain,grid,button,primary,save,draw,leave,select}){
  const s=data.talks;
  stopReading(v);
  const act=(id,fn)=>v.actions[id]=()=>{fn();save();draw()};
  h('Girly Talks','جلسة بنات');
  const station=stations[s.station];
  if(v.detail){
    line('Tap the brass dial or choose a station.','المسي القرص النحاسي أو اختاري محطّة.');
    const pick=i=>{s.station=i;v.guide=false};
    primary('Turn the dial','أديري القرص',act('tune',()=>pick(((s.station??-1)+1)%3)));
    const g=grid();
    stations.forEach(([title],i)=>{
      const b=button(tr(...title),act('station'+i,()=>pick(i)),g,s.station===i?'chosen':'');
      b.setAttribute('aria-pressed',s.station===i);
    });
    button(v.mic?tr('Lamp off','أطفئي الضوء'):tr('Light the mic','أضيئي الميكروفون'),act('mic',()=>v.mic=!v.mic),g);
    if(v.mic)explain('Just a stage light. This microphone never records.','إنها إضاءة للمشهد فقط. هذا الميكروفون لا يسجّل الصوت.');
    if(station){
      line(...station[1]);
      const voice=window.speechSynthesis?.getVoices().find(t=>t.localService&&t.lang.toLowerCase().startsWith(data.lang));
      if(voice&&window.SpeechSynthesisUtterance)button(tr('Read aloud','استمعي للنص'),()=>{
        stopReading(v);
        const speech=new SpeechSynthesisUtterance(tr(...station[1]));
        speech.voice=voice;speech.lang=voice.lang;speech.rate=.92;
        speech.onend=speech.onerror=()=>{if(v.speech===speech)v.speech=null};
        v.speech=speech;window.speechSynthesis.speak(speech);
      });
      if(v.guide)explain(...station[2]);
      else button(tr('Listening guide','دليل الاستماع'),()=>{v.guide=true;draw()});
    }
    button(tr('Back to the fire','عودي إلى المدفأة'),()=>{v.detail=false;draw()});
  }else{
    if(station)explain('On the radio · '+station[0][0],'على الراديو · '+station[0][1]);
    else line('Settle by the fire and find a short story on the radio.','اجلسي بجانب المدفأة واختاري حكاية قصيرة من الراديو.');
    if(heldItem(data.items))button(tr('Find a serving table','ابحثي عن طاولة'),()=>select('flowers'));
    else if(v.seated)primary('Stand up','قفي',leave);
    else primary('Sit by the fire','اجلسي بجانب المدفأة',act('sit',()=>v.seated=true));
    const g=grid();
    button(tr('Move cushion','حرّكي الوسادة'),act('cushion',()=>s.cushion=(s.cushion+1)%3),g);
    button(s.fire?tr('Put out fire','أطفئي النار'):tr('Light fire','أشعلي النار'),act('fire',()=>s.fire=!s.fire),g);
    button(tr('Tune the radio','اضبطي الراديو'),act('tune',()=>{v.detail=true;v.guide=!!station}));
  }
}
