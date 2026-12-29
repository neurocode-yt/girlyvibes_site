// Non-musical foley. Nothing is loaded, played or spoken before a gesture.
// Settings belong to the active guest. The valley's mute always wins.
export function comfortSave(s){
  return {ambience:[0,1,2].includes(s?.ambience)?s.ambience:1,
    hints:s?.hints===true,still:s?.still===true};
}
export function underfoot({x,z,floor,flight}){
  const side=Math.abs(x);
  if(flight)return flight.secret?'oak':'carpet';
  if(floor===0&&z>17)return z>=19.2&&z<=28&&Math.abs(x+6.9)<1.9?'stone':'court';
  if(floor===0&&Math.abs(side-15.8)<3.6&&Math.abs(z-6.5)<4.5||
    floor===1&&(Math.abs(x+16.38)<5.03&&Math.abs(z-4)<4.815||side<9.9&&Math.abs(z+4.3)<1.39)||
    floor===2&&Math.abs(x+5.51)<3.6&&Math.abs(z-9.3)<3.1||
    floor===-1&&side<3.65&&Math.abs(z)<9.5)return 'carpet';
  return side>10.3&&floor!==3&&Math.abs(z)<17?'oak':'stone';
}
// Apertures follow the moving door and sash, including intermediate angles.
// Outside the house there is no wall to filter the air.
export function transmission(p,door,sash){
  if(p.floor===3||Math.abs(p.z)>17)return 1;
  const near=(x,z,r)=>Math.max(0,1-Math.hypot(p.x-x,p.z-z)/r);
  const entry=p.floor===0||p.floor===2?Math.max(near(0,17,10),near(0,-17,10))*door:0;
  const kitchen=p.floor===0?near(24,0,9)*Math.min(1,Math.abs(sash)/1.27):0;
  return .075+.925*Math.max(entry,kitchen);
}
const shoes={stone:[1860,.082,.089],carpet:[395,.061,.052],oak:[835,.118,.09],court:[3120,.099,.068]};
export function soundscape(data,settings){
  let audio,bus,filter,wind,noise,last=-1,left=false,stride=0,utter;
  const muted=()=>settings.sound===false||document.hidden;
  function hush(){
    if(utter&&window.speechSynthesis?.speaking)window.speechSynthesis.cancel();
    utter=null;
  }
  function pause(){
    hush();stride=0;
    if(audio&&audio.state!=='suspended')audio.suspend().catch(()=>{});
  }
  function start(){
    if(muted()||!data.comfort.ambience||!window.AudioContext)return;
    try{
      if(!audio){
        audio=new AudioContext();
        bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination);
        const rate=audio.sampleRate;
        noise=audio.createBuffer(1,rate*2,rate);
        const bytes=noise.getChannelData(0);
        for(let i=0;i<bytes.length;i++)bytes[i]=2*Math.random()-1;
        const source=audio.createBufferSource();source.buffer=noise;source.loop=true;
        filter=audio.createBiquadFilter();filter.type='lowpass';filter.Q.value=-3;
        wind=audio.createGain();wind.gain.value=0;
        source.connect(filter).connect(wind).connect(bus);source.start();
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{audio=null}
  }
  function step(p,distance,dash){
    if(!audio||muted()||!data.comfort.ambience||audio.state!=='running')return;
    stride+=distance;
    if(stride<.79+.55*dash)return;
    stride=0;
    const now=audio.currentTime;
    if(now-last<.13)return;
    last=now;left=!left;
    const [hz,duration,level]=shoes[underfoot(p)];
    const pulse=audio.createBufferSource(),tone=audio.createBiquadFilter(),gain=audio.createGain();
    pulse.buffer=noise;tone.type='lowpass';tone.frequency.value=hz*(left?.95:1.05);
    tone.Q.value=1.3;
    gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(level*(1+dash*.19),now+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    pulse.connect(tone).connect(gain).connect(bus);pulse.start(now,Math.random(),duration);
  }
  let level=-1,hz=-1,air=-1;
  function update(p,door,sash,weather){
    if(!audio)return;
    const quiet=p.floor===2&&p.x<10.3&&p.x>-10.3&&p.z> -1.4&&data.welcome?.goal==='calm';
    const inside=p.floor===1&&p.x>2.9&&p.x<10.3&&p.z< -10.3&&p.z> -17;
    const localRain=inside?(data.calm?.rain||0):0;
    const a=localRain?1:transmission(p,door,sash),rain=localRain||weather==='rain';
    const master=muted()?0:[0,.47,.9][data.comfort.ambience],now=audio.currentTime;
    const cutoff=240+(rain?5500:1450)*a;
    const spray=p.floor===0?Math.max(0,1-Math.hypot(p.x-6.6,p.z-26)/10):0;
    const amount=quiet?0:localRain?localRain*.023:a*((rain?.04:weather==='snow'?.009:.014)+.032*spray);
    if(level!==master){bus.gain.setTargetAtTime(master,now,.043);level=master}
    if(Math.abs(hz-cutoff)>6){filter.frequency.setTargetAtTime(cutoff,now,.14);hz=cutoff}
    if(Math.abs(air-amount)>.00015){wind.gain.setTargetAtTime(amount,now,.14);air=amount}
  }
  function speak(text){
    if(!data.comfort.hints||muted())return false;
    const voiceBox=window.speechSynthesis;
    if(!voiceBox||!window.SpeechSynthesisUtterance)return false;
    try{
      // Read fixed UI hints with a local voice only. The printed hint
      // remains accessible when the selected language isn't installed.
      const voice=voiceBox.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===data.lang);
      if(!voice)return false;
      hush();const line=new SpeechSynthesisUtterance(text);
      line.voice=voice;line.lang=voice.lang;line.volume=.74;line.rate=.92;
      line.onend=line.onerror=()=>{if(utter===line)utter=null};
      utter=line;voiceBox.speak(line);return true;
    }catch{return false}
  }
  return {start,step,update,pause,speak,hush,get enabled(){return settings.sound!==false},
    get context(){return audio},get cutoff(){return hz},get volume(){return level}};
}
export function comfortPanel({audio,data,tr,h,button,explain,save,draw,show,editor,systemStill}){
  const c=data.comfort;
  h('Sound and motion','الصوت والحركة');
  function change(key){
    editor.hint='';
    c[key]=key==='ambience'?(c.ambience+1)%3:!c[key];
    if(key==='ambience'&&c.ambience)audio.start();
    if(!c.hints)audio.hush();
    save();draw();
  }
  const flag=on=>on?tr('On','مفعّل'):tr('Off','متوقف');
  button(tr('Ambience','أصوات المكان')+' · '+[flag(false),tr('Soft','هادئة'),tr('Full','كاملة')][c.ambience],()=>change('ambience'));
  button(tr('Spoken hints','تلميحات صوتية')+' · '+flag(c.hints),()=>change('hints')).setAttribute('aria-pressed',String(c.hints));
  if(c.hints)button(tr('Try a hint','جرّبي تلميحًا'),()=>{
    const text=tr('The brass lift is behind the right staircase.','المصعد النحاسي خلف الدرج الأيمن.');
    editor.hint=text+(audio.speak(text)||!audio.enabled?'':tr(' No local voice available.',' لا يتوفّر صوت محلي.'));
    draw();
  });
  button(tr('Reduce motion','تقليل الحركة')+' · '+flag(c.still),()=>change('still')).setAttribute('aria-pressed',String(c.still));
  if(systemStill)explain('Your device also reduces motion.','جهازك يقلّل الحركة أيضًا.');
  if(!audio.enabled)explain('Valley sound is muted.','الصوت مكتوم في الوادي.');
  if(editor.hint)explain(editor.hint,editor.hint);
  button(tr('Back to the guide','العودة إلى الدليل'),()=>show('guide'));
}
