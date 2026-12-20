import {M} from './mesh.js';
import {smooth} from './sim.js';

// The Incheon local climbs above the express pair. Blend in world space
// from the ordinary return line and keep the train and the deck coincident.
export function returnPosition(path,s){
 if(path.data.outbound){
    const point=path.data.outbound.at(path.data.mirror-s);
    point[3]=s;
    return point
 }
 const k=path.pose(s);
 s-=path.data.offset||0;
 if(path.data.line!==1||path.data.branch||s<1494||s>3198)return k.point(k.op,0);
 const height=10.4*smooth(1494,1962,s)*(1-smooth(2700,3198,s));
 const shift=smooth(1884,2094,s)*(1-smooth(2424,2772,s));
 return k.point(k.op+(15.2-k.op)*shift,height)
}
const concrete=0x949895,steel=0x516c77,blue=0x21488c,cream=0xd5d8d1;
export function guilBridge(r,s,t,detail,reverse=false){
 const {a,b}=r;
 const local=s-(a.data.offset||0);
 const station=local>=2094&&local<2316;
 const signKey='green'+(reverse?a.data.stations.length-1-a.data.stations.findIndex(o=>o.id===142):a.data.stations.findIndex(o=>o.id===142));
 const point=(d,x,h)=>{
    const k=a.frame(d),p=returnPosition(a,d);
    return p.map((v,i)=>i<3?v+k.r[i]*x+k.u[i]*h:v)
 };
 const beam=(x,h,w,y,c,m=M.metal)=>b.beam(point(s,x,h),point(t,x,h),w,c,m,y);
 beam(0,-.76,5.28,.97,concrete,M.concrete);
 for(const sign of [-1,1]){
    beam(sign*.75,-.08,.12,.16,0x787678,M.rail);
    beam(sign*2,-1.66,.54,1.07,steel);
    if(!station||sign===-1){
       beam(sign*2.5,.04,.22,.74,cream);
       beam(sign*2.5,.88,.067,.067,steel);
       b.beam(point(s,sign*2.5,0),point(s,sign*2.5,.9),.066,steel)
    }
 }
 if(detail)for(let j=0;j<6;j++)b.beam(point(s+j,-1.24,-.21),point(s+j,1.24,-.21),.23,concrete,M.concrete,.13);
 beam(0,5.23,.04,.04,0x433e39);
 if(s%30===0){
    b.beam(point(s,-2.28,0),point(s,-2.28,6.14),.18,steel);
    b.beam(point(s,-2.28,5.81),point(s,.32,5.81),.143,steel);
    b.beam(point(s,0,5.81),point(s,0,5.23),.066,steel);
    // Portal supports leave the lower tracks open.
    const raised=local>=2094&&local<2400;
    const h=point(s,0,-2.36)[1]-a.at(s)[1];
    if(h>7.25){
       const left=raised?12:Math.min(-8,a.frame(s).op-3);
       const right=raised?22:21;
       r.box(s,(left+right)/2,h,right-left+1,.67,1.2,steel,M.metal);
       for(const x of [left,right])r.box(s,x,h/2-1,1.02,h+2,1.22,concrete,M.concrete)
    }else if(h>0){
       r.box(s,a.frame(s).op,h/2-1,1.2,h+2,1.18,concrete,M.concrete)
    }
 }
 if(local<1800||local>=2820)return;
 // The lower level has the Seoul local and two express tracks.
 r.slab(s,t,7,-.98,31,1.11,concrete,M.concrete);
 for(const x of [5.5,17.5]){
    for(const q of [-.75,.75])r.slab(s,t,x+q,-.085,.121,.17,0x8c8984,M.rail);
    for(let i=0;i<6;i++)r.box(s+i,x,-.26,2.48,.2,.25,concrete,M.concrete);
    r.slab(s,t,x,5.22,.046,.046,0x413a36,M.wire)
 }
 if(local>=2082&&local<2430){
    for(let x=-7;x<=22;x+=7)r.slab(s,t,x,-2.19,.7,1.53,steel,M.metal);
    if(s%30===0){
       r.box(s,7,-3.26,31,1.21,2.8,concrete,M.concrete);
       for(const x of [-4,8,19])r.box(s,x,-9.1,2.55,11.12,2.38,concrete,M.concrete)
    }
 }
 if(local>=2082&&local<2430){
    // Protected footway along the southern edge of the bridge.
    r.slab(s,t,24,-.57,4,.66,concrete,M.concrete);
    for(const x of [22.3,25.9]){
       r.box(s,x,.38,.092,1.24,.092,steel,M.metal);
       for(const h of [.16,.51,.92])r.slab(s,t,x,h,.063,.075,steel,M.metal)
    }
    r.slab(s,t,25.55,-1.69,.33,1.8,blue,M.metal);
    r.slab(s,t,25.54,-2.58,.62,.16,steel,M.metal);
    for(const x of [-7.78,23.35]){
       b.beam(r.pos(s,x,-.68),r.pos(t,x,-2.73),.23,steel,M.metal);
       b.beam(r.pos(s,x,-2.73),r.pos(t,x,-.68),.23,steel,M.metal)
    }
 }
 if(!station)return;
 if(local===2100||local===2298){
    // Glazed stair towers connect the footway and the upper local platform.
    r.box(s,24.71,7.98,3.1,16.48,9,0x57737e,M.metal);
    for(const d of [-4.48,-2.24,0,2.24,4.48])r.box(s+d,26.32,8,.17,16.6,.15,cream,M.metal);
    for(const h of [2.9,5.7,8.5,11.3,14.1,16.4])r.box(s,24.71,h,3.57,.26,9.3,cream,M.metal);
    r.box(s,24.71,16.84,3.75,.51,9.64,blue,M.metal);
    r.side(s,26.49,10,7.84,1.72,signKey,0,true,true)
 }
 // Island for the two express tracks, single faces at levels 1 and 2.
 for(const [x,h,w] of [[-4.73,0,6],[11.5,0,8.52],[20,10.4,6.12]]){
    r.slab(s,t,x,h+.36,w,1.59,0xa4a49e,M.concrete);
    r.plane(s,t,x-w/2,x+w/2,h+1.161,0xbcb8aa,M.terrazzo);
    for(const side of x<0?[1]:h?[-1]:[-1,1]){
       const edge=x+side*(w/2-.52);
       r.slab(s,t,edge,h+1.17,.31,.028,0xf5b428,M.tactile);
       if(x>0&&(!reverse||!h)||reverse&&x<0){
          r.wall(s,t,edge,h+1.2,h+3.35,0x597785,M.glass);
          r.slab(s,t,edge,h+3.45,.2,.27,blue,M.paint);
          for(let j=0;j<3;j++)r.box(s+2*j,edge,h+2.32,.14,2.27,.14,steel,M.metal)
       }
    }
    const post=x<0?-7.43:h?22.6:11.5;
    r.box(s,post,h+4.05,.29,5.95,.35,steel,M.metal);
    if(x<0||h){
       r.wall(s,t,post,h+1.22,h+5.3,0x517890,M.glass);
       for(const u of [1.4,2.03,4.9])r.slab(s,t,post,h+u,.14,.12,blue,M.paint)
    }
    r.slab(s,t,x,h+6.1,.16,.09,0xfff3da,M.light)
 }
 for(const [x,h,w] of [[6.9,7.16,30.2],[17.7,17.3,11.2]]){
    r.slab(s,t,x,h,w,.27,cream,M.metal);
    r.box(s,x,h-.32,w,.47,.19,steel,M.metal);
    for(const side of [-1,1])r.slab(s,t,x+side*w/2,h-.18,.17,.69,blue,M.paint);
    if(s%30===0)r.face(s-.16,x,h-.95,4.8,.74,0xffffff,M.display,r.tiles[h>10?'upper':signKey])
 }
 if(s%18===0){
    r.side(s,-6.98,3.16,4.31,.935,signKey,0,true,true);
    r.side(s,22.24,13.56,4.31,.935,'upper')
 }
}

