// The swing has a single overhead swivel. Reserve its full footprint so
// standing up always restores the clear spot the visitor came from.
export const swing=[3,2,12],posts=[[.45,10.15],[.45,13.85],[6.55,10.15],[6.55,13.85]];
export function guardPavilion(block,y){
  for(const [x,z] of posts)block(x,z,.48,.48,y,3.56);
  block(swing[1],swing[2],2,2.66,y,2.5);
}
export function swingMotion(){
  let angle=0,velocity=0,yaw=0,cloth=0;
  return {
    push(){velocity=Math.sign(velocity||1)*.46},
    move(dt,open,turn,seated,reduced){
      const blend=reduced?1:1-Math.exp(-6*dt);
      yaw+=((seated?turn:0)*Math.PI/4-yaw)*blend;
      cloth+=(Number(open)-cloth)*blend;
      if(reduced)angle=velocity=0;
      // The pendulum length runs from the pivot to the cushion.
      for(let left=dt;left>0;left-=1/90){
        const h=Math.min(left,1/90);
        velocity-=(9.81/2.63*Math.sin(angle)+(seated?.48:3.2)*velocity)*h;
        angle+=velocity*h;
        if(Math.abs(angle)>.215){
          angle=Math.sign(angle)*.215;velocity=0;
        }
      }
      return {angle,yaw,cloth};
    },
  };
}
