// Bundled by preview.mjs with the house directory as the import base.
import {startHouse} from './main.mjs';
import {temporaryStore} from './playtest-plan.mjs';
import {rise} from './layout.mjs';
import {theatreSave,waypoint} from './outings-plan.mjs';
import {openProgram} from './playbill.mjs';

const preview={
  originals:new Map(),
  attach({p,book,ui}){
    const [x,z]=waypoint('theatre');
    Object.assign(p,{x,z,y:-rise,floor:-1,yaw:Math.PI});
    book.data.theatre=theatreSave({torn:true,down:true,open:true,focus:2,lights:1});
    book.data.lightEffects=true;
    ui.interact();
    if(ui.step!=='theatre')throw Error('The A03 approach changed');
    Object.assign(ui.editor.roomView,{view:'screen',sitting:true,program:openProgram()});
    ui.refresh();
    // A file URL cannot send the origin YouTube requires. Keep the offline
    // copy usable and offer the matching local web preview explicitly.
    if(location.protocol==='file:'){
      const link=document.createElement('a');
      link.href='http://127.0.0.1:4186/';
      link.textContent='Video theatre · مسرح الفيديو';
      link.style.cssText='color:#842048;font-weight:700;text-align:center;padding:10px 3px';
      const chapter=document.getElementById('chapter');
      chapter.hidden=true;
      chapter.after(link);
    }
  },
  frame(){},
};
startHouse(null,null,preview,temporaryStore());
