import {M} from './mesh.js';
import {smooth} from './sim.js';
import {up,unit,cross,sub} from './path.js';
import {carPitch} from './consist.js';

// All distances on the parallel lines use the eastbound centre line.
// Join the two tracks already modelled on the lower deck at Guil.
export function expressX(s,lane){
 const bridge=smooth(1512,1800,s)*(1-smooth(2820,3156,s));
 return 14+lane*12-8.5*bridge
}

export function divergingX(s,back){
 const local=back?-4.5:0;
 const blend=smooth(1320,1494,s)*(1-smooth(3216,3432,s));
 return local+(expressX(s,0)-local)*blend
}
function track(r,s,t,x,detail,branch=false){
 const beam=(offset,h,w,y,c,m)=>r.b.beam(r.pos(s,x(s)+offset,h),r.pos(t,x(t)+offset,h),w,c,m,y);
 if(!branch){
    beam(0,-.96,4.85,1.2,0x796f63,M.stone);
    for(const side of [-1,1]){
       const slope=(d,edge)=>r.pos(d,x(d)+side*(edge?3.19:2.4),edge?8.08-r.a.at(d)[1]:-.355);
       r.b.quad(slope(s,false),slope(t,false),slope(t,true),slope(s,true),0x776c5c,M.dirt)
    }
 }
 else beam(0,-.68,3.3,.58,0x847b70,M.stone);
 for(const side of [-.75,.75]){
    beam(side,-.087,.112,.163,0x76695b,M.metal);
    if(detail)beam(side,-.014,.087,.031,0xc2c6c7,M.metal)
 }
 beam(0,5.21,.043,.043,0x333438,M.wire);
 if(detail)for(let d=s;d<t;d++)r.box(d,x(d),-.26,2.56,.19,.24,0xa2978a,M.concrete)
}
export function junction(r,from,to,detail){
 for(let s=from;s<to;s+=6){
    if(!r.a.data.branch&&s>=1800&&s<2820)continue;
    if(r.a.data.branch&&s<3486){
       for(const lane of [0,1])track(r,s,s+6,()=>14+lane*12,detail);
       continue
    }
    const t=s+6;
    for(const lane of [0,1])track(r,s,t,d=>expressX(d,lane),detail);
    if(s>=10020&&s<11050){
       for(const x of [14,26]){
          r.slab(s,t,x,-1.8,4.97,1.31,0x586772,M.metal);
          if(s%54===0){
             r.box(s,x,-7.92,3.45,12.5,2.89,0xaca89a,M.concrete);
             r.box(s,x,-2.82,5.26,.93,3.13,0xc2bdb6,M.concrete)
          }
       }
    }
    const yard=s>=3024&&s<4212;
    if(yard){
       const fork=d=>smooth(3024,3468,d);
       for(const lane of [0,1]){
          const x=d=>26+(1-smooth(3792,4212,d))*(6+lane*12+60*(1-fork(d)));
          track(r,s,t,x,detail)
       }
    }
    if(detail&&(s===3258||s===4068)){
       const west=s===4068,center=west?-4.5:0,side=west?-1:1;
       r.box(s,center+side*1.28,-.02,.61,.26,1.09,0x4b5156,M.metal);
       r.box(s,center+side*1.28,.12,.54,.035,.94,0xeaa535,M.paint);
       for(const offset of [-.34,.34])
          r.box(s+offset,center+side*.69,-.07,1.56,.053,.078,0x3b3936,M.metal);
       r.slab(s-3,s+3,center+side*.56,-.07,.097,.115,0x777570,M.metal)
    }
    if(s===3024)for(const x of [92,104]){
       r.box(s,x,.51,2.76,.24,.33,0xdf5339,M.metal);
       for(const sign of [-1,1])r.box(s, x+sign*.75,.26,.18,.61,.21,0x454b51,M.metal)
    }
    if(s>=1320&&s<1494||s>=3216&&s<3432)
       for(const back of [false,true])track(r,s,t,d=>divergingX(d,back),detail,true);
    if(s>=3972&&s<4128)track(r,s,t,d=>-4.5*smooth(3972,4128,d),detail,true);
    if(s>=3780&&s<3960)track(r,s,t,d=>14+12*smooth(3780,3960,d),detail,true);
    if(s%36===0){
       const left=expressX(s,0)-2.55,right=expressX(s,1)+2.55;
       for(const x of [left,right]){
          if(x===left&&s>3312&&s<3432||x===right&&s>3900&&s<4212)continue;
          r.box(s,x,3.05,.17,6.66,.18,0x7e8788,M.metal)
       }
       r.box(s,(left+right)/2,6.21,right-left+.6,.27,.19,0x7e8788,M.metal);
       for(const lane of [0,1])r.box(s,expressX(s,lane),5.71,.052,1,.052,0x373d40,M.metal)
    }
    if(s<3486||s>=3720)continue;
    for(const center of [20,38]){
       r.slab(s,t,center,.32,8.5,1.67,0xaba9a4,M.concrete);
       for(const sign of [-1,1]){
          r.slab(s,t,center+sign*3.68,1.17,.33,.039,0xffbf37,M.tactile);
          r.slab(s,t,center+sign*3.94,5.45,.24,.4,0x214685,M.metal);
          r.slab(s,t,center+sign*2.8,5.28,.13,.06,0xfff5df,M.light)
       }
       r.slab(s,t,center,5.66,8.15,.27,0xc3cbcd,M.metal);
       if(s%12===0){
          r.box(s,center,3.32,.39,4.37,.39,0x81939e,M.metal);
          r.box(s,center,5.24,7.9,.24,.19,0x7a8b99,M.metal);
          for(const sign of [-1,1])r.b.beam(r.pos(s,center,4),r.pos(s,center+3*sign,5.29),.132,0x536879,M.metal);
          if(s%36===0)r.face(s-.22,center,4.42,4.2,.91,0xffffff,M.display,r.tiles[r.guro])
       }
    }
 }
}

// Staggered through services. Keep the nearest train on each line, with
// enough separation to put the wrap outside both camera and audio range.
export function expressFront(time,near,lane){
 const seconds=time-19*3600,spacing=2520;
 const origin=lane?2230+(seconds-180)*23.8:3380-(seconds-292)*22;
 return origin+spacing*Math.round((near-origin)/spacing)
}
export function* expressCars(path,time,near){
 for(const lane of [0,1]){
    const dir=lane?1:-1,front=expressFront(time,near,lane);
    if(Math.abs(front-near)>900)continue;
    const at=d=>path.pose(d).point(path.data.branch?14+lane*12:expressX(d-(path.data.offset||0),lane),0);
    let d=front,p=at(d);
    for(let j=0;j<10;j++){
       if(d<path.data.start+40||d>path.end+900)break;
       let step=carPitch,end;
       for(let k=0;k<4;k++){
          end=at(d-dir*step);
          if(k<3)step*=carPitch/Math.max(.1,Math.hypot(...sub(p,end)))
       }
       const tail=j===9,f=unit(tail?sub(end,p):sub(p,end)),r=unit(cross(up,f));
       yield {j,tail,d,lane,p:tail?end:p,r,u:cross(f,r),f};
       d-=dir*step;p=end
    }
 }
}
