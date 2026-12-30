// The kitchen owns recipes and Pookies. Keep the live house in its current
// dialog for the whole visit, including refreshes and failed loads inside it.
export const kitchenPath=lang=>'/games?lang='+(lang==='ar'?'ar':'en')+'#kitchen';

export function cookingVisit({lang,page,tr,leave,button,element,retry}){
  const back=button(tr('Back to Maryam’s House','العودة إلى بيت مريم'),leave,page,'primary');
  back.id='heading';
  const label=tr('Maryam’s cooking game','لعبة الطبخ مع مريم');
  const status=element('p',tr('Opening the recipe book…','نفتح دفتر الوصفات…'));
  status.setAttribute('role','status');
  const frame=element('iframe','',page);
  frame.title=label;
  let observer,timer;
  function stop(){
    observer?.disconnect();clearTimeout(timer);
  }
  function offline(){
    stop();
    if(!frame.isConnected||frame.hidden)return;
    frame.hidden=true;
    status.hidden=false;
    status.textContent=tr('The recipe book could not open. Your house is still here.','تعذّر فتح دفتر الوصفات. ما زلتِ في البيت.');
    button(tr('Try again','حاولي مجددًا'),retry);
  }
  frame.onload=()=>{
    if(!frame.isConnected||frame.hidden)return;
    observer?.disconnect();
    const doc=frame.contentDocument;
    if(!doc)return;
    doc.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!doc.fullscreenElement&&frame.isConnected){
        e.preventDefault();leave();
      }
    });
    const loaded=()=>{
      if(!doc.querySelector('.mk-game'))return false;
      stop();status.hidden=true;return true;
    };
    if(loaded())return;
    // A static house-only server has no /games page. Keep the exit
    // visible while the full site's lazy recipe module is being fetched.
    if(!doc.querySelector('script')){offline();return}
    observer=new MutationObserver(loaded);observer.observe(doc.body,{childList:true,subtree:true});
  };
  frame.onerror=offline;
  timer=setTimeout(offline,25000);
  frame.src=kitchenPath(lang);
  back.focus({preventScroll:true});
  return stop;
}
