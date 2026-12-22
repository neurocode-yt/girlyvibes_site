"""Wear each item through the room UI, sample motion, and save numbered review sheets."""
import argparse
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright
from wardrobe_fixture import own_wardrobe

REVIEW = r"""async ({group,indices,move,large})=>{
  const $=s=>document.querySelector(s);
  const {collection}=await import('./room/collection.js?v=closet1');
  const {durations}=await import('./room/motion.js?v=arm5');
  const items=collection(window.GIRLY_VIBES_CATALOG).groups[group];
  const stage=$("#stage"), model=$("#model"), pager=$("#pages");
  const until=async(test,description)=>{
    const start=performance.now();
    while(!test()){
      if(performance.now()-start>35000)throw Error("Timed out: "+description);
      await new Promise(res=>setTimeout(res,20));
    }
  };
  const ready=()=>until(()=>stage.getAttribute('aria-busy')==="false","outfit");
  const reset=async()=>{ $("#reset").click();await ready(); };
  await reset();
  if ($("#music").getAttribute("aria-pressed")==="true") $("#music").click();
  if(group==="shoes" || group==="socks"){
    $('button[data-key="'+(group==="shoes"?"socks":"shoes")+'"]').click();
    $("#clear").click();await ready();
  }
  $('button[data-key="'+group+'"]').click();
  const crop={
    tops:[-35,146,962,890,164,154,8], bottoms:[68,595,808,1077,178,237,7],
    dresses:[-40,150,1020,1522,250,374,5], socks:[100,808,740,864,171,200,6],
    shoes:[170,872,600,800,135,180,10]
  }[group];
  let [x,y,w,h,width,height,cols]=crop;
  if(large){width*=2;height*=2;cols=Math.min(4,cols)}
  cols=Math.min(indices.length,cols);
  const sheet=document.createElement('canvas');
  sheet.width=cols*width;sheet.height=Math.ceil(indices.length/cols)*(height+22);
  const g=sheet.getContext('2d',{willReadFrequently:true});
  g.fillStyle='#393346';g.fillRect(0,0,sheet.width,sheet.height);
  g.font='13px Arial';g.imageSmoothingQuality='high';
  const density=model.height/stage.clientHeight;
  const size=$("#pieces").childElementCount;
  const results=[];
  for(const [i,index] of indices.entries()){
    const item=items[index];
    if(pager.selectedIndex!==Math.floor(index/size)){
      pager.selectedIndex=Math.floor(index/size);
      pager.dispatchEvent(new Event("change"));
    }
    const btn=$("#pieces").children[index%size];
    if(btn?.dataset.piece!==item.id)throw Error("Inaccessible "+item.id);
    await until(()=>btn.querySelector("canvas,img"),item.id);
    if(btn.getAttribute("aria-pressed")!=="true")btn.click();
    await ready();
    if(!model.getAttribute("aria-label").includes(item.name) || btn.getAttribute("aria-pressed")!=="true")
      throw Error("Wrong outfit "+item.id);
    const dx=i%cols*width,dy=Math.floor(i/cols)*(height+22);
    const capture=()=>{
      const foot=parseFloat(stage.style.getPropertyValue('--floor'));
      const scale=parseFloat(stage.style.getPropertyValue('--art'))*density/1672;
      g.drawImage(model,model.width*.5+(x-470.5)*scale,foot*density+(y-1672)*scale,
        w*scale,h*scale,dx,dy,width,height);
    };
    capture();
    const rest=g.getImageData(dx,dy,width,height);
    if(move!=="idle"){
      const original=window.requestAnimationFrame;
      let frame;
      try{
        window.requestAnimationFrame=cb=>{frame=cb;return 0};
        const emote=$('button[data-move="'+move+'"]');
        emote.click();
        frame(performance.now()+durations[move]*(move==="wave"?.46:.31));
        g.fillStyle='#393346';g.fillRect(dx,dy,width,height);
        capture();
        const moved=g.getImageData(dx,dy,width,height);
        if(group!=="shoes" && !moved.data.some((v,n)=>Math.abs(v-rest.data[n])>15))
          throw Error("No motion "+item.id);
        emote.click();
      }finally{window.requestAnimationFrame=original;}
    }
    g.fillStyle='white';
    g.fillText((index+1)+" "+item.name,dx+2,dy+height+15,width-6);
    results.push(item.id);
  }
  return {results,data:sheet.toDataURL('image/jpeg',.94).split(',')[1]};
}"""


def run(args):
    args.out.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        app = pw.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        page = app.new_page(viewport={"width": 1120, "height": 800}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        own_wardrobe(page)
        page.goto(args.url.split("?")[0]+"?lang=en")
        page.wait_for_selector('#stage[aria-busy="false"]', timeout=45000)
        for group in args.groups:
            count = page.evaluate("key=>GIRLY_VIBES_CATALOG.layers.filter(i=>i.group===key).length", group)
            indices = args.indices or list(range(count))
            move = args.pose or ("wave" if group in ["tops","dresses"] else "dance")
            step = {"tops":64, "shoes":60}.get(group,36)
            seen = set()
            for start in range(0,len(indices),step):
                batch = indices[start:start+step]
                result = page.evaluate(REVIEW, dict(group=group, indices=batch, move=move, large=args.large))
                seen.update(result["results"])
                output = args.out / f"{group}-{move}-{batch[0]+1}.jpg"
                output.write_bytes(base64.b64decode(result["data"]))
                print(group, len(seen), "of", len(indices), output.name, flush=True)
                assert not errors, errors
            assert len(seen) == len(indices)
        app.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8753/games/dressing-room.html")
    parser.add_argument("--groups", nargs="+", default=["tops","dresses","bottoms","socks","shoes"])
    parser.add_argument("--indices", type=int, nargs="+", help="Zero-based item numbers within the group")
    parser.add_argument("--pose", choices=["idle","dance","wave","disco","bow","love","sway","birthday"])
    parser.add_argument("--large", action="store_true")
    parser.add_argument("--out", type=Path, required=True)
    run(parser.parse_args())
