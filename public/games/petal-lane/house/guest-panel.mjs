import {labels as places} from './outings-plan.mjs';
import {creativeTitles} from './creative-plan.mjs';
import {guests,rooms} from './guests.mjs';

export const guestPages=['guests','rooms','confirmRoom','confirmGuest'];
// Local illustrations keep the slots recognizable without emoji fonts.
const icons={
  rose:['#ffe1d5','#bc3563','M24 33C4 29 10 13 18 16Q24 5 30 16C39 12 44 30 24 33ZM24 38Q11 39 10 30Q20 30 24 38M24 38Q37 39 38 30Q28 30 24 38'],
  moon:['#ede5ff','#7252ad','M29 8A16 16 0 1 0 40 30A14 14 0 0 1 29 8ZM34 11L36 16L41 18L36 20L34 25L32 20L27 18L32 16Z'],
  butterfly:['#d6f6ef','#1c8079','M22 21C4 1 1 20 14 26C4 37 20 44 22 28L26 28C28 44 44 37 34 26C47 20 44 1 26 21L25 17L23 17Z'],
};
function icon(parent,id){
  const [base,ink,path]=icons[id];
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 48 48');svg.setAttribute('aria-hidden','true');
  svg.setAttribute('width','48');svg.setAttribute('height','48');
  svg.style.display='block';svg.style.margin='0 auto 4px';
  function layer(d,fill){
    const el=document.createElementNS(svg.namespaceURI,'path');
    el.setAttribute('fill',fill);el.setAttribute('d',d);svg.append(el);
  }
  layer('M24 1a23 23 0 1 1 0 46a23 23 0 1 1 0-46',base);layer(path,ink);
  if(id==='rose')layer('M17 19Q24 13 30 19Q25 18 23 25Q22 20 17 19','#ffad97');
  if(id==='butterfly')layer('M12 16Q20 19 20 24Q14 24 12 16M36 16Q28 19 28 24Q34 24 36 16','#ffd075');
  parent.prepend(svg);
}
export function guestPanel({book,step,editor,tr,h,grid,button,primary,line,explain,show,changed}){
  const labels={
    dream:tr('Dream Atelier','مرسم الأحلام'),calm:tr('Calm Room','غرفة الهدوء'),
    rose:tr('Rose','ورد'),moon:tr('Moon','قمر'),butterfly:tr('Butterfly','فراشة'),
    wardrobe:tr('Wardrobe','خزانة الملابس'),braids:tr('Style & Braids','الأناقة والضفائر'),
    gate:tr('Rose Walk','طريق الورد'),
    nursery:tr('Coco’s Nursery','غرفة كوكو'),
    ballroom:tr('Rose Ballroom','قاعة الورد'),
    theatre:tr(...places.theatre),cafe:tr(...places.cafe),
    talks:tr(...creativeTitles.talks),studio:tr(...creativeTitles.studio),loft:tr(...creativeTitles.loft),
    winter:tr('Winter Garden','الحديقة الشتوية'),
    grotto:tr('Moonlit Grotto','مغارة القمر'),
    salon:tr('Confidence Salon','صالون الثقة'),
    post:tr('Friend Post Office','بريد الأصدقاء'),
    archive:tr('Lost Letters','الرسائل المفقودة'),
    library:tr('Story Library','مكتبة القصص'),
    hall:tr('Grand Hall','البهو الكبير'),school:tr('School Studio','مرسم المدرسة'),
    kitchen:tr('Kitchen','المطبخ'),suite:tr('My Suite','جناحي'),
    court:tr('Rose Court','فناء الورد'),pavilion:tr('Sunset Pavilion','جناح الغروب'),
  };
  const who=labels[book.active];
  if(step==='guests'){
    h('Whose house?','بيت مين؟');
    const g=grid();
    g.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
    for(const id of guests){
      const selected=id===book.active;
      const b=button(labels[id],()=>{if(book.choose(id))changed()},g,selected?'chosen':'');
      b.setAttribute('aria-pressed',String(selected));icon(b,id);
    }
    explain('Playing as '+who,'تلعبين الآن باسم '+who);
    line('Each picture keeps its own rooms. Everyone here shares the avatar, kitten and language. Clearing site data erases all local saves.',
      'لكل صورة غرفها الخاصة. الشخصية والقطة واللغة مشتركة. مسح بيانات الموقع يحذف كل ما حُفظ على الجهاز.');
    primary('Back to the guide','العودة إلى الدليل',()=>show('guide'));
    const actions=grid();
    button(tr('Reset one room','إعادة ضبط غرفة'),()=>show('rooms'),actions);
    button(tr('Clear this guest','مسح بيانات الضيفة'),()=>show('confirmGuest'),actions);
    return;
  }
  if(step==='rooms'){
    h(who+' · Pick a room',who+' · اختاري غرفة');
    const g=grid();
    for(const id of rooms)button(labels[id],()=>{editor.room=id;show('confirmRoom')},g);
    primary('Go back','رجوع',()=>show('guests'));
    return;
  }
  const room=step==='confirmRoom',id=editor.room;
  if(room){
    h('Reset '+labels[id]+'?', 'إعادة ضبط '+labels[id]+'؟');
    const changes={
      dream:['Clear the draft and put the mat away. Both framed copies stay.','امسحي المسودة ولفّي الحصيرة. تبقى النسختان المؤطرتان.'],
      calm:['Reset the aquarium, lamp, rain and blinds. Your pearl stays.','أعيدي ضبط الحوض والمصباح والمطر والستائر. تبقى لؤلؤتكِ.'],
      gate:['Return the ribbon to the pouch and close the latch.','أعيدي الشريط إلى الحقيبة وأغلقي المزلاج.'],
      nursery:['Fold the quilt and shut the flap. Your quilt square stays.','اطوي اللحاف وأغلقي باب القطة. تبقى قطعة اللحاف لديكِ.'],
      theatre:['Return the ticket, fold the seat, reset the lights and screen and clear your flight. Your poster and bound book stay.','أعيدي التذكرة واطوي المقعد وأعيدي ضبط الإضاءة والشاشة وامسحي مسار الرحلة. سيبقى الملصق والكتاب.'],
      wardrobe:['Hang everything back up. The mannequin keeps your favorite.','أعيدي الملابس إلى الخزانة. تبقى إطلالتكِ المفضّلة على الدمية.'],
      braids:['Put the strands away. Your sketch stays.','أعيدي الخيوط إلى مكانها. تبقى رسمتكِ محفوظة.'],
      ballroom:['Clear the party and flowers and close the doors. Stamps, chair and ribbon stay.','أزيلي الزينة والزهور وأغلقي البابين. تبقى الأختام والكرسي والفيونكة.'],
      cafe:['Restart the first order. Your desk recipe stays.','ابدئي بالطلب الأول. تبقى وصفة المكتب.'],
      talks:['Reset the radio, fire and cushion.','أعيدي ضبط الراديو والمدفأة والوسادة.'],
      studio:['Clear the set. Keep the last take, clips and poster.','أفرغي الموقع مع الاحتفاظ بآخر مشهد واللقطات والملصق.'],
      loft:['Restore the clip order and playhead. Keep the poster.','أعيدي ترتيب اللقطات ومؤشر التشغيل إلى البداية مع الاحتفاظ بالملصق.'],
      winter:['Rehang the can and clear the tray. Your bedroom flower stays.','تعود المرشّة إلى الخطاف وتُفرغ الصينية. تبقى زهرة غرفتكِ.'],
      grotto:['Return the mirrors to their first positions. Keep your glass star and any stars you traced.','تعود المرآتان إلى وضعهما الأول. تبقى النجمة الزجاجية والنجوم التي ربطتِها.'],
      salon:['Light the lamps and clear the loose note. Pinned messages and Courage stay.','أضيئي المصابيح وامسحي الرسالة غير المثبّتة. تبقى الرسائل المثبّتة وبتلة الشجاعة.'],
      post:['Clear your unfinished card. Posted mail and replies stay in the mailbox.','امسحي البطاقة غير المكتملة. ستبقى الرسائل المرسلة والردود في صندوق البريد.'],
      archive:['Return the three letters and their seals. Keep the star discovery.','أعيدي الرسائل الثلاث وأختامها. ستبقى النجمات التي اكتشفتِها.'],
      library:['Clear flowers, bookmarks, paper models and your copy of One lost star. Your flight stays in the theatre.','أزيلي الزهور والعلامات والمجسّمات وكتاب نجمة تائهة. ستبقى رحلتكِ في المسرح.'],
      hall:['Light the lamp, clear the stamp and tidy the flower table.','أضيئي المصباح وامسحي الختم ورتّبي طاولة الورد.'],
      kitchen:['Close the window and tidy the island. If the tray is here, restore its pancakes and lilac napkin.','أغلقي النافذة ورتّبي الطاولة. إذا كانت الصينية هنا، سيعود البان كيك والمنديل الليلكي.'],
      school:['Light the lamp, zip the case and remove the reminder.','أضيئي المصباح وأغلقي المقلمة وامسحي التذكير.'],
      suite:['Restore the blush quilt, wall color, furniture and lights. Tidy the table and keep earned souvenirs. Any sticker on the journal goes into your pocket.','أعيدي اللحاف الوردي ولون الجدار والأثاث والإضاءة ورتّبي الطاولة. تبقى الذكريات. يعود ملصق الدفتر إلى جيبك.'],
      court:['Restart the fountain, wheel and boat. Keep any stars you found.','أعيدي تشغيل النافورة واضبطي العجلة والقارب. ستبقى النجمات التي وجدتها.'],
      pavilion:['Open the awning and tidy the table.','افتحي المظلّة ورتّبي الطاولة.'],
    };
    line(...changes[id]);
    explain('Only this room for '+who+' will change.','ستتغيّر هذه الغرفة فقط للضيفة '+who+'.');
  }else{
    h('Clear '+who+'’s house?', 'مسح بيت '+who+'؟');
    line('This permanently removes all rooms, rewards and keepsakes for this picture. Other guests and the valley stay safe.',
      'ستُحذف كل الغرف والمكافآت والتذكارات لهذه الصورة نهائيًا. تبقى بيانات الضيفات الأخريات والوادي كما هي.');
  }
  primary('Cancel','إلغاء',()=>show(room?'rooms':'guests'));
  button(room?tr('Reset this room','أعيدي ضبط الغرفة'):tr('Clear all my rooms','امسحي كل غرفي'),()=>{
    if(room)book.reset(id);else book.clear();
    changed();
  });
}
