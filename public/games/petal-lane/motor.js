// Two six-cylinder banks. One complete waveform spans 720 degrees, with
// the second bank firing 60 crank degrees after the first. No audio assets.
function roadEngine() {
  let ctx, master, banks, intake, air, slip, tyre, dump, boost, knock, volume,echo;
  let lastCar, shifts, hits, jumps, throttle = 0, lastPop = 0, passing, panPass, passes=0;
  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
      return;
    }
    try {
      ctx = new Audio();
      function gain(to, value = 0) {
        const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g;
      }
      function filter(to, type, hz, q = .72) {
        const f = ctx.createBiquadFilter();
        f.type = type; f.frequency.value = hz; f.Q.value = q; f.connect(to); return f;
      }
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10; limiter.ratio.value = 6;
      limiter.attack.value = .003; limiter.release.value = .14;
      limiter.connect(ctx.destination);
      master = gain(limiter);
      master.gain.setTargetAtTime(.68,ctx.currentTime,.04);
      volume = gain(master,1);
      // Two filtered wall reflections, with no feedback loop.
      echo=null;
      if(ctx.createDelay){
        echo=gain(master);
        const wall=filter(echo,'lowpass',2250);
        for(const seconds of [.049,.113]){
          const delay=ctx.createDelay(.2);
          delay.delayTime.value=seconds;
          volume.connect(delay);delay.connect(wall);
        }
      }
      banks = [-1,1].map(side=>{
        const pan = ctx.createStereoPanner?.() || gain(volume,1);
        if (pan.pan) { pan.pan.value = side*.46; pan.connect(volume); }
        const pipe = filter(pan,'lowpass',1200);
        const level = gain(pipe);
        const crank = ctx.createOscillator();
        const real = new Float32Array(73), imag = new Float32Array(73);
        for(let i=1;i<73;i++){
          // Uneven pipe lengths let a little of each bank through the collector.
          const mag = i%6===0 ? 1.75/(1+i*.067) : i%3===0 ? .11 : .035;
          const phase = (side>0 ? Math.PI/6+.008 : 0)*i + .27*Math.sin(i*3);
          real[i]=mag*Math.sin(phase); imag[i]=mag*Math.cos(phase);
        }
        crank.setPeriodicWave(ctx.createPeriodicWave(real,imag));
        crank.frequency.value=8; crank.connect(level); crank.start();
        return {crank,level,pipe};
      });
      const buffer = ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1;
      const noise = ctx.createBufferSource();
      noise.buffer=buffer; noise.loop=true;
      function band(type,hz,q,to=volume){
        const g=gain(to),f=filter(g,type,hz,q);
        noise.connect(f); return {g:g.gain,hz:f.frequency};
      }
      intake=band('bandpass',390,1.8);
      air=band('lowpass',620,.68);
      slip=band('bandpass',1300,5.8);
      tyre=band('bandpass',850,24);
      boost=band('bandpass',2400,1.2);
      dump=band('bandpass',300,.78);
      knock=band('lowpass',160,1.9);
      panPass=ctx.createStereoPanner?.();
      panPass?.connect(volume);
      passing=band('bandpass',780,1.2,panPass);
      noise.start();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      lastCar=null; lastPop=0;
    } catch { stop(); }
  }
  function stop(){
    if(!ctx)return;
    const old=ctx;ctx=null;
    master?.gain.setTargetAtTime(0,old.currentTime,.015);
    setTimeout(()=>old.close().catch(()=>{}),110);
    master=null;
  }
  function update(c,inside=false,traffic=null,cover=0){
    if(!ctx)return;
    const now=ctx.currentTime, v=Math.abs(c.speed);
    const set=(param,value,tau=.038)=>param.setTargetAtTime(value,now,tau);
    const load=c.braking?0:c.throttle, rev=c.rpm/8500;
    const cut=c.shift>.066?.27:1;
    const rpm=c.rpm + (1-load)*Math.sin(now*10.7)*21;
    for(const {crank,level,pipe} of banks){
      set(crank.frequency,rpm/120,.018);
      set(level.gain,(.20+.23*load+.095*rev)*cut,.018);
      set(pipe.frequency,(inside?.67:1)*(410+rev*2150+load*1750));
    }
    set(volume.gain,inside?.77:1);
    if(echo)set(echo.gain,cover*.2,.09);
    set(intake.g,.085*rev+.16*load);set(intake.hz,125+rpm*.093);
    const wind=c.highway?Math.min(1,v/(c.rush?ScenicDrive.rushLimit:ScenicDrive.beastLimit)):v/86;
    set(air.g,c.highway?.5*wind**.76:.38*wind**1.7);
    if(c.highway)set(air.hz,545+wind*720);
    set(boost.g,c.boosting?.19:0);
    const scrub=v*Math.abs(Math.sin(c.slip))+c.hand*load*4;
    const slide=c.air?0:Math.min(1,scrub*c.hand/14+(c.braking&&v>14?.18:0));
    set(slip.g,slide*.44);set(tyre.g,slide*.25);
    set(slip.hz,900+Math.min(v,110)*9+slide*155+Math.sin(now*24)*44);
    set(tyre.hz,650+slide*214+Math.sin(now*12)*29+Math.sin(now*3)*45);
    function impulse(p,peak,decay){
      p.cancelScheduledValues(now);p.setValueAtTime(peak,now);
      p.exponentialRampToValueAtTime(.0001,now+decay);
    }
    if(c===lastCar){
      if((shifts!==c.shifts&&v>11)||(throttle>.70&&load<.70&&rev>.58&&now-lastPop>.45)){
        impulse(dump.g,.82,.17);lastPop=now;
      }
      if(hits!==c.hits||jumps!==c.jumps)impulse(knock.g,1.35,.32);
      if(traffic&&traffic.passes!==passes){
        if(panPass)set(panPass.pan,traffic.side*.82,.01);
        passing.hz.cancelScheduledValues(now);
        passing.hz.setValueAtTime(800+v*8,now);
        passing.hz.exponentialRampToValueAtTime(230,now+.34);
        impulse(passing.g,.69,.42);
      }
    }
    passes=traffic?.passes||0;
    lastCar=c; shifts=c.shifts; hits=c.hits; jumps=c.jumps; throttle=load;
  }
  return {start,stop,update};
}
