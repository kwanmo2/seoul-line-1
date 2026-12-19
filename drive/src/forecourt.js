import {M} from './mesh.js';
import {up,vadd,cross,unit} from './path.js';
import {hospitalSite} from './sights.js';

// Local metres along the frontage and out towards the access road.
const right=unit([.85,0,.53]);
const estate={center:[20535,8.11,5321],right,front:cross(right,up)};
function layout(home){
 const site=home?estate:hospitalSite;
 const x0=home?-135:-15,count=home?15:10;
 const road=home?12:14;
 return {...site,x0,count,road}
}

export function forecourt(b,home,tiles){
 const {right:r,front:f,center,x0,count,road}=layout(home);
 // Hospital geometry already uses its frontage as its model transform.
 const box=(x,y,z,w,h,d,color,mat=M.paint)=>{
    if(home)b.box(vadd(vadd(vadd(center,r,x),up,y),f,z),w,h,d,color,mat,r,up,f);
    else b.box([x,y,z],w,h,d,color,mat)
 };
 const white=0xeeeade,iron=0x384c57;
 const mid=x0+count*1.4;
 box(mid,.05,road+3,count*2.8+3,.12,13,0x454e58,M.metal);
 box(mid,.09,road-4.8,count*2.8+4,.21,3.3,0xb5afa4,M.concrete);
 for(let i=0;i<=count;i++){
    const x=x0+i*2.8;
    box(x,.13,road+6.1,.09,.03,5.4,white);
    if(i<count)box(x+1.4,.135,road,.96,.045,.095,0xedbd63);
    if(i%4===0){
       box(x,2.41,road-3.5,.11,4.7,.11,iron);
       box(x,4.8,road-3.3,.63,.13,.73,0xffdfa4,M.light)
    }
 }
 if(home){
    // West entry, guard booth, canopy and marked pedestrian crossing.
    box(-84,.05,25,8,.13,26,0x535964,M.metal);
    box(-88.4,.051,12,11.8,.13,5.5,0x535964,M.metal);
    for(let i=-3;i<=3;i++)box(-84+i,.15,30,.53,.04,3.3,white);
    for(const x of [-88.5,-79.5])box(x,2.5,24,.97,5,1.23,iron);
    box(-84,5.09,24,11,1.25,1.64,0x24544f);
    b.card(vadd(vadd(vadd(center,r,-84),up,5.09),f,24.86),7.5,1.15,r,up,white,M.display,tiles.hometown);
    box(-91,1.51,24,4.2,3,3.4,white);
    box(-91,2,24,4.3,1.24,3.5,0x335364);
    box(-91,3.04,24,5,.34,4.1,iron);
    for(const x of [-124,-104])box(x,.5,23,18,.94,1.13,0x35583f);
 }else{
    box(17.4,.05,road,8.4,.12,6.8,0x454e58,M.metal);
    for(let i=0;i<7;i++)box(2,.15,road-2.7+i*.85,3.15,.04,.44,white);
    // A small pharmacy next to the pedestrian entrance.
    box(-22,3,1,9,6,10,0xd7cdbe,M.concrete);
    box(-22,1.76,6.09,8.3,3.35,.18,0x405d67);
    for(let i=-3;i<=3;i++)box(-22+i*1.14,1.76,6.2,.074,3.4,.08,white);
    box(-22,4.42,6.15,9,1.78,.39,0x176a64);
    box(-22,6,1,9.42,.29,10.4,iron);
    b.card([-22,4.42,6.37],8.87,1.68,[1,0,0],up,white,M.display,tiles.pharmacy);
    for(const x of [-13,-8,7,12]){
       box(x,.52,9.43,.18,1,.18,iron);
       box(x,.91,9.43,.2,.13,.2,0xffbf41,M.light)
    }
 }
}

// Local access traffic and pavement walkers share the frontage axes.
export function streetLife(home,seconds,car,pedestrian,drive){
 const {right,front,center,x0,count,road}=layout(home);
 const at=(x,y,z)=>vadd(vadd(vadd(center,right,x),up,y),front,z);
 for(let j=0;j<count;j++){
    const x=x0+1.4+j*2.8;
    if(j%5===1||(!home&&Math.abs(x-2)<2.5))continue;
    const sign=j%3?-1:1;
    car((j*7+2)%4,at(x,.13,road+6.1),right.map(v=>v*sign),front.map(v=>v*sign))
 }
 if(drive)for(const dir of [-1,1]){
    const span=count*2.8;
    const x=x0+(seconds*(dir>0?4:3.5)+span*.43)%span;
    drive(dir>0?0:2,at(dir>0?x:2*x0+span-x,.13,road+dir*1.46),
       front.map(v=>-dir*v),right.map(v=>dir*v))
 }
 for(let i=0;i<5;i++){
    const span=count*2.65,d=(seconds*(1.07+i*.066)+i*11)%(span*2);
    const x=x0+Math.min(d,2*span-d);
    pedestrian(i,at(x,.21,road-5.65+i*.4),right,front,d<span?0:Math.PI,d*4.9)
 }
}
