// Small meshes over selected mapped building footprints. The local frame
// is the projected centre and long-edge bearing of the OSM outline, in
// metres. Heights and silhouettes are simplified for a cab at river level.
import {Builder,M,tint} from './mesh.js';
import {vadd,len,up} from './path.js';

function site(b,[x,y,angle],base=8.03){
 const c=Math.cos(angle),s=Math.sin(angle);
 const u=[c,0,-s],v=[-s,0,-c];
 const at=(a,z,h)=>[x+a*c-z*s,base+h,-y-a*s-z*c];
 function box(a,z,h,w,d,height,color,m=M.paint,ao=1){
    b.box(at(a,z,h),w,height,d,color,m,u,up,v,ao)
 }
 function segment(p,q,w,color,height=w){
    b.beam(at(...p),at(...q),w,color,M.paint,height)
 }
 return {at,box,segment,u,v}
}
function pane(b,A,B,C,D,bays,floors,color){
 b.quad(A,B,C,D,color,M.curtain,[0,0,bays,floors],[.68,.68,1,1])
}
function glazed(b,frame,ring,base,top,levels,color,bay=2.53){
 const {at}=frame,n=ring.length;
 const high=ring.map(([x,y],i)=>at(x,y,typeof top==='function'?top(x,y,i):top));
 for(let j=0;j<n;j++){
    const l=at(...ring[j],base),r=at(...ring[(j+1)%n],base);
    pane(b,l,r,high[(j+1)%n],high[j],Math.max(1,Math.round(len(l,r)/bay)),levels,color)
 }
 // All tower crowns here are convex.
 for(let j=1;j+1<n;j++)b.tri(high[0],high[j],high[j+1],0x6f767a);
 return high
}
const rect=(w,d,x=0,y=0)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]];

function assembly(b,source){
 const {at,box}=site(b,source);
 const granite=0xe3ddc9,bronze=0x71817a;
 // Stone terrace, deeply recessed ribbon glazing, 24 independent columns.
 box(0,-5,2.71,168,127,5.49,0xc6bea8,M.limestone);
 for(const side of [-1,1]){
    for(let i=0;i<7;i++)box(0,-5+side*(70.6-i*1.15),i*.36+.39,52,2,i*.72+.78,0xd9cfb8);
    box(0,-5+side*61.6,5.32,163,3.4,1.54,granite);
    for(let j=-1;j<=1;j+=2)box(80.6*j,-5+side*27,4.1,17.7,52.4,5.2,0xb9b3a4)
 }
 box(0,-5,20.64,142,104,31.2,0x3a4247);
 for(let level=0;level<5;level++){
    const h=6.3+level*6.1;
    box(0,-5,h,143.7,105.26,2.09,0xb0a999);
    for(let j=-1;j<=1;j+=2){
       for(let i=-17;i<=17;i++)box(i*4,-5+j*52.22,h+3.33,.39,1.34,4.79,bronze);
       for(let i=-12;i<=12;i++)box(j*71.19,-5+i*4,h+3.33,1.36,.39,4.79,bronze)
    }
 }
 for(let j=0;j<6;j++)for(let i=0;i<8;i++)if(i===0||i===7||!j||j===5){
    const x=(i-3.5)*21.97,y=(j-2.5)*22.71-5;
    box(x,y,21.69,3.97,4.04,32.5,granite);
    box(x,y,36.57,4.47,4.48,2.74,0xd6cab1);
    box(x,y,6.44,4.49,4.48,1.97,0xe2dac7)
 }
 box(0,-5,37.81,162.9,121.1,2.82,0x998f7e);
 box(0,-5,39.19,165.7,124.1,1.68,granite);
 box(0,-5,40.42,163.8,122.1,.99,0xc7c1aa);
 box(0,-5,41.6,114.1,87.48,2.18,0xc0bcaa);
 // 64 m base, oxidised copper ribs, shallow lantern and stepped drum.
 const profile=[[33.54,42],[33.52,44.17],[32,44.72],[31.63,49.32],[30,53.82],
    [26.5,58.57],[21.45,62.49],[15.16,65.34],[8.2,66.99],[2.86,67.3],[2.75,69.19],[0,69.19]];
 const point=(p,i)=>at(Math.cos(Math.PI*i/24)*p[0],Math.sin(Math.PI*i/24)*p[0]-5,p[1]);
 for(let j=0;j+1<profile.length;j++)for(let i=0;i<48;i++){
    const p=point(profile[j],i),q=point(profile[j],i+1);
    const r=point(profile[j+1],i+1),s=point(profile[j+1],i);
    const color=j<2?0x687574:j>=9?0x55625f:tint(0x69a998,i%3===0?.94:1);
    if(j===profile.length-2)b.tri(p,q,r,color);
    else b.quad(p,q,r,s,color);
    if(i%2===0&&j>1&&j<9)b.beam(p,s,.394,0x3a7169)
 }
}

