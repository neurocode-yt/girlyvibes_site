// Original activity suggestions. The minute estimates are for playing, never
// for watching. The stable keys below also identify the destination on a card.
const cards=[];
function room(id,entries){
  for(const [key,theme,minutes,en,ar,tip,hint,target=id] of entries){
    cards.push({id:'house-'+key,room:id,target,theme,seconds:minutes*60,
      title:[en,ar],focus:[tip,hint]});
  }
}
room('gate',[
  ['chime',6,1,'A curtain moves','ستارة تتحرك','Ring the gate bell and look up at the windows.','دقّي جرس البوابة وراقبي النوافذ في الأعلى.'],
  ['pouch',7,1,'Saddle pouch','حقيبة الدراجة','Lower the stand before you open the little pouch.','أنزلي حامل الدراجة قبل فتح الحقيبة الصغيرة.'],
  ['knot',5,2,'A ribbon for the night','شريط للمساء','Take the ribbon from the bicycle and tie it to a lantern.','خذي شريط الدراجة واربطيه بفانوس.'],
]);
room('fountain',[
  ['jets',6,2,'Eight streams','ثمانية ينابيع','Turn the wheel until each jet meets a petal.','أديري العجلة حتى يصل كل تيار إلى بتلة.'],
  ['boat',3,2,'Leaf boat','قارب من ورقة','Watch how the side jets steer the leaf around the basin.','راقبي كيف تدفع تيارات الماء الجانبية الورقة حول الحوض.'],
  ['mark',6,3,'Three stars in stone','ثلاث نجمات في الحجر','Look for the mark after lining up the jets.','ابحثي عن العلامة بعد ضبط اتجاهات الماء.'],
]);
room('winter',[
  ['vent',6,1,'A breath of air','نسمة هواء','Open the vent and watch the glass roof change.','افتحي فتحة التهوية وراقبي السقف الزجاجي.'],
  ['seedling',7,3,'A sunny spot','بقعة شمس','Water the seed tray and turn the pot toward the sun.','اسقي البذور وحرّكي الأصيص نحو الشمس.'],
  ['water',7,2,'Catch the rain','قطرات المطر','On a rainy day, send water from the roof to the plants.','في يوم ممطر وجّهي ماء السقف إلى النباتات.'],
]);
room('grotto',[
  ['mirror',6,2,'Borrowed light','ضوء مستعار','Turn the two mirrors until a colored beam reaches the paw.','أديري المرآتين حتى يصل الضوء الملوّن إلى أثر الكف.'],
  ['paw',7,1,'A kitten passed here','مرّت قطة من هنا','Look behind the waterfall for a paw print in the tiles.','ابحثي خلف الشلّال عن أثر كفّ على البلاط.'],
  ['glass',6,3,'A star to carry','نجمة في يدك','Lift the glass star from the lit tile and take it upstairs.','خذي النجمة الزجاجية من البلاطة المضيئة إلى الأعلى.'],
]);
room('archive',[
  ['seal',2,1,'Who sent this?','من أرسل هذه الرسالة؟','Move the ladder, open a drawer and break a seal.','حرّكي السلّم وافتحي درجًا وفكّي ختم رسالة.'],
  ['filing',0,2,'Sort by season','فصل لكل رسالة','Choose a season and find a place for a letter.','اختاري فصلًا وابحثي عن مكان لرسالة.'],
  ['shortcut',6,3,'The moving shelf','الرف المتحرك','File a letter and look for the stars by the shelf.','ضعي رسالة في مكانها وابحثي عن النجمات قرب الرف.'],
]);
room('theatre',[
  ['ticket',6,1,'A ticket for one','تذكرة واحدة','Tear the star from a striped booth ticket. Keep the stub for A03.','اقطعي نجمة التذكرة عند الشبّاك واحتفظي بقصاصة المقعد A03.','tickets'],
  ['seat',4,2,'The pink seat','المقعد الوردي','Bring your ticket, fold down the middle seat and open the curtains.','أحضري تذكرتك وأنزلي المقعد الأوسط وافتحي الستائر.'],
  ['focus',6,2,'A light in the sky','ضوء في السماء','Sit in A03. Open the curtains and focus the dial to start the paper play.','اجلسي في A03. افتحي الستائر واضبطي القرص لبدء المسرحية الورقية.'],
]);
room('library',[
  ['berries',0,1,'Sharing seven berries','نتقاسم سبع حبّات','Open Seven berries and find out what Maryam did with the last one.','افتحي قصة سبع حبّات توت واكتشفي ماذا فعلت مريم بالحبّة الأخيرة.'],
  ['flower',4,2,'A flower between pages','زهرة بين الصفحات','Open A window race and tuck a flower into a favorite page.','افتحي سباق الشباك وضعي زهرة في صفحتك المفضلة.'],
  ['chair',2,1,'Room for a friend','مكان لصديقة','Read An extra chair and pull its ribbon to see where it leads.','اقرئي كرسيّ إضافي واسحبي الشريط لتعرفي إلى أين يقودك.'],
]);
room('desk',[
  ['guestbook',6,1,'A wax impression','أثر الختم','Unroll the directory and stamp a place to explore.','افتحي خريطة الطوابق واختمي مكانًا للاستكشاف.'],
  ['host',2,1,'A note from Maryam','رسالة من مريم','Look at the invitation desk for Maryam or her note.','ابحثي عند مكتب الدعوة عن مريم أو رسالتها.'],
  ['garland',3,2,'Pick a season','اختاري فصلًا','Open a seasonal letter and hang its decorations in the hall.','افتحي رسالة من رسائل الفصول وزيّني البهو.'],
]);
room('talks',[
  ['cushion',4,1,'By the fire','بجانب المدفأة','Settle by the fire and adjust the cushion.','اجلسي بجانب المدفأة ورتّبي الوسادة.'],
  ['radio',2,2,'A friendly frequency','تردّد الصداقة','Turn the radio dial and pick a topic you like.','أديري قرص الراديو واختاري موضوعًا تحبّينه.'],
  ['mic',1,1,'My turn to speak','حان دوري','Try the studio microphone light. It never records.','جرّبي ضوء الميكروفون. لا يسجّل أي صوت.'],
]);
room('kitchen',[
  ['linen',5,1,'Breakfast colors','ألوان الفطور','Choose a cloth from the cupboard before lifting your tray.','اختاري مفرشًا من الخزانة قبل حمل الصينية.','pantry'],
  ['bowl',7,3,'Something warm','فطور دافئ','Pull out the board, stir the bowl and set the timer.','اسحبي اللوح وحرّكي الخليط واضبطي المؤقّت.'],
  ['arch',3,3,'Through the serving arch','من قوس التقديم','Bring your breakfast tray to the brass arch to visit the cooking game.','خذي صينية الفطور إلى القوس النحاسي لتجربة لعبة الطبخ.','service'],
]);
room('cafe',[
  ['cup',5,1,'Find the right sleeve','غلاف الكوب','Match the symbol on the order to the sleeve on the cup.','طابقي رمز الطلب مع غلاف الكوب.'],
  ['pearls',3,2,'Tea and pearls','شاي ولآلئ','Pour the tea, add pearls and seal the cup.','صبّي الشاي وأضيفي اللآلئ وأغلقي الكوب.'],
  ['order',2,3,'Table for a friend','طاولة لصديقة','Check the table number, serve the drink and keep the recipe.','تحقّقي من رقم الطاولة وقدّمي المشروب واحتفظي بالوصفة.'],
]);
room('ballroom',[
  ['garden',4,1,'Open to the garden','إطلالة على الحديقة','Slide the doors open and look out to the garden.','افتحي الأبواب المنزلقة وأطلّي على الحديقة.'],
  ['bouquet',5,1,'Ballroom flowers','زهور القاعة','Choose flowers to set the scene for a dance.','اختاري زهورًا لتزيين قاعة الرقص.'],
  ['dance',1,3,'Three steps','ثلاث خطوات','Open the doors and follow the lit tiles or try the rhythm from a chair.','افتحي الأبواب واتبعي البلاط المضيء أو جرّبي الإيقاع من الكرسي.'],
]);
room('school',[
  ['bag',0,2,'Violet schoolbag','الحقيبة البنفسجية','Check the timetable. Which tools will you need for drawing day?','راجعي الجدول. ما الأدوات التي تحتاجينها لحصّة الرسم؟'],
  ['case',0,1,'Pencil case','المقلمة','Use the study desk to unzip the case and look through the drawer.','افتحي سحّاب المقلمة على مكتب المذاكرة وتفقّدي الدرج.'],
  ['tomorrow',0,2,'A head start','بداية الغد','Light the desk lamp and leave one task for tomorrow.','أضيئي مصباح المكتب واختاري مهمّة واحدة للغد.'],
]);
room('musicBox',[
  ['album',2,1,'Bridge album','ألبوم الجسر','Turn the album pages beside the music box.','قلّبي صفحات الألبوم بجانب صندوق الموسيقى.'],
  ['wind',6,1,'A brass key','مفتاح نحاسي','Wind the little box and watch the miniature stairs.','أديري مفتاح الصندوق وراقبي الدرج المصغّر.'],
  ['passage',6,3,'A stair to the vaults','درج إلى الأرشيف','Point the model stairs toward the archive and follow the clue.','وجّهي الدرج المصغّر نحو الأرشيف واتبعي الدليل.'],
]);
room('salon',[
  ['frame',1,1,'A turn of the mirror','دورة المرآة','Turn the mirror frame and read a kind reply.','أديري إطار المرآة واقرئي ردًا لطيفًا.'],
  ['kind',2,2,'A friend answers','ردّ صديقة','Choose a friend and see what she would say.','اختاري صديقة وشاهدي ما ستقوله.'],
  ['pin',1,2,'Words worth keeping','كلمات تستحق الحفظ','Pin a reply at the mirror, then visit the courage board.','ثبّتي ردًا عند المرآة ثم زوري لوحة الشجاعة.'],
]);
room('post',[
  ['fold',3,1,'Paper folds','طيّ الورق','Choose paper and fold a card for a friend in the house.','اختاري ورقة واطوي بطاقة لصديقة في البيت.'],
  ['stamp',2,2,'Postmarked today','ختم اليوم','Pick a stamp, post the card and raise the flag.','اختاري طابعًا وأرسلي البطاقة وارفعي العلم.'],
  ['reply',2,1,'Check the mailbox','صندوق البريد','Look for a reply to a card you posted.','ابحثي عن ردّ على بطاقة أرسلتها.','mailbox'],
]);
room('studio',[
  ['tripod',3,1,'Find a camera angle','زاوية التصوير','Move the tripod and see how the backdrop fills the frame.','حرّكي الحامل وراقبي الخلفية داخل الإطار.'],
  ['light',5,2,'Soft light','إضاءة ناعمة','Place three props and tilt the studio light.','رتّبي ثلاث قطع وأميلي مصباح الاستوديو.'],
  ['slate',1,3,'First take','اللقطة الأولى','Ring the slate and compare the set with its miniature.','اطرقي لوحة التصوير وقارني المشهد بنموذجه المصغّر.'],
]);
room('loft',[
  ['orderclips',3,2,'Tell it backwards','القصة بالعكس','Move the last clip to the front and play the sequence.','انقلي المقطع الأخير إلى البداية وشغّلي المشهد.'],
  ['undo',0,1,'One swap back','تراجعي خطوة','Swap two clips, then undo the change.','بدّلي مقطعين ثم تراجعي عن التغيير.'],
  ['print',3,3,'A theatre poster','ملصق للمسرح','Choose a frame and print it for the theatre.','اختاري لقطة واطبعيها للمسرح.'],
]);
room('wardrobe',[
  ['rail',5,1,'On the rail','على العلّاقة','Open a rail and turn a hanger to see the fabric.','افتحي حامل الملابس وأديري علّاقة لرؤية القماش.'],
  ['layers',5,2,'Layer by layer','طبقة فوق طبقة','Try two colors together on the runway.','جرّبي لونين معًا على منصّة العرض.'],
  ['look',5,2,'A favorite look','إطلالة مفضّلة','Keep a look on the mannequin and hang the other pieces back.','احفظي إطلالة على الدمية وأعيدي باقي القطع.'],
]);
room('braids',[
  ['weave',3,2,'Three strands','ثلاث خصل','Cross each outer strand over the middle one in turn.','مرّري الخصلة الخارجية فوق الوسطى بالتناوب.'],
  ['scarf',5,2,'A little clasp','مشبك صغير','Drape the scarf and choose a clasp.','لفّي الوشاح واختاري مشبكًا.'],
  ['sketch',5,3,'My style sketch','رسمتي','Keep a sketch and open it again to try another style.','احفظي رسمة وافتحيها ثانية لتجربة أسلوب آخر.'],
]);
room('suite',[
  ['bed',4,1,'Under the canopy','تحت المظلّة','Choose a quilt color, then open the bedside planner and replay your day.','اختاري لون اللحاف ثم افتحي مفكرة السرير وشاهدي يومكِ.','bed'],
  ['nook',5,2,'A window of my own','نافذتي الخاصة','Move the chair and choose a color for your window nook.','حرّكي الكرسي واختاري لونًا لركن النافذة.','alcove'],
  ['tap',7,1,'Rosewater tap','صنبور الورد','Turn on the vanity tap. Watch the basin and close it again.','افتحي صنبور المغسلة وراقبي الحوض ثم أغلقيه.','vanity'],
]);
room('nursery',[
  ['mobile',4,1,'Over the cot','فوق المهد','Spin the mobile above the kitten’s bed.','أديري اللعبة المعلّقة فوق سرير القطة.'],
  ['flap',7,2,'A tiny door','باب صغير','Open the cat flap and help your kitten reach the cot.','افتحي باب القطة وساعديها على الوصول إلى المهد.'],
  ['quilt',7,2,'One more tuck','ليلة هادئة','Choose a quilt and tuck Coco in.','اختاري لحافًا وغطّي كوكو.'],
]);
room('swing',[
  ['awning',4,1,'A little shade','بعض الظل','Roll the awning over the swing.','افردي المظلّة فوق الأرجوحة.'],
  ['pause',4,1,'Above the fountain','فوق النافورة','Sit on the swing and look across the court.','اجلسي على الأرجوحة وتأمّلي الفناء.'],
  ['view',3,2,'A rooftop postcard','بطاقة من السطح','Frame the fountain from the pavilion and take a postcard.','ضعي النافورة في الإطار والتقطي صورة للبطاقة.'],
]);
room('bridge',[
  ['below',6,1,'Beneath the glass','تحت الزجاج','Look down through the viewing strip between the towers.','انظري عبر الشريط الزجاجي بين البرجين.'],
  ['railglow',3,1,'Along the rail','على طول السور','Tap a tile and follow its light along the rail.','المسي بلاطة وتتبّعي ضوءها على السور.'],
  ['echo',6,2,'Petal echoes','صدى البتلات','Visit the tiles again after earning a new petal.','عودي إلى البلاط بعد الحصول على بتلة جديدة.'],
]);
room('telescope',[
  ['dome',6,1,'Open the dome','افتحي القبّة','Open the roof and look through the telescope.','افتحي السقف وانظري عبر التلسكوب.'],
  ['stars',6,3,'A bow of stars','فيونكة من النجوم','Aim at three stars to draw a bow across the sky.','وجّهي التلسكوب إلى ثلاث نجمات لرسم فيونكة في السماء.'],
  ['ring',6,3,'A missing star','النجمة المفقودة','Bring the glass star from the grotto to the telescope ring.','أحضري نجمة المغارة الزجاجية إلى حلقة التلسكوب.'],
]);
room('clock',[
  ['sun',6,1,'Turn the sun','أديري الشمس','Turn a gear and watch the tiny sun move.','أديري ترسًا وراقبي حركة الشمس الصغيرة.'],
  ['evening',4,2,'Evening for a moment','مساء للحظة','Preview the hall at dusk without changing the valley clock.','شاهدي البهو عند الغروب دون تغيير ساعة الوادي.'],
  ['mini',6,2,'A house inside a house','بيت داخل بيت','Open the miniature house and look for a little chair.','افتحي البيت المصغّر وابحثي عن كرسي صغير.'],
]);
room('lanterns',[
  ['gardenlight',3,1,'Plant a light','ازرعي ضوءًا','Pick a pot and give a lantern a petal color.','اختاري أصيصًا ولوّني فانوسًا بلون بتلة.'],
  ['turn',4,2,'A pattern in light','نقوش من الضوء','Turn two shades to change the pattern.','أديري غطاءي فانوسين لتغيير النقش.'],
  ['lawn',2,3,'A view from the lawn','من الحديقة','Rehearse the lantern show and see it from the lawn.','جرّبي عرض الفوانيس وشاهديه من الحديقة.'],
]);
room('sundial',[
  ['shadow',6,1,'Follow the shadow','اتبعي الظل','Slide the marker along the shadow.','حرّكي المؤشّر على امتداد الظل.'],
  ['drawer',6,2,'The sealed drawer','الدرج المختوم','Line up the marker and look for a drawer under the dial.','اضبطي المؤشّر وابحثي عن درج تحت المزولة.'],
  ['model',0,2,'Sunlight in the rain','شمس تحت المطر','Try the little model when clouds hide the sun.','جرّبي النموذج الصغير حين تحجب الغيوم الشمس.'],
]);
room('dream',[
  ['garden-mat',3,1,'Fifteen paper ideas','خمس عشرة فكرة ورقية','Pull out the mat and choose a butterfly from the sketchbook.','اسحبي الحصيرة واختاري فراشة من دفتر الرسم.'],
  ['garden-cut',3,2,'Three little snips','ثلاث قصّات صغيرة','Cut the three dots in order and place a flower in a square.','قصّي النقاط الثلاث بالترتيب وضعي زهرة في مربّع.'],
  ['garden-print',5,3,'A picture upstairs','لوحة في الطابق العلوي','Layer two cutouts, frame a copy and hang it above your desk in the suite.','رتّبي قصاصتين وضعي نسخة في إطار وعلّقيها فوق مكتبكِ في الجناح.'],
]);
room('calm',[
  ['tank-pearl',6,2,'Pearl in the shell','لؤلؤة في الصدفة','Follow one fish and match its color with the lamp.','تابعي سمكة وطابقي لون المصباح مع لونها.'],
  ['tank-hour',4,1,'A little time','قليل من الوقت','Open the blinds and turn the sand timer beside the tank.','افتحي الستائر واقلبي الساعة الرملية بجوار الحوض.'],
  ['tank-leaf',4,2,'Leaf above water','ورقة فوق الماء','Feed the fish, set the rain and follow the leaf for as long as you like.','أطعمي الأسماك واضبطي المطر وتابعي الورقة كما تحبين.'],
]);
// Additional drawer entries leave the three featured story cards in place.
for(const [subject,id,en,ar,focus,hint] of [
  [0,'quarters','Three pink quarters','ثلاثة أرباع وردية','Choose Fractions on the subject wheel. Turn three equal parts of a circle pink.','اختاري الكسور على عجلة المواد ولوّني ثلاثة أجزاء متساوية من دائرة بالوردي.'],
  [1,'pollen','A bee on a mission','نحلة في مهمة','Choose Plants on the subject wheel. Carry pollen from one paper flower to another.','اختاري النباتات على عجلة المواد وانقلي حبوب اللقاح من زهرة ورقية إلى أخرى.'],
  [2,'spring','From spring to sea','من النبع إلى البحر','Choose Geography on the subject wheel. Trace the little boat’s journey downstream.','اختاري الجغرافيا على عجلة المواد وتتبّعي رحلة القارب الصغير مع مجرى النهر.'],
]){
  cards.push({id:'house-'+id,room:'library',target:'subjects',subject,theme:0,seconds:120,title:[en,ar],focus:[focus,hint]});
}
export const activities=cards;
