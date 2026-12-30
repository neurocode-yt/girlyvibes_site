import {rise} from './layout.mjs';
import {theatreSave,waypoint} from './outings-plan.mjs';
import {openProgram} from './playbill.mjs';
import {guideFilm} from './cinema.mjs';

// A direct link opens a guest performance. The normal visit still uses the
// ticket desk and retains its own seat, projector and story progress.
export function seatGuest({p,book,ui},slug){
  const [x,z]=waypoint('theatre');
  Object.assign(p,{x,z,y:-rise,floor:-1,yaw:Math.PI});
  book.data.theatre=theatreSave({torn:true,down:true,open:true,focus:2,lights:1});
  book.data.lightEffects=true;
  ui.interact();
  if(ui.step!=='theatre')throw Error('The A03 approach changed');
  const program=openProgram();
  program.selected=guideFilm(slug)??null;
  Object.assign(ui.editor.roomView,{view:'screen',sitting:true,program});
  ui.refresh();
}