function parc(b,source,height,floors){
 const frame=site(b,source),{at,box,segment}=frame;
 const red=0xc52925,shade=0x761c20;
 glazed(b,frame,[[-25,-26],[25,-26],[25,17],[17,30],[-16,30],[-25,17]],1,height-4.9,floors,0x587993);
 box(0,0,7.1,55,60,14.2,0x596b75);
 box(0,0,height-3.4,48.7,51.9,3.7,0x788897);
 box(0,0,height-.91,37,39,2.48,0x93a5ac);
 box(0,0,height+1.29,30,19,1.4,0x526172);
 // Paired red supports carry the two-level perimeter braces.
 for(const i of [-1,1])for(const j of [-1,1]){
    const z=j<0?-23:15,q=j<0?-27.04:30.8;
    box(i*24.9,z,height*.5,3.69,4.9,height+1.8,red);
    box(i*18.1,q,height*.5,3.94,3.03,height+.62,red);
    box(i*24.9,z,height+.36,4.21,5.28,.63,0xe2735b);
    segment([i*24.9,z,height-3.9],[i*18.1,q,height-3.9],2.81,red);
    if(i===1)continue;
    for(const t of [.18,.43,.697,.938]){
       const h=height*t;
       const chain=[[-18.1,q],[18.1,q]],across=[[j*26.37,-23],[j*26.37,15]];
       for(const [a,z] of [chain,across]){
          const spot=(u,v)=>[a[0]+(z[0]-a[0])*u,a[1]+(z[1]-a[1])*u,h+v];
          for(const h of [-2.8,4.8])segment(spot(0,h),spot(1,h),1.42,shade);
          for(let k=0;k<4;k++)segment(spot(k/4,k%2?4.76:-2.79),spot((k+1)/4,k%2?-2.79:4.76),1.65,red)
       }
    }
 }
 for(let i=0;i<4;i++){
    const x=-11+i*7.4;
    b.beam(at(x,30.47,11),at(x,30.47,height-4.14),1.33,0x586575)
 }
}

