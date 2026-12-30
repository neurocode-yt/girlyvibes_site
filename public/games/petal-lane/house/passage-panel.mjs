import {bookmarkPanel} from './bookmark-panel.mjs';
import {albums,playPart} from './secret-plan.mjs';

// Follow Petal Lane's Web Audio approach. A turn plucks two short notes.
// The mechanism and the three brass lights work equally well in silence.
export function musicPins(settings){
  let audio;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)audio?.suspend().catch(()=>{});
  });
  return stop=>{
    if(settings.sound===false||settings.music===false||document.hidden||!window.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state!=='running')audio.resume().catch(()=>{});
      const pins=stop===0?[1137]:[[622.25,932.33],[783.99,698.46],[1046.5,1244.51]][stop-1];
      pins.forEach((pitch,i)=>{
        const at=audio.currentTime+.035+i*.235;
        for(const [mult,strength,len] of [[1,.035,.76],[2.01,.009,.25],[3.92,.003,.11]]){
          const osc=audio.createOscillator(),gain=audio.createGain();
          osc.frequency.value=pitch*mult;gain.gain.setValueAtTime(.0001,at);
          gain.gain.linearRampToValueAtTime(strength,at+.006);gain.gain.exponentialRampToValueAtTime(.0001,at+len);
          osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+len+.01);
        }
      });
    }catch{/* The mechanical stops never depend on audio permission. */}
  };
}
export function passagePanel(ctx){
  const {id,v,s,ring,tr,h,line,button,primary,grid,explain,save,draw,leave,select,data}=ctx;
  v.commands={};
  function command(name,en,ar,cls){
    const play=()=>{
      if(!playPart(s,v,name))return;
      if(name==='wind')ring(s.turns);
      save();draw();
    };
    v.commands[name]=play;button(tr(en,ar),play,undefined,cls);
  }
  if(id==='musicBox'){
    if(v.savedList)return bookmarkPanel(ctx,v.savedList,()=>{v.savedList=null;draw()},v.commands);
    h('The bridge music box','صندوق موسيقى الجسر');
    const page=albums[s.page];
    if(v.action){
      line(...(v.action==='page'?['Turning the album…','نقلّب الألبوم…']:['Watch the tiny stairs turn.','راقبي الدرج الصغير وهو يدور.']));
    }else{
      line(...page.hint);
      const g=grid();
      const turn=button(tr('Turn the page','اقلبي الصفحة'),()=>v.commands.page(),g);
      v.commands.page=()=>{if(playPart(s,v,'page')){save();draw()}};
      turn.setAttribute('aria-label',turn.textContent);
      button(tr('Visit this place','زوري هذا المكان'),()=>select(page.room),g);
      if(data.reading.length){
        button(tr('Saved ideas','أفكاري المحفوظة')+' · '+data.reading.length,()=>{v.savedList={};draw()});
      }
      if(s.turns===3){
        explain('The last step points to the west archive shelf. Look for the same stars in the library.','الدرجة الأخيرة تشير إلى رف الأرشيف الغربي. ابحثي عن النجمات نفسها في المكتبة.');
        primary('Find the library shelf','إلى رف المكتبة',()=>select('storyShelf'));
        button(tr('Find the archive shelf','إلى رف الأرشيف'),()=>select('vaultShelf'));
        command('wind','Wind it again','أديري المفتاح مجدّدًا');
      }else command('wind','Wind the key · '+s.turns+'/3','أديري المفتاح · '+s.turns+'/3','primary');
    }
    button(tr('Leave the bridge','اتركي الجسر'),leave);
    return;
  }
  const below=id==='vaultShelf';
  h(below?'Archive shelf':'Library shelf',below?'رف الأرشيف':'رف المكتبة');
  if(v.action==='unlock')line('The shelves swing inwards…','ينفتح الرفّان إلى الداخل…');
  else if(s.open){
    line(below?'Follow the pink runner up to the library.':'Follow the pink runner down to the archive.',
      below?'اتبعي السجادة الوردية صعودًا إلى المكتبة.':'اتبعي السجادة الوردية نزولًا إلى الأرشيف.');
    primary('Follow the stair','اتبعي الدرج',()=>select(below?'library':'archive'));
  }else if(s.found){
    line('The three brass stars are glowing.','أضاءت النجمات النحاسية الثلاث.');
    command('unlock','Pull the handles','اسحبي المقبضين','primary');
  }else{
    line('Wind the model on Rose Bridge or file a letter in the archive to release this latch.',
      'أديري مفتاح المجسّم على جسر الورد أو رتّبي رسالة في الأرشيف لفتح المزلاج.');
    primary('Find the music box','إلى صندوق الموسيقى',()=>select('musicBox'));
    button(tr('Find the letters','إلى الرسائل'),()=>select('archive'));
  }
  button(tr('Leave the shelf','اتركي الرف'),leave);
}
