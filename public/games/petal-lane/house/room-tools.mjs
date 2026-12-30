// Named, generous touch volumes. A linked visit has a translated scene root.
// Project the actual model, so the same targets work after a phone rotation.
export function hotSpots(){
  const targets=[];
  function add(node,id,x,y,z,r){
    targets.push({node,id,point:new THREE.Vector3(x,y,z),r});
  }
  function touch(camera,e,enabled){
    camera.updateMatrixWorld();
    let best=Infinity,action;
    const v=new THREE.Vector3();
    for(const {node,id,point,r} of targets){
      if(!enabled[id])continue;
      node.localToWorld(v.copy(point));
      const scale=innerHeight*camera.projectionMatrix.elements[5]/(2*camera.position.distanceTo(v));
      v.project(camera);
      if(v.z>1||v.z< -1)continue;
      const d=Math.hypot(e.clientX-innerWidth*(1+v.x)/2,e.clientY-innerHeight*(1-v.y)/2);
      if(d<=Math.max(23,r*scale)&&d<best){best=d;action=id}
    }
    return action;
  }
  return {add,touch,targets};
}
export const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export const moveTo=(a,b,n)=>a+Math.max(-n,Math.min(n,b-a));
// Create a local illustration on a plane. Lettering on physical signs is
// paired with a symbol and both scripts, independent of the current language.
export function plaque(k,x,y,z,w,en,ar,color='#793653'){
  const tex=Art.texture(768,208,(g,W,H)=>{
    g.fillStyle=color;g.fillRect(0,0,W,H);
    g.strokeStyle='#f6cd8d';g.lineWidth=6;g.strokeRect(8,8,W-16,H-16);
    g.textAlign='center';g.fillStyle='#fff7de';
    g.font='bold 72px Georgia,serif';g.fillText(en,W/2,89,W-48);
    g.direction='rtl';g.font='600 60px sans-serif';g.fillText(ar,W/2,170,W-48);
  });
  k.mesh(new THREE.PlaneGeometry(w,w*208/768),new THREE.MeshBasicMaterial({map:tex}),x,y,z);
}