function financial(b,source,ring,H,n,rise,ink){
 const frame=site(b,source);
 const crest=(x,y)=>H-rise*(.5+x/74+y/102);
 const top=glazed(b,frame,ring,0,crest,n,ink);
 for(let i=0;i<top.length;i++){
    const scene=top[(i+1)%top.length];
    b.beam(top[i],scene,1.46,0xb4c1c4);
    b.beam(frame.at(...ring[i],0),top[i],1.56,0x9caaad);
    for(const z of [7,11,14])b.beam(vadd(top[i],up,-z),vadd(scene,up,-z),.8,0x637782)
 }
}
function gold(b,source){
 const {at}=site(b,source);
 // Flared lower floors on the ochre-glass Yeouido high rise.
 const levels=[[0,21.88],[9,21.47],[25,18.19],[51,14.71],[81,13.81],[241,13.46],[249,12.96]];
 for(let i=0;i+1<levels.length;i++){
    const [l,a]=levels[i],[h,z]=levels[i+1],lo=rect(59,2*a),hi=rect(59,2*z);
    for(let j=0;j<4;j++){
       const k=(j+1)%4;
       pane(b,at(...lo[j],l),at(...lo[k],l),at(...hi[k],h),at(...hi[j],h),j%2?12:23,(h-l)/4.15,0xcf9a51);
       b.beam(at(...lo[j],l),at(...hi[j],h),1.1,0xe0b868)
    }
 }
}
// The two districts have independent draw lists. A high rise occupies one
// entry even when its outline crosses a mesh cell boundary.
const anchors=new Set([874639189,874639190,621752526,621752527,621752528,500362301]);
export function specialBlock(geo,verts,height){
 if(!geo.sites||height<121)return 0;
 const x=verts[0],y=verts[1];
 if(height===189&&Math.abs(x+100)<120&&Math.abs(y+190)<116)return 175320352;
 if(x<13420||x>13942||y< -6300||y> -5840)return 0;
 let u=0,v=0;
 for(let j=0;j<verts.length;j+=2){u+=verts[j];v+=verts[j+1]}
 u*=2/verts.length;v*=2/verts.length;
 for(const i of anchors){
    const p=geo.sites[i];
    if(p&&Math.hypot(p[0]-u,p[1]-v)<19)return i
 }
 return 0
}

// The shared podium has the original outline. Only the slim Prime Center
// portion reaches the 39th floor. Draw the stack on the short trip as well.
export function primeCenter(b,mall){
 if(!mall)return;
 const frame=site(b,mall),{box,segment}=frame;
 const [x,y]=[-4,1];
 const ring=rect(39.6,53.7,x,y);
 glazed(b,frame,ring,0,185.9,39,0x65869e,2.12);
 const rim=0xbac1c2;
 for(const k of [-1,1]){
    for(const j of [-1,1]){
       box(x+19.7*j,y+k*26.77,96.87,2.073,2.91,185.92,rim);
       box(x+j*16.3,y+26.98*k,96.35,.833,.65,185.8,0x89989f);
       box(x+20.12*j,y+k*14.9,96,1.624,3.42,185.8,0x99a4a7)
    }
    for(let j=-2;j<=2;j++)box(x+6.11*j,y+k*26.98,98,.297,.52,174,0xa5b6ba);
    box(x+k*19.99,y,108.91,1.15,13.2,161.4,0x6a7f8e)
 }
 for(const h of [54.14,101.82,149.49,184.52,186.11]){
    box(x,y,h,41.14,55.74,1.14,rim);
    box(x,y,h-.87,40.74,55.35,.57,0x435261)
 }
 box(x,y,186.93,40.7,54,2.57,0x687b88);
 box(x,y,188.69,36.45,49.83,1.62,0xc7c8c0);
 box(x,y,190.76,23.21,21.36,2.79,0x7f8c91);
 segment([x,y,192],[x,y,197.3],.417,0x747b77)
}

