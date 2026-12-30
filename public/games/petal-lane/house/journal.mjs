import {turnSubject} from './subject-plan.mjs';
import {bookmarkPanel} from './bookmark-panel.mjs';
import {featured,reachedBookmark,linkedActivity} from './reading-plan.mjs';
import {ideasPanel} from './reading-panel.mjs';
import {suitePanel} from './suite-panel.mjs';
import {openRoutine} from './routine.mjs';
import {routinePanel} from './routine-panel.mjs';
import {cookingVisit} from './cooking-visit.mjs';
import {hostPanel,hostLabel} from './host-panel.mjs';
import {roomAt,byRoom} from './floorplan.mjs';
import {welcomePanel,galleryPanel} from './gallery-panel.mjs';
import {gatePanel} from './gate-panel.mjs';
import {directoryPanel} from './directory-panel.mjs';
import {directoryView} from './directory-plan.mjs';
import {nurseryPanel} from './nursery-panel.mjs';
import {names,festiveSpots,nextBow} from './festive-plan.mjs';
import {festivePanel} from './festive-panel.mjs';
import {outings,labels,audience,delivery} from './outings-plan.mjs';
import {outingsPanel} from './outings-panel.mjs';
import {creativeTitles,creativeSpots,within} from './creative-plan.mjs';
import {creativePanel} from './creative-panel.mjs';
import {stopReading} from './talks-panel.mjs';
import {inWinter,winterSpots} from './winter-plan.mjs';
import {winterPanel} from './winter-panel.mjs';
import {grottoPages,grottoPanel,bedside} from './grotto-panel.mjs';
import {inGrotto} from './grotto-plan.mjs';
import {constellationPanel,constellationProgress} from './constellation.mjs';
import {passagePanel} from './passage-panel.mjs';
import {secretSpots,passageView} from './secret-plan.mjs';
import {salonPanel} from './salon-panel.mjs';
import {salonView,inSalon} from './salon-plan.mjs';
import {postPanel,mailView} from './post-panel.mjs';
import {inOffice} from './post-plan.mjs';
import {archivePanel} from './archive-panel.mjs';
import {archiveView} from './letters.mjs';
import {courtPanel} from './court-panel.mjs';
import {libraryPanel} from './library-panel.mjs';
import {pantryPanel} from './pantry-panel.mjs';
import {newBatch,cook,canPull} from './breakfast.mjs';
import {breakfastPanel} from './breakfast-panel.mjs';
import {guestPages,guestPanel} from './guest-panel.mjs';
import {studyPanel} from './study-panel.mjs';
import {comfortPanel} from './soundscape.mjs';
import {seasonalView,seasonalPanel} from './season-letters.mjs';
import {forecasts} from './weather-plan.mjs';
import {pavilionPages} from './pavilion.mjs';
import {pavilionPanel,postcard} from './pavilion-panel.mjs';
import {servingPanel,serviceTitle,startDraft} from './serving-panel.mjs';
import {tables} from './placement.mjs';
import {roseStrip,rosePanel} from './petal-panel.mjs';
import {petalMask} from './petals.mjs';
import {nearestPot} from './lantern-show.mjs';
import {roofPanel,roofPages} from './roof-panel.mjs';
import {houseGuide} from './guidance.mjs?rev=3';
import {levels,spots} from './layout.mjs';
import {schoolRound,supplies,near} from './journey.mjs';
export function journal(p,book,car,controls,plan,root=document) {
  const $=id=>root.getElementById(id);
  const localeRoot=root.host?$('shell'):document.documentElement;
  const guideTo=houseGuide(plan);
  const {data}=book,editor={pot:0};
  const card=$('card'),page=$('page');
  editor.frame=element('div','',card);
  editor.frame.id='photoFrame';editor.frame.hidden=true;
  let step='',round,notes='',trail='',tour=false,saveIssue=false;
  let suggestion=null;
  let guide='';
  function clearRoute(){
    trail='';tour=false;suggestion=null;guide='';controls.guideKitten(false);promptUntil=0;
  }
  let promptUntil=0,tip='',courtOnly=false;
  const en=()=>data.lang==='en';
  const tr=(e,a)=>en()?e:a;
  const title=id=>Object.hasOwn(names,id)?tr(...names[id]):Object.hasOwn(labels,id)?tr(...labels[id]):Object.hasOwn(creativeTitles,id)?tr(...creativeTitles[id]):({
    vanity:tr('Rosewater vanity','مغسلة الورد'),alcove:tr('My window nook','ركن نافذتي'),
    dream:tr(byRoom.dream.en,byRoom.dream.ar),calm:tr(byRoom.calm.en,byRoom.calm.ar),
    gate:tr('Rose Walk','طريق الورد'),
    nursery:tr('Coco’s Nursery','غرفة كوكو'),
    winter:tr('Winter Garden','الحديقة الشتوية'),sill:tr('Bedroom windowsill','نافذة غرفة النوم'),
    grotto:tr('Moonlit Grotto','مغارة القمر'),
    storyShelf:tr('Library shelf','رف المكتبة'),vaultShelf:tr('Archive shelf','رف الأرشيف'),musicBox:tr('Bridge music box','صندوق موسيقى الجسر'),
    salon:tr('Confidence Salon','صالون الثقة'),pins:tr('Courage board','لوحة الشجاعة'),
    post:tr('Friend Post Office','بريد الأصدقاء'),mailbox:tr('My mailbox','صندوق بريدي'),
    clock:tr('Clock Room','غرفة الساعة'),
    sundial:tr('Sundial Court','فناء المزولة'),
    archive:tr('Lost Letters','الرسائل المفقودة'),
    library:tr('Story Library','مكتبة القصص'),subjects:tr('Subject wheel','عجلة المواد'),
    pantry:tr('China cupboard','خزانة الأواني'),
    swing:tr('Rose swing','أرجوحة الورد'),garden:tr('Garden exit','مخرج الحديقة'),bridge:tr('Skybridge','جسر السماء'),lanterns:tr('Lantern garden','حديقة الفوانيس'),
    bed:tr('Canopy bed','السرير الملكي'),desk:tr('Invitation','الدعوة'),guest:tr('Pet the kitten','لاعبي القطة'),suite:tr('My desk','مكتبي'),
    school:tr('Violet schoolbag','الحقيبة البنفسجية'),telescope:tr('Telescope','التلسكوب'),
    lift:tr('East lift','المصعد الشرقي'),fountain:tr('Rose fountain','نافورة الورد'),
  })[id]||serviceTitle(id,tr)||'';
  const floor=f=>levels[f+1][en()?1:2];
  function msg(s,duration=4200,onlyInCourt=false){
    courtOnly=onlyInCourt;tip=s;promptUntil=performance.now()+duration;
  }
  function save(){saveIssue=!book.save()}
  function locale(){
    const lang=data.lang;
    localeRoot.lang=lang;
    localeRoot.dir=en()?'ltr':'rtl';
    $('brand').textContent=tr('Maryam House','بيت مريم');
    $('lang').textContent=$('translate').textContent=tr('ع','EN');
    for(const [id,txt] of Object.entries({
      guide:tr('House guide','دليل البيت'),eyes:tr('Switch camera','تبديل الكاميرا'),
      center:tr('Level the camera','إعادة الكاميرا إلى مستواها'),
      close:tr('Close','إغلاق'),lang:tr('العربية','English'),translate:tr('العربية','English'),
      view:tr('Maryam House','بيت مريم'),
    })){
      $(id).title=txt;$(id).setAttribute('aria-label',txt);
    }
  }
  function changeLanguage(){
    data.lang=tr('ar','en');save();locale();
    if(step)draw();else msg(tr('English','العربية'),1400);
  }
  let stopVisit,opener,rendered='';
  const fields='button,input,select,textarea,a[href]';
  function restoreFocus(){
    // The HUD can still be hidden by the previous animation frame.
    $('hud').classList.remove('reading');
    const target=opener;
    opener=null;
    if(target?.isConnected&&!target.disabled&&!target.hidden)target.focus({preventScroll:true});
    if(!target||root.activeElement!==target)$('view').focus({preventScroll:true});
  }
  function leave(){
    editor.roomView?.program?.stopScreen?.();
    if(step==='cookbook'){
      controls.audio.start();
      stopVisit?.();stopVisit=null;page.replaceChildren();card.classList.remove('cookbook');
    }
    controls.audio.hush();
    stopReading(editor.roomView);
    if(step==='loft')save();
    editor.season=null;editor.directory=null;editor.roomView=null;editor.passage=null;editor.salon=null;editor.mail=null;editor.batch=null;editor.shutter=false;editor.photo=null;editor.frame.replaceChildren();
    if(step===suggestion?.target)suggestion=null;
    editor.reader=null;editor.ideas=null;editor.section=null;
    editor.gallery=editor.welcome=editor.routine=null;
    step=rendered='';editor.draft=null;notes='';card.close();restoreFocus();
  }
  function show(id){
    const savedWalk=id==='savedIdeas';
    if(savedWalk)id='ideas';
    const atWheel=id==='subjects';
    if(atWheel)id='library';
    controls.stop();
    editor.routine=id==='routine'?openRoutine(data.routine,step):null;
    if(id==='cookbook')controls.audio.pause();
    editor.gallery=['dream','calm','printWall'].includes(id)?{id}:null;
    editor.welcome=id==='welcome'?{draft:{...data.welcome},page:data.welcome?3:0}:null;
    if(id==='comfort')editor.hint='';
    else controls.audio.hush();
    editor.host=id==='maryam'?{id:controls.host.place.id,note:!controls.host.near}:null;
    editor.season=id==='seasons'?seasonalView(data.season):null;
    editor.directory=id==='directory'?directoryView(data):null;
    editor.roomView=id==='vanity'||id==='alcove'?{decor:true,view:id==='vanity'?'basin':'layout'}:id==='gate'?{gate:true,id,view:'gate'}:id==='nursery'?{nursery:true,id,view:'crib'}:Object.hasOwn(festiveSpots,id)||id==='recipe'?{festive:true,id,view:'room'}
      :Object.hasOwn(outings,id)?{outing:true,view:'room'}
      :Object.hasOwn(winterSpots,id)?{view:'bench',rain:controls.rain}
      :Object.hasOwn(creativeSpots,id)?{view:'room',creative:true}:null;
    editor.aimGlass=null;editor.pickStar=null;editor.wrongStar=false;
    editor.passage=Object.hasOwn(secretSpots,id)?passageView():null;
    editor.salon=id==='salon'||id==='pins'?salonView():null;
    editor.mail=id==='post'||id==='mailbox'?mailView():null;
    editor.dial=id==='sundial'?{open:false,model:false}:null;
    editor.archive=id==='archive'?archiveView(data.archive):null;
    editor.court=id==='fountain'?{detail:'court',ready:false}:null;
    editor.reader=id==='library'?(atWheel?{lesson:{}}:{}):null;
    editor.ideas=id==='ideas'?{savedWalk,room:roomAt(p)?.id||'desk'}:null;
    editor.batch=id==='breakfast'?newBatch():null;
    editor.drawer=editor.door=editor.blocked=false;
    editor.detail=id==='pantry'?'bay':'desk';
    editor.draft=startDraft(data.items,id);
    step=id;notes='';
    if(!card.open){
      const active=root.activeElement;
      opener=$('hud').contains(active)?active:$('view');
      card.showModal();
    }
    draw();
    if(id==='guide'||id==='rose'){
      card.scrollTop=0;
      page.querySelector(id==='guide'?'.rose-strip':'.petal-picker [aria-pressed=true]').focus({preventScroll:true});
    }
  }
  function select(id,guided=false,reading=null,escort=''){
    const stepBefore=step;
    guide=escort;controls.guideKitten(guide==='kitten');
    trail=id;tour=guided;leave();
    const activity=linkedActivity(reading);
    suggestion=activity?{...reading,focus:activity.focus}:reading;
    promptUntil=0;
    if(id&&guide!=='ribbon'){
      const cue=guideTo(p,id,near(p),tr);
      controls.audio.speak([title(id),cue.headline,cue.hint].join('. '));
    }
    if(id&&plan.passage.passable&&((stepBefore==='vaultShelf'&&id==='library')||(stepBefore==='storyShelf'&&id==='archive'))){
      msg(tr('Through the stars and along the pink runner.','مرّي بين النجمات واتبعي السجادة الوردية.'));
    }
  }
  function element(tag,text,parent=page,cls=''){
    const el=document.createElement(tag);
    el.textContent=text;if(cls)el.className=cls;parent.append(el);return el;
  }
  function button(name,fn,parent=page,cls=''){
    const b=element('button',name,parent,cls);
    b.onclick=fn;return b;
  }
  function draw() {
    if(editor.roomView?.program?.stopScreen)return;
    const previous=root.activeElement,entering=rendered!==step;
    const focus=Array.from(page.querySelectorAll(fields)).indexOf(previous);
    const scroll=card.scrollTop;
    rendered=step;
    page.replaceChildren();
    const table=Object.hasOwn(tables,step),pavilion=pavilionPages.includes(step);
    editor.frame.hidden=step!=='postcard'&&step!=='print';
    editor.frame.replaceChildren();
    if(step==='print'){
      const img=element('img','',editor.frame);
      img.src=editor.photo;img.alt=tr('Fountain postcard','بطاقة النافورة');
    }else{editor.shutter=step==='postcard'&&editor.shutter;editor.photo=null}

    card.classList.toggle('cookbook',step==='cookbook');
    card.classList.toggle('rooftop',step==='seasons'||step==='service'||step==='maryam'||!!editor.directory||!!editor.roomView||grottoPages.includes(step)||!!editor.passage||!!editor.salon||!!editor.mail||step==='rose'||step==='constellation'||step==='archive'||step==='fountain'||step==='library'||step==='pantry'||step==='breakfast'||step==='tools'||step==='inspect'||pavilion||table||roofPages.includes(step));
    if(editor.gallery)card.classList.add('rooftop');
    card.classList.toggle('study',step==='rose'||roofPages.includes(step)||['school','pack','won','bed','routine'].includes(step));
    $('chapter').textContent=step==='pack'||step==='school'?tr('School Studio','مرسم المدرسة'):tr('Maryam House','بيت مريم');
    const h=(e,a)=>{element('h1',tr(e,a)).id='heading'};
    const line=(e,a)=>element('p',tr(e,a));
    const grid=()=>element('div','',page,'grid');
    const primary=(e,a,fn)=>button(tr(e,a),fn,page,'primary');
    const explain=(e,a)=>element('p',tr(e,a),page,'note').setAttribute('role','status');
    const desk=data.charm==='suite',held=data.charm==='held',roof=data.charm==='roof';
    const finish=guided=>{
      if(!round.zip(guided)){notes='needs';draw();return}
      save();show('won');
    };
    if(step==='cookbook'){
      stopVisit?.();
      stopVisit=cookingVisit({lang:data.lang,page,tr,leave,button,element,retry:draw});
    }else if(step==='service'){
      h('Service arch','قوس التقديم');
      line('Tap the covered cake to open the recipe book. Come back here when you finish.','المسِي الكعكة تحت الغطاء لفتح دفتر الوصفات ثم عودي إلى هنا بعد الانتهاء.');
      if(data.items.tray.held)line('Your tray stays in your hands.','ستبقى الصينية في يديكِ.');
      primary('Open cooking game','افتحي لعبة الطبخ',()=>show('cookbook'));
      button(tr('Find the island','اعثري على طاولة المطبخ'),()=>select('kitchen'));
      button(tr('Keep walking','تابعي السير'),leave);
    }else if(editor.gallery){
      galleryPanel({v:editor.gallery,data,h,line,tr,button,grid,primary,save,draw,select,leave});
    }else if(editor.welcome){
      welcomePanel({v:editor.welcome,data,h,line,tr,button,primary,save,draw,select,show,adopted:controls.adopted,clear:clearRoute});
    }else if(step==='maryam'){
      hostPanel({v:editor.host,h,line,primary,button,tr,select,draw,leave,ring(){
        controls.host.ring();controls.bell();
      }});
      button(tr('Plan my visit','خطّطي لزيارتي'),()=>show('welcome'));
    }else if(editor.directory){
      directoryPanel({v:editor.directory,data,title,h,tr,line,grid,primary,button,element,page,draw,select,leave});
    }else if(editor.routine){
      routinePanel({v:editor.routine,data,h,tr,explain,button,grid,primary,element,save,draw,show});
    }else if(editor.roomView?.decor){
      suitePanel({v:editor.roomView,data,h,tr,line,button,grid,primary,draw,save,leave,select,show});
    }else if(editor.roomView?.gate){
      gatePanel({v:editor.roomView,s:data.gate,h,tr,line,primary,grid,button,explain,save,draw,controls,leave});
    }else if(editor.roomView?.nursery){
      nurseryPanel({v:editor.roomView,s:data.nursery,controls,h,tr,line,button,primary,grid,select,explain,save,draw});
    }else if(editor.roomView?.festive){
      festivePanel({step,data,v:editor.roomView,tr,h,line,grid,button,primary,explain,save,draw,select,show,leave,page,element,controls});
    }else if(editor.roomView?.outing){
      outingsPanel({step,data,title,v:editor.roomView,tr,h,line,grid,button,primary,explain,save,draw,select,leave,page,element,controls});
    }else if(editor.roomView?.creative){
      creativePanel({step,data,v:editor.roomView,tr,h,line,grid,button,primary,explain,save,draw,select,leave,page,element,controls});
    }else if(editor.roomView){
      winterPanel({step,data,v:editor.roomView,tr,h,line,grid,button,primary,explain,save,draw,select,leave});
    }else if(grottoPages.includes(step)){
      grottoPanel({step,data,editor,tr,h,line,grid,button,primary,explain,save,draw,show,select,leave});
    }else if(editor.passage){
      passagePanel({data,title,element,page,id:step,v:editor.passage,s:data.passage,ring:controls.ring,tr,h,line,button,primary,grid,explain,save,draw,leave,select});
    }else if(editor.salon){
      salonPanel({p,v:editor.salon,s:data.salon,atBoard:step==='pins',h,line,grid,tr,button,primary,explain,save,draw,leave,select});
    }else if(editor.mail){
      postPanel({v:editor.mail,step,data,tr,h,primary,line,grid,button,explain,save,draw,select,leave});
    }else if(step==='rose'){
      rosePanel({data,tr,h,element,page,button,show,select,editor,draw});
    }else if(step==='archive'){
      archivePanel({v:editor.archive,data:data.archive,passage:data.passage,select,tr,h,primary,line,grid,button,explain,save,draw,leave});
    }else if(step==='library'){
      libraryPanel({data,title,element,page,reader:editor.reader,flowers:data.bookmarks,passage:data.passage,tr,h,line,button,grid,primary,save,draw,select});
    }else if(step==='pantry'){
      pantryPanel({p,data,editor,h,line,grid,tr,button,primary,explain,save,draw,leave});
    }else if(step==='breakfast'){
      breakfastPanel({data,b:editor.batch,p,h,explain,line,tr,button,primary,grid,save,draw,show});
    }else if(guestPages.includes(step)){
      guestPanel({book,step,editor,tr,h,grid,button,primary,line,explain,show,changed(){
        clearRoute();round=null;
        save();show('guests');
      }});
    }else if(pavilion){
      pavilionPanel({step,editor,page,data,tr,button,element,h,grid,primary,show,leave,save,draw,controls,select});
    }else if(table||step==='inspect'||step==='belongings'||step==='returnItem'){
      servingPanel({step,editor,items:data.items,page,title,tr,button,element,grid,show,leave,save,draw,select});
    } else if(step==='ideas'){
      const ctx={data,h,tr,button,element,page,draw,select,show,save,primary,title,line,grid};
      if(editor.ideas.savedWalk)bookmarkPanel(ctx,editor.ideas,()=>show('guide'));
      else ideasPanel(ctx,editor.ideas);
    } else if(step==='guide'){
      h('Where shall we go?','نروح فين؟');
      roseStrip({page,data,tr,button,element,show});
      button(data.theatre.torn?tr('Maryam’s videos · Find my seat','فيديوهات مريم · أرشديني إلى مقعدي'):
        tr('Maryam’s videos · Find the ticket booth','فيديوهات مريم · أرشديني إلى شبّاك التذاكر'),
        ()=>select(data.theatre.torn?'theatre':'tickets'),page,'cinema-start');
      const here=roomAt(p);
      if(here&&featured(here.id).length){
        button(tr('Ideas here','أفكار هنا')+' · '+here[data.lang],()=>show('ideas'),page,'local-ideas');
      }
      if(data.reading.length)button(tr('Saved ideas','أفكاري المحفوظة')+' · '+data.reading.length,()=>show('savedIdeas'));
      button(tr('Plan my visit','خطّطي لزيارتي'),()=>show('welcome'));
      line('Move with WASD, arrows or the stick. Tap left or right to turn a little. Hold forward and steer to follow a curve. The camera follows behind you. Drag or use Q and R to turn in place. E interacts. M opens the guide. C switches views. F levels the camera.','تحرّكي بالأسهم أو عصا التحكم. اضغطي يمينًا أو يسارًا ضغطة قصيرة للالتفات قليلًا. اضغطي باستمرار على سهم الأمام ووجّهي حركتكِ يمينًا أو يسارًا للسير في منحنى. تبقى الكاميرا خلفكِ. اسحبي أو استخدمي Q وR للالتفاف في مكانكِ. اضغطي E للتفاعل وM للدليل وC لتغيير المنظور وF لإعادة الكاميرا إلى مستواها.');
      explain(trail?('Heading to '+title(trail)):'The bag is upstairs on the left. Find the brass lift behind the right staircase.',
        trail?('الوجهة هي '+title(trail)):'الحقيبة في الأعلى على اليسار. المصعد النحاسي خلف السلم الأيمن.');
      line('Pick a stop below. Tap Face path to turn toward the next stretch, then walk forward. Match the sign number on the floor. Tap Open when you arrive.',
        'اختاري وجهتكِ أدناه. اضغطي على «اتّجهي للمسار» للالتفات نحو الطريق ثم تقدّمي. ابحثي عن الرقم على اللوحة الأرضية، واضغطي على «افتحي» عند الوصول.');
      const actions=grid();
      if(data.cafe.carry)primary('Deliver to '+title(delivery(data.cafe)),'التوصيل إلى '+title(delivery(data.cafe)),()=>select(delivery(data.cafe)));
      button(tr('Tray & flowers','الصينية والورد'),()=>show('belongings'),actions);
      button(tr('Guest saves','ملفات الضيفات'),()=>show('guests'),actions);
      const destination=controls.host.place.id;
      button(tr('Find Maryam','اعثري على مريم')+' · '+hostLabel(destination,tr),()=>select(destination));
      const effects=button(tr('Lighter effects','مؤثرات أخف')+' · '+(data.lightEffects?tr('On','مفعّلة'):tr('Off','متوقفة')),()=>{
        data.lightEffects=!data.lightEffects;save();draw();
      });
      effects.setAttribute('aria-pressed',String(data.lightEffects));
      if(suggestion)line(...suggestion.focus);
      button(tr('Find the card drawer','ابحثي عن درج البطاقات'),()=>select('library'));
      button(tr('Sound and motion','الصوت والحركة'),()=>show('comfort'));
      const ix=forecasts.findIndex(([key])=>key===controls.forecast);
      button(tr('Weather','الطقس')+' · '+tr(...forecasts[ix].slice(1)),()=>{
        controls.forecast=forecasts[(ix+1)%forecasts.length][0];draw();
      });
      const g=grid();
      for(const id of ['desk','school','dream','calm','post','mailbox','salon','pins','guest','nursery','gate','suite','alcove','vanity','telescope','fountain','bridge','lanterns','sundial','clock','swing','pantry','service','library','subjects','archive','grotto','bed','musicBox','ballroom','wardrobe','braids',...(nextBow(data.ball.bows)<0?[]:['seal'+nextBow(data.ball.bows)]),...Object.keys(outings),...Object.keys(winterSpots),...Object.keys(creativeSpots),...(data.passage.found?['storyShelf','vaultShelf']:[]),...Object.keys(tables)]){
        if(id==='guest'&&controls.friend.following){
          button(title(id),()=>show('guest'),g);continue;
        }
        const label=levels[spots[id][0]+1][0];
        button(label+' · '+title(id),()=>select(id),g,trail===id?'chosen':'');
      }
      if(plan.connected)button(tr('Walk back to the valley','العودة مشيًا للوادي'),()=>select('garden'));
      if(data.charm)line('✿ School petal · Charm '+(held?'in hand':roof?'on the roof':'in my suite'),
        '✿ بتلة المدرسة · التعليقة '+(held?'معي':roof?'على السطح':'في جناحي'));
      if(trail)button(tr('Stop guiding me','أوقفي الإرشاد'),()=>select(''));
    } else if(step==='comfort'){
      comfortPanel({audio:controls.audio,data,tr,h,button,explain,save,draw,show,editor,systemStill:controls.systemStill});
    } else if(step==='seasons'){
      seasonalPanel({data:data.season,v:editor.season,tr,button,grid,h,element,explain,primary,draw,show,save});
    } else if(step==='desk'){
      h('A letter from Maryam','رسالة من مريم');
      line('Welcome! I left a violet bag on the desk upstairs. Can you help me get ready for drawing class?','أهلاً بيكي! سبت شنطة بنفسجية على المكتب فوق. تساعديني أجهّز حاجتي لحصة الرسم؟');
      primary('Show me around','ورّيني البيت',()=>select('school',true));
      button(tr('Plan my visit','خطّطي لزيارتي'),()=>show('welcome'));
      button(tr('Unroll the directory','افتحي خريطة الطوابق'),()=>show('directory'));
      button(controls.host.near?tr('Talk to Maryam','تحدّثي مع مريم'):tr('Read Maryam’s note','اقرئي ملاحظة مريم'),()=>show('maryam'));
      button(tr('Seasonal letters','رسائل الفصول'),()=>show('seasons'));
      button(tr('Pick a room for me','اختاري لي غرفة'),()=>select(data.charm?'telescope':'school'));
      button(tr('I’ll explore','هستكشف بنفسي'),()=>select(''));
      button(data.lamp?tr('Switch off the lamp','أطفئي المصباح'):tr('Light the lamp','أضيئي المصباح'),()=>{
        data.lamp=!data.lamp;save();draw();
      });
    } else if(step==='lift'){
      h('Which floor?','أي طابق؟');
      const destination=trail&&spots[trail][0]!==p.floor?spots[trail][0]:null;
      if(destination!==null){
        const stop=levels[destination+1][0]+' · '+floor(destination);
        explain('For '+title(trail)+', choose '+stop,'للوصول إلى '+title(trail)+'، اختاري '+stop);
      }
      for(let f=3;f>=-1;f--){
        const b=button(levels[f+1][0]+' · '+floor(f),()=>{if(car.go(f))leave()},page,
          f===(destination??p.floor)?'chosen':'');
        b.disabled=f===p.floor;
      }
    } else if(step==='tools'){
      studyPanel({p,editor,study:data.study,tr,h,line,grid,button,primary,save,draw,show,explain});
    } else if(step==='school'){
      h('What would you check first?','إيه أول حاجة هتبصّي عليها؟');
      line('Tomorrow is drawing day. Let’s pack just what you’ll use.','بكرة عندك رسم. نختار بس الأدوات اللي هنستخدمها.');
      button(tr('The timetable','جدول الحصص'),()=>show('pack'));
      button(tr('A friend’s bag','شنطة صاحبتي'),()=>{notes='friend';draw()});
      button(tr('Every drawer','كل الأدراج'),()=>{notes='drawer';draw()});
      if(notes==='friend')explain('She might have a different class. Look at your own timetable.','يمكن حصتها مختلفة. بصّي على جدولك.');
      if(notes==='drawer')explain('That’s a lot to carry. Let’s pick one lesson.','ده كتير على الشنطة. نختار حصة واحدة الأول.');
      button(tr('Skip to packing','ابدئي التجهيز'),()=>show('pack'));
      button(tr('Use the study desk','استخدمي مكتب المذاكرة'),()=>show('tools'));
    } else if(step==='pack'){
      h('Pack the violet bag','جهّزي الشنطة');
      line('✎ Tomorrow · Drawing','✎ بكرة · رسم');
      const names=tr(['Sketchbook','Pencil','Eraser','Ruler','History book'],['كراسة رسم','قلم رصاص','أستيكة','مسطرة','كتاب التاريخ']);
      const g=grid();
      supplies.forEach((id,i)=>{
        const inside=round.packed.includes(id);
        const b=button((inside?'✓ ':'')+names[i],()=>{
          notes=round.toggle(id)?'':'later';draw();
        },g,inside?'chosen':'');
        b.setAttribute('aria-pressed',inside);
      });
      button(tr('Undo','تراجع'),()=>{round.packed.pop();notes='';draw()},g);
      if(notes==='later')explain('Save the history book for another day.','خلي كتاب التاريخ ليوم تاني.');
      else if(notes==='needs'||notes==='hint')explain('A sketchbook, a pencil and an eraser. Take a ruler if you like.','كراسة رسم وقلم رصاص وأستيكة. المسطرة لو حبيتي.');
      else if(round.ready())explain('All set! The ruler is optional.','جاهزة! المسطرة اختيارية.');
      primary('Zip the bag','اقفلي الشنطة',()=>finish(false));
      const help=grid();
      button(tr('Hint','تلميح'),()=>{notes='hint';draw()},help);
      button(tr('Pack with me','جهّزيها معايا'),()=>finish(true),help);
    } else if(step==='won'){
      h('Ready for drawing!','جاهزة للرسم!');
      line('✿ The School petal is glowing in the hall.','✿ بتلة المدرسة منوّرة في البهو.');
      line(desk?'Your heart charm is on your suite desk. Take the east lift to floor 2.':held?'Your charm is with you.':'Your charm is by the telescope.',
        desk?'تعليقة القلب على مكتب جناحك. خدي المصعد الشرقي للطابق الثاني.':held?'تعليقة القلب معاكِ.':'تعليقة القلب عند التلسكوب.');
      primary('Keep exploring','كمّلي الاستكشاف',()=>select(tour?(desk?'suite':'telescope'):'',tour));
      button(tr('Leave a task for tomorrow','اختاري مهمّة للغد'),()=>show('tools'));
      button(tr('Pack again','لعبيها تاني'),()=>{round=schoolRound(data);show('school')});
    } else if(step==='bed'){
      h('Choose your quilt','اختاري لون اللحاف');
      line('Your lamps and cushions will match.','الأباجورات والمخدات هتاخد نفس اللون.');
      const g=grid();
      tr(['Rose','Lilac','Mint','Apricot'],['وردي','ليلكي','نعناعي','مشمشي']).forEach((name,i)=>{
        const b=button(name,()=>{data.bedding=i;save();draw()},g,data.bedding===i?'chosen':'');
        b.setAttribute('aria-pressed',data.bedding===i);
        b.style.borderBottom='6px solid '+['#ed87aa','#b79ae6','#61bba9','#e9aa68'][i];
      });
      button(tr('Bedside planner','مفكرة السرير'),()=>show('routine'));
      button(tr('Arrange the window nook','رتّبي ركن النافذة'),()=>select('alcove'));
      button(tr('Find the vanity','اعثري على المغسلة'),()=>select('vanity'));
      bedside({s:data.grotto,tr,line,button,show,save,draw});
      primary('Done','تم',leave);
    } else if(step==='constellation'){
      h('Constellation lamp','مصباح الكوكبة');
      constellationPanel({data,tr,line,button,grid,explain,save,draw,select});
      button(tr('Back to my desk','العودة إلى مكتبي'),()=>show('suite'));
    } else if(step==='suite'){
      h('My keepsake tray','صينية الذكريات');
      if(data.dream.print.length||data.dream.hung.length||data.welcome?.goal==='dream')
        button(tr('My paper garden','حديقتي الورقية'),()=>show('printWall'));
      if(data.recipe!==null)button(tr('Open café recipe','افتحي وصفة المقهى'),()=>show('recipe'));
      button(tr('Visit my keepsake shelf','اذهبي إلى رفّ الذكريات'),()=>select('alcove'));
      const count=constellationProgress(data).count;
      button(tr('View constellation lamp','شاهدي مصباح الكوكبة')+' · '+count+'/3',()=>show('constellation'));
      if(data.study.sticker!=='drawer'){
        const pocket=data.study.sticker==='pocket';
        button(pocket?tr('Stick flower on journal','ألصقي الزهرة على الدفتر'):tr('Peel off sticker','انزعي الملصق'),()=>{
          data.study.sticker=pocket?'suite':'pocket';save();draw();
        });
      }
      if(!data.charm||roof){
        line(roof?'Your charm is waiting by the telescope.':'A violet bag on floor 1 has a surprise for you.',
          roof?'تعليقتك عند التلسكوب.':'الشنطة البنفسجية في الطابق الأول فيها مفاجأة.');
        primary('Show the way','ورّيني الطريق',()=>select(roof?'telescope':'school'));
      }else{
        primary(held?'Set the charm down':'Take the charm',held?'ضعي التعليقة':'خذي التعليقة',()=>{
          data.charm=held?'suite':'held';save();select(tour&&!held?'telescope':'',tour);
          if(saveIssue)msg(tr('Kept for this session only.','الحفظ للجلسة الحالية فقط.'));
        });
      }
    } else if(roofPages.includes(step)){
      roofPanel({step,page,data,tr,button,element,h,line,grid,primary,show,leave,save,draw,controls,editor,select});
    } else if(step==='guest'){
      h('A little purr','خرخرة صغيرة');
      if(controls.adopted)line('Your kitten is visiting the house with you.','قطتك تزور البيت معك.');
      else line('Maryam’s kitten likes a scratch behind the ears.','قطة مريم تحب أن تداعبيها خلف أذنها.');
      primary('Pet the kitten','دلّلي القطة',()=>{controls.pet();leave();msg(tr('Prrrr…  ♡','خررر…  ♡'))});
      if(!p.flight)button(controls.friend.following?tr('Wait here','استني هنا'):tr('Come with me','تعالي معايا'),()=>{
        controls.friend.toggle();if(trail==='guest')trail='';leave();
      });
    } else if(step==='fountain'){
      courtPanel({editor,data,tr,h,line,grid,button,primary,save,draw,select});
    }
    if(suggestion&&suggestion.target===step&&step!=='library'&&!editor.roomView?.program&&!editor.passage?.savedList){
      const hint=element('p',tr(...suggestion.focus),page,'file-tip');
      page.querySelector('h1')?.after(hint);
    }
    if(saveIssue)explain('Saving is unavailable. You can still play this session.','الحفظ غير متاح. تقدري تكمّلي اللعب في الجلسة دي.');
    if(step==='cookbook')return; // The embedded game owns its return control.
    const panel=editor.reader?.drawer||editor.roomView?.program||editor.ideas||editor.passage?.savedList;
    const section=editor.routine?(editor.routine.replaying?'dayReplay':'routine'):editor.welcome?'welcome'+editor.welcome.page:editor.gallery?
      (editor.gallery.book?'sketchbook':editor.gallery.preview?'frame':step==='dream'&&data.dream.cut===3?'place':step):
      editor.reader?.lesson?(data.paper.open?'model':'subjects'):panel&&(panel.confirm?'watch':panel.contents?'walk':panel.selected?.id||panel.page||'list');
    if(editor.section!==section){
      editor.section=section;
      if(!entering){
        card.scrollTop=0;
        const heading=page.querySelector('h1');
        if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});return}
      }
    }
    if(entering){
      card.scrollTop=0;
      const safe=step==='confirmGuest'||step==='confirmRoom';
      (safe?page.querySelector('button.primary'):$('close')).focus();
    }else if(focus>=0){
      // A rerender may replace a slider, insert a hint or disable the old
      // choice. Hold on to the same control, then the closest usable one.
      const nodes=Array.from(page.querySelectorAll(fields));
      const usable=b=>b&&!b.disabled&&!b.hidden&&b.getClientRects().length;
      const label=b=>b.getAttribute('aria-label')||b.textContent;
      const match=nodes.find(b=>usable(b)&&label(b)===label(previous));
      const next=match||nodes.slice(focus).find(usable)||nodes.slice(0,focus).reverse().find(usable)||$('close');
      card.scrollTop=scroll;
      next.focus({preventScroll:true});
      if(next.matches(':focus-visible'))next.scrollIntoView({block:'nearest'});
    }else if(previous===$('translate'))card.scrollTop=0;
  }
  function interact(){
    if(step||car.active)return;
    const id=near(p);if(!id)return;
    if(trail===id){guide='';trail='';controls.guideKitten(false)}
    if(reachedBookmark(data,suggestion,id))save();
    if(id==='school')round=schoolRound(data);
    if(id==='lanterns')editor.pot=nearestPot(p.x);
    if(id==='subjects'){
      if(trail===id)trail='';
      if(suggestion?.target===id){
        if(data.paper.subject!==suggestion.subject&&turnSubject(data.paper,suggestion.subject))save();
        if(!suggestion.activity)suggestion=null;
      }
    }
    show(id);
    if(id===suggestion?.target){
      trail='';
      if(id==='library'){
        const card=suggestion;suggestion=null;
        msg(tr(...card.focus),7000);
      }
    }
  }
  $('guide').onclick=$('place').onclick=()=>{if(!car.active)show('guide')};
  $('translate').onclick=$('lang').onclick=changeLanguage;
  $('close').onclick=leave;
  $('use').onclick=interact;
  $('talkHost').onclick=()=>{if(!step&&!car.active&&controls.host.near)show('maryam')};
  // Keep Tab inside the sheet even in the valley's shadow root.
  card.addEventListener('keydown',e=>{
    if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey||step==='cookbook')return;
    const enabled=Array.from(card.querySelectorAll(fields)).filter(b=>b.tabIndex>=0&&!b.disabled&&b.getClientRects().length);
    const edge=e.shiftKey?enabled[0]:enabled.at(-1);
    if(root.activeElement===edge&&enabled.length){
      e.preventDefault();(e.shiftKey?enabled.at(-1):enabled[0]).focus();
    }
  });
  card.oncancel=e=>{e.preventDefault();leave()};
  card.onpointerdown=e=>{
    if(step!=='loft'||e.target!==card||!editor.roomView.dragClip)return;
    const v=editor.roomView,r=card.getBoundingClientRect();
    v.drop=false;
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)return;
    const id=controls.touchRoom(e,v.actions,step);
    if(id?.startsWith('clip'))v.dragClip(e,Number(id.at(-1)),controls.clipSpacing());
  };
  card.onclick=e=>{if(e.target===card){
    if(step==='loft'&&editor.roomView.drop){editor.roomView.drop=false;return}
    const r=card.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){
      if(step==='service'){
        if(controls.touchArch(e))show('cookbook');
      }else if(step==='maryam'&&editor.host.note){
        if(controls.touchBell(e))editor.host.ring();
      }else if(editor.gallery)controls.touchGallery(e,editor.gallery);
      else if(editor.directory)controls.touchMap(e,editor.directory);
      else if(editor.roomView){
        const a=editor.roomView.actions;
        a[controls.touchRoom(e,a,step)]?.();
      }else if(step==='grotto'||step==='glassStar')editor.aimGlass?.(controls.touchGlass(e));
      else if(step==='kittenSky'){
        const star=controls.touchSky(e);
        if(star!==undefined)editor.pickStar?.(star);
      }else if(editor.passage)controls.touchPassage(e,step,editor.passage);
      else if(editor.salon)controls.touchSalon(e,editor.salon);
      else if(editor.mail)controls.touchMail(e,editor.mail);
      else if(step==='model'){
        if(controls.touchChair(e)){save();draw()}
      }else if(step==='clock'){
        if(controls.touchClock(e)){save();draw()}
      }else if(step==='sundial'){
        if(controls.touchDial(e,editor.dial)){save();draw()}
      }else if(editor.reader?.lesson)controls.read(e,editor.reader);
      else if(step==='library'&&controls.read(e,editor.reader))draw();
      else if(editor.draft?.id==='tray'){controls.positionTray(editor.draft,e);draw()}
      else leave();
    }
  }};
  function label(id,s){if($(id).textContent!==s)$(id).textContent=s}
  // Older Petal Lane tabs can provide just a div with a text arrow. Upgrade
  // that shell once, before a guide can run inside the walking frame.
  function mountRoute(){
    const old=$('route');
    if(old?.matches('button')&&['routeBadge','arrow','routeFloor','target','nextStep','waypoint','routeAction'].every(id=>old.querySelector('#'+id)))return old;
    const button=document.createElement('button');
    button.id='route';button.type='button';button.hidden=true;
    button.innerHTML=`
      <span id="routeBadge" aria-hidden="true"><svg viewBox="0 0 32 32"><path id="arrow"/></svg></span>
      <span id="routeCopy">
        <span id="routeMeta"><span id="routeFloor"></span><span id="target"></span></span>
        <span id="nextStep" aria-live="polite" aria-atomic="true"></span>
        <span id="waypoint"></span>
      </span>
      <span id="routeAction"></span>`;
    if(old)old.replaceWith(button);
    else $('stick').before(button);
    return button;
  }
  const route=mountRoute(),arrow=$('arrow');
  const symbols={
    face:'M16 3 29 16H20V28H12V16H3Z',
    back:'M25 26V13a9 9 0 0 0-18 0v9M2 17l5 6 6-6',
    open:'M5 16l7 7L27 8',
    lift:'M9 26V6M3 12l6-6 6 6M23 6v20m-6-6 6 6 6-6'
  };
  route.onclick=()=>{
    if(!trail||step||car.active)return;
    const cue=guideTo(p,trail,near(p),tr);
    if(cue.action==='face')controls.faceRoute(cue.angle);
    else interact();
  };
  function showRoute(n){
    route.hidden=!trail||car.active||!!step;
    if(route.hidden){controls.ribbon(null);return}
    const cue=guideTo(p,trail,n,tr);
    const {action,turn}=cue;
    const symbol=turn===4?'back':action;
    const rotation=action==='face'&&turn!==4?turn*45:0;
    if(arrow.dataset.symbol!==symbol){
      arrow.setAttribute('d',symbols[symbol]);
      arrow.dataset.symbol=symbol;
    }
    const transform='rotate('+rotation+' 16 16)';
    if(arrow.getAttribute('transform')!==transform)arrow.setAttribute('transform',transform);
    if(route.dataset.guide!==guide)route.dataset.guide=guide;
    label('routeFloor',tr('Floor ','الطابق '));
    label('target',levels[spots[trail][0]+1][0]+' · '+title(trail));
    label('nextStep',cue.headline);
    label('waypoint',cue.hint);
    label('routeAction',action==='face'?tr('Face path','اتّجهي للمسار'):tr('Open','افتحي'));
    controls.ribbon(cue,guide);
  }
  function update(){
    const n=near(p);
    label('level',levels[p.floor+1][0]);
    let room=floor(p.floor);
    if(inGrotto(p))room=title('grotto');
    if(inSalon(p))room=title('salon');
    if(inOffice(p))room=title('post');
    if(p.floor===1&&p.x< -10&&p.z> -2)room=tr('School Studio','مرسم المدرسة');
    if(p.z< -17)room=tr('Garden walk','ممشى الحديقة');
    if(p.floor===0&&p.z>17)room=tr('Rose Court','فناء الورد');
    if(p.floor===2&&p.z>17)room=tr('Balcony','الشرفة');
    if(inWinter(p))room=title('winter');
    for(const id in creativeSpots)if(within(p,id))room=title(id);
    if(['ballroom','waltz','wardrobe','braids'].includes(n))room=title(n);
    if(audience(p)||n==='tickets')room=title('theatre');
    if(p.floor===0&&p.x< -10&&p.z>22)room=title('cafe');
    if(p.floor===3){
      room=n==='clock'||n==='sundial'||n==='lanterns'?title(n):p.z>17?title('bridge'):p.z< -2?room:tr('Tower walk','ممشى الأبراج');
    }
    if(n==='gate'||n==='nursery'||n==='archive'||n==='pantry'||n==='library'||Object.hasOwn(tables,n))room=title(n);
    const destination=roomAt(p);
    if(destination)room=tr(destination.en,destination.ar);
    if(p.flight?.secret)room=tr('Secret stair','الدرج السرّي');
    label('room',car.active?title('lift'):room);
    $('petal').classList.toggle('lit',!!petalMask(data));
    $('talkHost').hidden=!controls.host.near||car.active||!!step;
    if(controls.host.near)label('talkHost',tr('Talk to Maryam','تحدّثي مع مريم'));
    $('use').hidden=!n||car.active;
    if(n)label('use',title(n));
    showRoute(n);
    if(courtOnly&&(p.floor!==0||p.z<=17))promptUntil=0;
    label('tip',performance.now()<promptUntil?tip:'');
  }
  locale();
  function capture(canvas,bounds){
    if(step!=='postcard'&&step!=='print')return;
    try{
      const photo=postcard(canvas,bounds,editor,tr);
      if(photo){editor.photo=photo;editor.failed=false;show('print')}
    }catch{
      editor.shutter=false;editor.failed=true;draw();
    }
  }
  function breakfast(dt,reduced){
    if(step!=='breakfast'||!canPull(p))return null;
    const b=editor.batch;
    if(cook(b,dt,reduced)){
      if(b.stage==='done'){show('kitchen');return null}
      draw();
    }
    return b;
  }
  return {editor,title,capture,breakfast,save,refresh:draw,map:()=>show('guide'),exit(){if(trail==='garden')clearRoute()},get draft(){return editor.draft},get step(){return step},interact,update,msg,tr,help(){
    msg(tr('Walk with WASD or the stick · The camera follows you · Find the letter on your left',
      'تحرّكي بالعصا وستتبعكِ الكاميرا من الخلف · الرسالة على يساركِ'),7800);
  }};
}
