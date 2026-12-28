import {ease} from './room-tools.mjs';

// A game minute has the same meaning in the valley, the hall and the café.
// Read the model's preview minute only for light. It never advances a visit.
export function lightAt(minute,weather='clear'){
  const t=(minute%1440+1440)%1440;
  const am=ease((t-322)/107),pm=ease((t-1010)/124);
  const sun=am*(1-pm),arc=(t-720)*Math.PI/720;
  const dusk=ease((t-904)/135)*(1-ease((t-1051)/74));
  const direct=sun*({clouds:.45,rain:.18,snow:.32}[weather]??1);
  return {
    arc,sun,direct,dusk,lamps:1-sun,
    shutters:ease((t-335)/40)*(1-ease((t-1200)/45)),
    x:1.83*Math.sin(arc)*sun,z:3.2+sun*(.37+1.98*dusk),
    radius:.72+.19*sun,stretch:1+.25*dusk
  };
}