// Northern channel, at the centre of the road pair between Bamseom and Mapo.
// Calibrated from the bridge centreline crossing the archived water polygon.
const arch=[12740.99,-7556.46,.615184];
export function openSpan(p){
 if(Math.abs(p[0]-arch[0])>93||Math.abs(p[2]+arch[1])>92)return false;
 const x=p[0]-arch[0],y=-p[2]-arch[1];
 return Math.abs(.817*x+.577*y)<73&&Math.abs(.817*y-.577*x)<26
}
function riverArch(b){
 const {box,segment}=site(b,arch,13.69);
 const red=0xc83626;
 for(const sign of [-1,1]){
    const dy=sign*10.93;
    const archPoint=x=>[x,dy*(1-.105*(1-(x/75)**2)),1.09+28.6*(1-(x/75)**2)];
    box(0,dy,-.34,150,1.37,1.99,red);
    for(let j=0;j<28;j++){
       const x=-75+j*150/28;
       segment(archPoint(x),archPoint(x+150/28),1.41,red,1.98);
       if(j)segment(archPoint(x),[x+(j%2?-4.96:4.96),dy,.04],.257,0x898480);
       if(sign===1&&j>=5&&j<=23&&j%2===0){
          const p=archPoint(x);
          segment(p,[p[0],-p[1],p[2]],.899,red)
       }
    }
    box(sign*75,0,-2.1,6.7,27.4,2.68,0x9a9184);
    for(let i of [-1,1])box(sign*75,i*6.3,-6.97,4.2,4.85,8.51,0xa9a9a0)
 }
}
// Faceted shell over the mapped Gocheok stadium footprint. The roof
// rises from a glazed drum, with radial seams and a narrow roof light.
function skyDome(b,[x,y,height]){
 const ring=[[0,.88],[15,1],[24,1],[30,.98],[39,.91],[49,.76],[57,.52],[height,.18]];
 const point=([h,r],i)=>[x+101*r*Math.cos(i*Math.PI/32),8.11+h,-y-89*r*Math.sin(i*Math.PI/32)];
 for(let i=0;i<64;i++){
    for(let j=1;j<ring.length;j++){
       const a=ring[j-1],z=ring[j];
       b.quad(point(a,i),point(a,i+1),point(z,i+1),point(z,i),
          j===2?0x497189:j<4?0xa9b5bf:0xe1e4e7,j===2?M.glass:M.metal);
       if(i%2===0)b.beam(point(a,i),point(z,i),.46,0x889cae,M.metal)
    }
    if(i%2===0){
       b.beam(point([24,1.005],i),point([24,1.005],i+2),.49,0x8ae4ff,M.accentLamp);
       b.beam(point([14,1.005],i),point([14,1.005],i+2),.42,0xffe5a4,M.accentLamp);
       b.beam(point([0,1.055],i),point([24,1],i),1.46,0xe4e5e8,M.concrete)
    }
    b.tri(point(ring.at(-1),i),point(ring.at(-1),i+1),[x,height+8.6,-y],0xb4cad6,M.metal)
 }
}
// The centres and bearings follow the projected Korean OSM extract.
// For over-track stations the concourse starts above the contact wires.
export const precincts=[
 ['bucheonMall','부천역',27119,-7717,2.478,110,62,34,0x954a36,'station'],
 ['techno','테크노마트',17499,-5633,1.649,137,76,55,0x286794,'electronics'],
 ['dcube','디큐브시티',17485,-5858,.239,121,86,31,0x30586a,'curve'],
 ['times','타임스퀘어',15911,-6092,2.787,269,123,33,0x734d44,'arcade'],
 ['lotte','롯데백화점',15695,-5855,.015,182,41,37,0x913849,'station'],
 ['market','노량진수산시장',13372,-4478,2.864,278,67,27,0x076990,'market'],
 ['ipark','아이파크몰',10495,-4882,.267,279,148,46,0xb83e39,'station'],
 ['mario','마리오아울렛',19230,-2993,3.003,106,31,60,0xb64737,'outlet'],
 ['mario3','마리오아울렛',19355,-3025,3.003,72,59,75,0xb64737,'outlet'],
 ['hyundai','현대아울렛',19073,-2785,1.663,109,64,91,0x1e665f,'outlet']
];
const ash=0xd6d6d1,slate=0x45566a;
function precinct(b,[key,,x,y,angle,w,d,h,color,style]){
 const frame=site(b,[x,y,angle]),{box,at}=frame;
 const over=style==='station',market=style==='market',base=over?14:0;
 const glass=market?0x467e99:style==='outlet'?0x526578:0x52748a;
 const floors=Math.round((h-base)/4.3);
 glazed(b,frame,rect(w,d),base,h,floors,glass);
 for(const sign of [-1,1]){
    const z=sign*(d/2+.42);
    box(0,z,h-4,w+1,1,8,ash);
    box(0,z*1.01,h-7.8,w+1,1,.32,0xffdd91,M.accentLamp);
    const n=Math.ceil(w/(market?8:13));
    for(let i=0;i<=n;i++){
       const a=(i/n-.5)*w;
       const opaque=!market&&i%4===1;
       box(a,z,(base+h-7)/2,opaque?6.6:1.3,1.19,h-base-7,opaque?color:ash);
       if(market||i%3===0)box(a,z+sign*.76,(base+h-7)/2,.21,.32,h-base-7,0xb9ebff,M.accentLamp)
    }
    for(let j=1;j<floors-1;j++)box(0,z,base+j*4.3,w,.86,market?1.83:.72,market?ash:slate);
    box(0,z+sign*2,base+4,w+3,5,.66,slate);
    box(0,z+sign*4.4,base+3.85,w+3,.3,.18,0xffe8bb,M.accentLamp);
    if(over)for(let a=-w/2+6;a<w/2;a+=22)box(a,z,base/2,2.2,2.2,base,ash);
    for(let j=0;j<6;j++)box(sign*(w*.5+.16),0,h-j*1.2,d*.012,d+1,.63,j===4?color:ash)
 }
 for(let i=-w*.34;i<w*.4;i+=14)box(i,0,h+1,8,d*.26,2,slate);
 if(market){
    for(let i=-8;i<=8;i++){
       const a=i*15;
       for(const side of [-1,1]){
          b.beam(at(a,0,h+6),at(a+side*7.52,0,h+.2),d*.89,side<0?0xe0eaed:0x668c98,M.metal,1);
          box(a+side*7.4,0,h+.5,.51,d*.93,.65,ash)
       }
    }
 }else if(style==='arcade'||style==='curve'||key==='ipark'){
    const radius=Math.min(36,d*.33),cx=w*.2;
    const ring=Array.from({length:28},(_,i)=>[cx+radius*Math.cos(i*Math.PI/14),radius*Math.sin(i*Math.PI/14)]);
    glazed(b,frame,ring,h,h+9,2,0x85adc7);
    for(const [u,v] of ring)b.beam(at(u,v,h+9.13),at(cx,0,h+12),.6,ash);
    for(let i=0;i<28;i++)b.tri(at(...ring[i],h+9),at(...ring[(i+1)%28],h+9),at(cx,0,h+12),0x83a0aa,M.glass)
 }
}
function hubTowers(b){
 const frame=site(b,[17481,-5847,.206]),{box,at}=frame;
 const ring=Array.from({length:32},(_,i)=>[33*Math.cos(i*Math.PI/16),28*Math.sin(i*Math.PI/16)]);
 glazed(b,frame,ring,31,188,40,0x6089a0);
 for(const [x,y] of ring){
    const h=196+x*.19;
    b.beam(at(x,y,31),at(x,y,h),.75,0xbad2db,M.metal);
    b.beam(at(x,y,187),at(x,y,h),1.1,0x88efff,M.accentLamp)
 }
 box(0,0,190,31,25,5,slate);
 const west=site(b,[17458,-5700,.084]);
 glazed(b,west,rect(43,34),0,180,40,0x457088);
 for(const s of [-1,1]){
    west.box(s*21,0,91,2.3,36,182,ash);
    west.box(0,s*17,178,44,1.4,4,0xb5f1ff,M.accentLamp)
 }
}
export function districtSigns(b,tiles){
 for(const [key,,x,y,angle,w,d,h] of precincts){
    const {at,u}=site(b,[x,y,angle]);
    const width=Math.min(44,w*.55);
    for(const side of [-1,1]){
       b.card(at(0,side*(d/2+1.3),h-3.9),width,6.8,u.map(a=>-a*side),up,0xffffff,M.display,tiles[key])
    }
 }
}


