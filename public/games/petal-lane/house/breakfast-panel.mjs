import {canPull,prepare} from './breakfast.mjs';

export function breakfastPanel({data,b,p,h,explain,line,tr,button,primary,grid,save,draw,show}){
  h('Breakfast bowls','فطور بالفاكهة');
  const back=()=>show('kitchen');
  if(!canPull(p)){
    explain('Step back a little to make room for the board.','ارجعي خطوة لتتركي مساحة للّوح.');
    primary('Back to the island','العودة إلى الطاولة',back);
    return;
  }
  function add(action){
    if(!prepare(b,action))return;
    if(action==='serve'){data.dish=b.fruit;save()}
    draw();
  }
  if(b.stage==='pull')line('Sliding the board out…','نفتح لوح التحضير…');
  if(b.stage==='fruit'){
    line('Start with yogurt. Which fruit goes in?','ابدئي بالزبادي. أي فاكهة نضيف؟');
    const g=grid();
    button(tr('Berries','توت'),()=>add('berry'),g);
    button(tr('Apricot','مشمش'),()=>add('apricot'),g);
  }
  if(b.stage==='oats'){
    line('One scoop of oats for every two scoops of yogurt.','ملعقة شوفان لكل ملعقتين من الزبادي.');
    primary('Add the oats','أضيفي الشوفان',()=>add('oats'));
  }
  if(b.stage==='stir'||b.stage==='mix'){
    explain('Stir the bowl · '+b.turns+' / 3','قلّبي الخليط · '+b.turns+' من ٣');
    const stir=primary('Stir','قلّبي',()=>add('stir'));
    stir.disabled=b.stage==='mix';
  }
  if(b.stage==='timer'){
    line('Let the oats soften. Set the play timer.','دعي الشوفان يلين. اضبطي مؤقّت اللعبة.');
    const g=grid();
    for(const t of [3,5])button(tr(t+' seconds',t+' ثوانٍ'),()=>add(t),g);
  }
  if(b.stage==='rest'){
    const n=Math.ceil(b.left);
    explain('Resting · '+n+' s','الوقت المتبقي · '+n+' ث');
  }
  if(b.stage==='ready'){
    line('Ready! Replace the dish beside your tea?','جاهز! هل نبدّل الطبق بجانب الشاي؟');
    primary('Serve on the tray','ضعيه على الصينية',()=>add('serve'));
  }
  if(b.stage==='serve')line('Breakfast is ready.','الفطور جاهز.');
  button(tr('Back to the island','العودة إلى الطاولة'),back);
}
