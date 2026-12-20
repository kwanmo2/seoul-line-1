import {Builder,M} from './mesh.js';
import {smooth} from './sim.js';

// Local X points towards the snout. Feet pivot below the hip.
export function dinosaur(leg=false){
 const b=new Builder(),jade=0x218679,green=0x45ba8a,belly=0xffd58b,flame=0xf7884b;
 const box=(x,y,z,w,h,d,c)=>b.box([x,y,z],w,h,d,c,M.paint);
 if(leg){
    box(0,-.62,0,1.25,1.76,.76,jade);
    box(-.21,-1.8,0,.72,1.25,.62,green);
    box(.21,-2.46,0,1.59,.48,.82,jade);
    for(const z of [-.24,0,.24])box(1.04,-2.52,z,.4,.27,.16,belly);
    return b
 }
 box(0,3.5,0,4.2,2.7,2.6,green);
 box(.47,2.27,0,3.25,.65,2.04,belly);
 box(1.5,4.83,0,1.95,2.19,2,green);
 box(2.81,6.4,0,3.83,2.3,2.61,green);
 box(4.19,6.13,0,2.64,1.42,2.42,green);
 box(3.91,5.25,0,2.74,.49,2.05,0x582f43);
 box(3.72,4.91,0,3.09,.42,2.17,belly);
 for(const side of [-1,1]){
    box(2.91,6.88,side*1.33,.89,.91,.16,0xfffaef);
    box(3.08,6.83,side*1.43,.45,.56,.09,0x182636);
    box(3.19,6.99,side*1.49,.14,.14,.05,0xffffff);
    box(5.06,6.48,side*1.23,.23,.18,.08,jade);
    for(let i=0;i<5;i++)box(3.28+i*.46,5.36,side*1.08,.21,.32,.17,0xfffaee);
    box(2.03,3.61,side*1.37,1.76,.48,.48,jade);
    box(2.84,3.35,side*1.37,.42,.71,.5,green);
    for(let i=0;i<4;i++)box(-1.55+i*.8,4.35,side*1.31,.37,.52,.07,jade)
 }
 for(let i=0;i<7;i++){
    const size=2.21-i*.29;
    box(-2.21-i*.74,3.37-.38*Math.sin(i*.7),0,1.17,size,size,green);
    box(-2.21-i*.74,3.37-.38*Math.sin(i*.7)+size/2,0,.5,.72-i*.064,.57,flame)
 }
 for(let i=0;i<5;i++)box(-1.42+i*.72,[5,5,5,6,7.63][i],0,.56,.86,.71,flame);
 return b
}

export function slipPose(t){
 const fall=smooth(.85,1.53,t)-smooth(2.8,4.06,t);
 const slide=smooth(.62,1.29,t)-smooth(3.16,4.14,t);
 const retreat=smooth(0,.86,t)-smooth(4.06,5,t);
 return {angle:fall*1.49,along:1.17+1.87*retreat-slide*.55,step:Math.sin(retreat*Math.PI*3)*.52,lift:.19*fall,
   bend:.55*(smooth(.7,1.1,t)-smooth(1.1,1.52,t)+smooth(2.68,3.53,t)-smooth(3.53,4.3,t))}
}
