"""Exercise the production blink at native portrait scale in both renderers."""
import sys

from playwright.sync_api import sync_playwright

CHECK = """async sweep => {
  const {createModel,blinkAt}=await import('/games/room/front.js?v=blink1');
  const {portraitFor,load}=await import('/games/room/wardrobe.js?v=blink1');
  const {blinkPatch}=await import('/games/room/blink.js?v=1');
  const {looks,fullLook}=await import('/games/dress-up/looks.js?v=1');
  const {lensChoices}=await import('/games/dress-up/lenses.js?v=1');
  const lens=lensChoices(x=>x)[2];
  const canvas=document.createElement('canvas');
  canvas.width=590;canvas.height=222;
  const model=createModel(canvas);
  model.resize(5225,5225-474,1535/3.125);
  const tmp=canvas.cloneNode().getContext('2d',{willReadFrequently:true});
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  function frame(ms,still=false){
    model.draw(null,ms,still);
    tmp.clearRect(0,0,590,222);
    tmp.drawImage(canvas,0,0);
    return tmp.getImageData(0,0,590,222).data;
  }
  // Follow the bright line just above the upper lashes on both eyes.
  // The white of the eye must never be mistaken for the selected liner.
  function locate(data,x,start){
    for(let y=start;y<220;y++){
      let i=(y*590+x)*4;
      if(data[i]>225 && data[i+1]>220 && data[i+2]>228 && data[i+4*590*5]<120)return y;
    }
    throw Error('Missing liner at '+x);
  }
  let combos=0,frames=0;
  for(let n=1;n<=5;n++){
    const tone={id:'skin-'+n};
    const face=await load('assets/skin-tones/'+n+'.webp');
    const look=fullLook('nile');
    model.wear([portraitFor(face,tone,lens,look)]);
    const open=frame(3270);
    const peak=frame(3352);
    for(const [x,y] of [[180,110],[464,65]]){
      const from=locate(open,x,y),to=locate(peak,x,y);
      assert(to-from>54,'Liner did not travel on tone '+n);
      for(let ms=3270;ms<=3474;ms+=8){
        const pos=locate(frame(ms),x,y);
        assert(Math.abs(pos-from-blinkAt(ms,false)*(to-from))<5,'Liner jump at '+ms);
        frames++;
      }
    }
    const still=frame(3270,true);
    assert(frame(3352,true).every((v,i)=>v===still[i]),'Reduced motion');
    const bare=portraitFor(face,tone,null,look);
    model.wear([bare]);
    const closed=frame(3352);
    assert(closed.every((v,i)=>Math.abs(v-peak[i])<=2),'Lens leaked on '+n);
    if(sweep){
      for(const style of looks){
        const part=portraitFor(face,tone,lens,fullLook(style.id));
        for(const amount of [.18,.5,.92,1,.45]){
          const ctx=blinkPatch(part,amount).getContext('2d');
          assert(ctx.getImageData(140,108,1,1).data[3]===255,'Empty lid '+style.id);
        }
        combos++;
      }
    }
  }
  return {combos,frames};
}"""


def verify(origin):
    with sync_playwright() as pw:
        for software in [False, True]:
            browser = pw.chromium.launch(channel="msedge", args=[
                "--disable-webgl" if software else "--enable-unsafe-swiftshader"])
            page = browser.new_page()
            page.goto(origin + "/games/dress-up/style.css")
            result = page.evaluate(CHECK, not software)
            print("Canvas" if software else "WebGL", result, flush=True)
            browser.close()


if __name__ == "__main__":
    verify(sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:4187")
