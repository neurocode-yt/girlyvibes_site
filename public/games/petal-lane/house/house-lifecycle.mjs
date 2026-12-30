// The game owns one animation loop. The connected visitor borrows the
// valley canvas and must never start another loop after restoration.
export function houseLifecycle({canvas,root,active,pause,resume,reset,redraw}){
  let lost=false,away=false,notice=null;
  const blocked=()=>lost||away||document.hidden;
  function stop(){reset();pause()}
  function wake(){reset();if(!blocked())resume()}
  function show(){
    if(!active()||notice)return;
    notice=document.createElement('dialog');
    notice.id='recover3d';notice.setAttribute('aria-labelledby','recover-label');
    const label=document.createElement('h1');
    label.id='recover-label';label.textContent='Restoring the room · جارٍ استعادة الغرفة';
    const retry=document.createElement('button');
    retry.textContent='Reload · إعادة التحميل';retry.onclick=()=>location.reload();
    notice.append(label,retry);
    (root.host?root.getElementById('shell'):document.body).append(notice);
    notice.oncancel=e=>e.preventDefault();
    notice.showModal();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());
  addEventListener('pagehide',()=>{away=true;stop()});
  addEventListener('pageshow',e=>{if(away||e.persisted){away=false;wake()}});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;stop();show();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;redraw();
    if(notice){notice.close();notice.remove();notice=null}
    wake();
  });
  return {blocked};
}
