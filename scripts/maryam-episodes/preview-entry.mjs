// Bundled by preview.mjs with the house directory as the import base.
import {startHouse} from './main.mjs';
import {temporaryStore} from './playtest-plan.mjs';
import {seatGuest} from './screening.mjs';

const preview={
  originals:new Map(),
  attach({p,book,ui}){
    seatGuest({p,book,ui});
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