// Parked high-speed set on the straight siding south of the main platforms.
function yongsan(b){
 const {at,box}=site(b,[10683.8,-4887.6,.264],8.64);
 const white=0xe3ebef,blue=0x224582;
 for(let j=0;j<10;j++){
    const x=-66-20*j;
    const cab=j===0||j===9,dir=j===0?1:-1;
    const mid=cab?x-dir*3:x,len=cab?13.7:19.7;
    box(mid,0,2.22,len,3.02,3.16,white);
    box(mid,0,1.03,len,3.07,.64,blue);
    box(mid,0,3.8,len-.3,2.78,.24,0x748a99);
    for(const k of [-1,1]){
       box(mid,k*1.52,2.73,len,.05,1.08,0x27405b);
       box(mid,k*1.53,2.04,len,.06,.16,0x3a96c9);
       for(let a=-len/2+1;a<len/2;a+=1.76)box(mid+a,k*1.56,2.73,.11,.06,1.09,blue);
       box(x+k*6.2,0,.46,3.74,2.81,.88,0x343e4b)
    }
    if(cab)for(let i=0;i<9;i++){
       const h=3.26-2.24*i/8;
       box(x+dir*(4.2+.66*i),0,.68+h/2,.74,3-.016*i*i,h,i<4?blue:white);
       if(i>1&&i<6)box(x+dir*(4.2+.66*i),0,.72+h,.69,2.42,.11,0x142b3e)
    }
 }
 // Island canopy and lighting beside the set.
 for(let s=-330;s<0;s+=15){
    box(s,5.7,1,15,6,2,ash);
    box(s,5.7,4,.45,.45,6,slate);
    box(s,5.7,7,15,5.8,.47,0x758798);
    box(s,3.6,6.71,14,.3,.09,0xffebb8,M.accentLamp)
 }
}
export function ferry(){
 const b=new Builder();
 const {box,segment}=site(b,[0,0,0],0);
 box(0,0,.3,43,10,2.1,0x26395b);
 box(0,0,1.24,43.2,10.2,.5,0xd6594b);
 for(let i=0;i<3;i++){
    const w=38-i*8,x=-2*i;
    box(x,0,2.78+i*2.62,w,8-i,2.56,0xe8e5de);
    for(const sign of [-1,1]){
       for(let j=1;j<w-1;j+=2.3)box(x+j-w/2,sign*(4.03-i*.5),2.97+i*2.62,1.83,.1,1.29,0x395469);
       box(x,sign*(4.17-i*.5),3.87+i*2.62,w,.2,.16,0xffd790,M.accentLamp)
    }
    box(x,0,4+i*2.62,w+2,9-i,.28,0xfffaf2)
 }
 box(0,0,11,.23,.23,4,slate);
 for(const sign of [-1,1])segment([-20,4*sign,9],[0,0,13],.13,0xf4dfbe);
 return b
}

export function* skyline(b,geo){
 if(geo.dome){
    skyDome(b,geo.dome);yield;
    for(const block of precincts){precinct(b,block);yield}
    hubTowers(b);yield;
    yongsan(b);yield
 }
 const m=geo.sites;
 if(!m?.[270596342])return;
 if(!geo.dome)assembly(b,m[270596342]);yield;
 parc(b,m[874639189],322,69);parc(b,m[874639190],256,53);yield;
 financial(b,m[621752526],[[17,-29],[17,15],[3,30],[-16,30],[-15,-26]],185,32,10,0x849eb5);
 financial(b,m[621752527],[[21,-6],[21,28],[1,28],[-19,11],[-19,-32],[-9,-32]],176,29,9,0x7794b0);
 financial(b,m[621752528],[[30,-20],[27,18],[-34,17],[-34,2],[-12,-20]],283,56,17,0x88a3b6);
 financial(b,m[500362301],[[25,-35],[25,36],[-24,36],[-27,-31],[-23,-35]],199,38,4,0x717e8c);
 gold(b,m[64989671]);if(!geo.dome)riverArch(b)
}
