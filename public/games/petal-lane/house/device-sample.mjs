// Only imported by a standalone ?measure=1 visit. Keep bounded aggregates,
// never the player's route, input, name, guest data or device identifiers.
const round=n=>Math.round(n*100)/100;
export function frameSample(){
  const intervals=new Uint32Array(9901);
  let frames=0,elapsed=0,totalCalls=0,maxCalls=0,slowest=0,stalls=0,maxTriangles=0;
  function percentile(fraction){
    let left=Math.ceil(frames*fraction);
    if(!left)return null;
    for(let i=0;i<intervals.length;i++)if((left-=intervals[i])<=0)return i<=4000?i/4:1000+(i-4000)*10;
  }
  return {
    add(ms,calls,triangles){
      if(!Number.isFinite(ms)||ms<=0)return;
      // Quarter-millisecond bins for play, 10 ms bins for long stalls.
      intervals[ms<=1000?Math.round(ms*4):Math.min(9900,4000+Math.round((ms-1000)/10))]++;
      frames++;elapsed+=ms;
      if(ms>=100)stalls++;
      slowest=Math.max(slowest,ms);
      totalCalls+=calls;maxCalls=Math.max(maxCalls,calls);
      maxTriangles=Math.max(maxTriangles,triangles);
    },
    get ms(){return elapsed},
    report(){return {frames,activeSeconds:round(elapsed/1000),fps:elapsed?round(1000*frames/elapsed):null,
      medianMs:percentile(.5),p95Ms:percentile(.95),worstMs:round(slowest),stallsOverOrAt100ms:stalls,
      meanCalls:frames?round(totalCalls/frames):null,peakCalls:maxCalls,peakTriangles:maxTriangles}},
  };
}

// Logical, uncompressed texture storage requested by Three on WebGL 2.
// Count the actual mip dimensions (including 1 × N and odd-sized maps).
// This excludes driver padding, renderbuffers, geometry and JS heap.
export function mipBytes(width,height,levels,bpp){
  let total=0;
  for(let i=0;i<levels;i++){
    total+=width*height*bpp;
    width=Math.max(1,Math.floor(width/2));height=Math.max(1,Math.floor(height/2));
  }
  return total;
}
export function textureSample(gl){
  const sizes=new Map();
  for(const [bytes,names] of [[1,'R8'],[2,'RG8 R16F RGB565 RGBA4 RGB5_A1 DEPTH_COMPONENT16'],
    [3,'RGB8 SRGB8'],[4,'RGBA8 SRGB8_ALPHA8 R32F RG16F RGB10_A2 DEPTH_COMPONENT32F DEPTH24_STENCIL8'],
    [6,'RGB16F'],[8,'RG32F RGBA16F'],[12,'RGB32F'],[16,'RGBA32F']]){
    for(const key of names.split(' '))if(gl[key]!==undefined)sizes.set(gl[key],bytes);
  }
  let allocated,bindings,unit,total,peak,known,unknown;
  function reset(){
    allocated=new WeakMap();bindings=new Map();unit=gl.TEXTURE0;
    total=0;peak=0;known=0;unknown=0;
  }
  reset();
  function remove(t){
    if(!allocated.has(t))return;
    const bytes=allocated.get(t);
    if(bytes===null)unknown--;
    else {total-=bytes;known--}
    allocated.delete(t);
  }
  function record(target,bytes){
    const t=bindings.get(unit*65536+target);
    if(!t)return;
    remove(t);allocated.set(t,bytes);
    if(bytes===null)unknown++;
    else {total+=bytes;peak=Math.max(peak,total);known++}
  }
  // Observe this renderer only. Avoid synchronous readbacks during a walk.
  function hook(name,after){
    const original=gl[name];
    if(!original)return;
    gl[name]=function(){
      const result=original.apply(this,arguments);
      after.apply(null,arguments);
      return result;
    };
  }
  hook('activeTexture',value=>unit=value);
  hook('bindTexture',(target,t)=>bindings.set(unit*65536+target,t));
  hook('deleteTexture',remove);
  hook('texStorage2D',(target,levels,format,width,height)=>{
    const bpp=sizes.get(format),faces=target===gl.TEXTURE_CUBE_MAP?6:1;
    record(target,bpp?faces*mipBytes(width,height,levels,bpp):null);
  });
  // Do not guess sizes for mutable, compressed or three-dimensional images.
  for(const name of ['texImage2D','compressedTexImage2D','texStorage3D','texImage3D']){
    hook(name,target=>record(target>=gl.TEXTURE_CUBE_MAP_POSITIVE_X&&target<=gl.TEXTURE_CUBE_MAP_NEGATIVE_Z?
      gl.TEXTURE_CUBE_MAP:target,null));
  }
  return {reset,report:()=>({texturesMeasured:known,otherAllocations:unknown,
    estimatedMiB:round(total/1048576),peakEstimatedMiB:round(peak/1048576)})};
}
