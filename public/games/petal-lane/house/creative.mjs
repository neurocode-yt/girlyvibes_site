import {girlyTalks} from './girly-talks.mjs';
import {studio} from './studio.mjs';
import {editingLoft} from './editing-loft.mjs';
import {creativeWalls} from './creative-walls.mjs';
import {hotSpots} from './room-tools.mjs';
export function creativeRooms(k,floors,rise){
  creativeWalls(k,floors,rise);
  const talkTargets=hotSpots(),studioTargets=hotSpots(),editTargets=hotSpots();
  const talks=girlyTalks(k,floors[1],talkTargets);
  const stage=studio(k,floors[3],2*rise,studioTargets);
  const loft=editingLoft(k,floors,rise,editTargets,stage.models.materials);
  const hits={talks:talkTargets,studio:studioTargets,loft:editTargets,poster:editTargets};
  function focus(camera,card,id,v,state){
    if(id==='talks')talks.focus(camera,card,v);
    else if(id==='studio')stage.focus(camera,card,v,state.studio);
    else loft.focus(camera,card,id);
  }
  function update(renderer,s,p,v,step,dt,still){
    talks.update(s.talks,step==='talks'?v:null,dt,still);
    stage.update(s.studio,step==='studio'?v:null,dt,still);
    const active=step==='loft'?v:null;
    const finished=loft.update(renderer,s.loft,s.studio.take,p,active,dt,still);
    if(active?.playing)active.progress();
    return finished;
  }
  return {hits,talks,stage,loft,focus,update};
}

// A short wooden click. It shares the valley sound setting and works silently.
export function slateClick(settings){
  let sound;
  return ()=>{
    if(settings.sound===false||document.hidden||!window.AudioContext)return;
    try{
      sound??=new AudioContext();
      if(sound.state!=='running')sound.resume().catch(()=>{});
      const buffer=sound.createBuffer(1,Math.ceil(.085*sound.sampleRate),sound.sampleRate);
      const samples=buffer.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.34*Math.exp(-80*i/sound.sampleRate);
      const source=sound.createBufferSource(),filter=sound.createBiquadFilter();
      filter.type='bandpass';filter.frequency.value=1230;source.buffer=buffer;
      source.connect(filter).connect(sound.destination);source.start(sound.currentTime+.26);
    }catch{/* An unavailable sound device cannot prevent a take. */}
  };
}
