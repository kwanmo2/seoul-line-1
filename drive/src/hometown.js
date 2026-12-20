import {forecourt} from './forecourt.js';
import {Builder,M} from './mesh.js';
import {up,unit,cross,vadd,sub,rand} from './path.js';

// Use the long elevation of each OSM footprint as the local X axis.
// The rear elevator projection on 205 is separate from the main slab.
export function towers(geo){
 return Object.entries(geo.hometown||{}).map(([name,index])=>{
    const [,floors,height,ring,base]=geo.buildings[index];
    const points=[];
    for(let i=0;i<ring.length;i+=2)points.push([ring[i],base,-ring[i+1]]);
    let width=0,right;
    for(let i=0;i<points.length;i++){
       const edge=sub(points[(i+1)%points.length],points[i]),length=Math.hypot(...edge);
       if(length>width){width=length;right=unit(edge)}
    }
    if(right[0]<0)right=right.map(v=>-v);
    const front=cross(right,up);
    const span=axis=>{
       const ends=points.map(p=>p[0]*axis[0]+p[2]*axis[2]);
       const a=Math.min(...ends),b=Math.max(...ends);
       return [(a+b)/2,b-a]
    };
    const [x,w]=span(right),[z,d]=span(front);
    const center=vadd(vadd([0,base,0],right,x),front,z);
    const point=(x,y,z)=>vadd(vadd(vadd(center,right,x),up,y),front,z);
    return {name,index,floors,height,right,front,point,width:w,depth:Math.min(d,13.8)}
 })
}

function grounds(b,geo,plant,main){
 const rnd=rand(565082140);
 const world=(v,i)=>[v[i],8.22,-v[i+1]];
 const tree=(p,h)=>plant(p[0],-p[2],8.13,h,rnd);
 for(const v of geo.homeDrives){
    for(let i=2;i<v.length;i+=2){
       const p=world(v,i-2),q=world(v,i);
       b.beam(p,q,5.4,0x74797a,M.concrete,.15);
       const edge=sub(q,p),f=unit(edge),r=cross(f,up);
       for(let d=5;d<Math.hypot(...edge)-4;d+=8)
          tree(vadd(vadd(p,f,d),r,4.9),rnd(4,7.4))
    }
 }
 for(const [index,v] of geo.homeYards.entries()){
    const corners=[];
    for(let i=0;i<v.length;i+=2)corners.push(world(v,i));
    const center=corners.reduce((p,q)=>vadd(p,q,1/corners.length),[0,0,0]);
    const r=unit(sub(corners[2],corners[1])),f=cross(r,up);
    const at=(x,h,z)=>vadd(vadd(vadd(center,r,x),f,z),up,h);
    const box=(x,h,z,w,y,d,c)=>b.box(at(x,h,z),w,y,d,c,M.paint,r,up,f);
    for(let j=0;j<corners.length;j++){
       const p=corners[j],q=corners[(j+1)%corners.length];
       const normal=cross(sub(p,center),sub(q,center));
       const [a,c]=normal[1]>0?[p,q]:[q,p];
       b.tri(center,a,c,index?0xb78067:0x517c73,M.paint);
       b.beam(p,q,.34,0xc1b8a3,M.concrete,.27)
    }
    if(index===0){
       for(const sign of [-1,1]){
          box(0,.05,sign*7.3,29,.062,.19,0xf3edd8);
          box(sign*14.4,.05,0,.18,.062,14.6,0xf3edd8);
          box(sign*11.7,.037,0,5.2,.054,4.6,0x9c6255);
          box(sign*14.9,1.65,0,.17,3.3,.17,0x354955);
          box(sign*14.5,3.3,0,.17,1.1,1.76,0xf1eee5);
          for(let x=-15;x<=15;x+=3)box(x,1.37,sign*9,.095,2.74,.1,0x465958);
          for(const y of [1.1,2.7])box(0,y,sign*9,30,.08,.08,0x465958)
       }
       box(0,.05,0,.17,.064,14.6,0xf3edd8)
    }else{
       for(const x of [-3,3]){
          for(const a of [-1,1])for(const z of [-1,1])box(x+a,1.64,z,.18,3.28,.18,0xe9bd58);
          box(x,3.27,0,2.81,.38,2.81,x>0?0xc05741:0x3795a0);
          box(x,1.33,0,2.32,.26,2.32,0x427386);
          b.beam(at(x,1.43,1),at(x,.19,3.5),1.14,0xe9af48,M.paint,.18)
       }
       box(0,1.38,0,4.3,.18,1.1,0x5e97a1)
    }
 }
 for(let x=-112;x<57;x+=5.8){
    if(Math.abs(x+85)<5||x< -95)continue;
    tree(main.point(x,0,x< -29?23:39),rnd(5,9.7))
 }
 for(let z=9;z<45;z+=5)tree(main.point(-29,0,z),rnd(4,7))
}

export function* hometown(b,trim,geo,plant){
 if(!geo.hometown)return;
 const homes=towers(geo);
 grounds(b,geo,plant,homes.find(t=>t.name==='202'));
 yield;
 const ivory=0xeeeeec,slate=0x686a74,rose=0xae7970,mauve=0xb9aeb5,cream=0xf6f6f3;
 for(const {name,point,right,front,floors,height:h,width:w,depth:d} of homes){
    const box=(x,y,z,w,h,d,c,m=M.concrete,mesh=b)=>
       mesh.box(point(x,y,z),w,h,d,c,m,right,up,front);
    const level=h/floors,n=Math.round(w/8),pitch=(w-1.2)/n;
    box(0,h/2,0,w,h,d,ivory);
    box(0,2.05,0,w+.28,4.1,d+.29,slate);
    box(0,h+.27,0,w+.82,.64,d+.76,cream);
    box(0,h+.63,0,w-.46,.15,d-.47,0x969595);
    for(const side of [-1,1]){
       box(0,h+.77,side*(d/2+.41),w,.135,.17,0xffedce,M.accentLamp);
       box(side*(w/2+.13),h+.77,0,.14,.135,d+.89,0xffedce,M.accentLamp)
    }
    for(const side of [-1,1]){
       const dir=right.map(v=>v*side);
       const z=side*d/2;
       // Upper-storey repaint and stairwell windows from the 211 reference.
       const band=level*3,cap=h-level*2;
       for(let j=0;j<n;j++){
          const x=pitch*(j+.5-n/2),riser=j%2===0;
          const depth=riser?.79:.43;
          const face=z+side*(depth+.034);
          box(x,h/2,z+side*depth/2,pitch-.18,h,depth,ivory);
          const u=(+name-185)*128+4*j+(side<0?48:0);
          const pane=(bottom,top,color)=>b.card(point(x,(bottom+top)/2,face),pitch-.54,top-bottom,
             dir,up,color,M.flat,[u,bottom/level,u+3,top/level]);
          if(riser){
             pane(0,cap-2*band,ivory);
             pane(cap-2*band,cap-band,mauve);
             pane(cap-band,cap,rose);
             pane(cap,h,ivory);
             box(x,h/2,face+side*.14,1.65,h,.31,cream);
             for(let i=0;i<floors;i++){
                b.card(point(x,(i+.54)*level,face+side*.33),1.24,level*.69,dir,up,0x516375,M.glass);
                box(x,(i+.54)*level,face+side*.36,.057,level*.69,.06,slate,M.metal,trim)
             }
          }else pane(0,h,cream);
          if(riser&&side<0){
             box(x,h+1.79,-d*.21,4.46,2.73,4.54,ivory);
             box(x,h+3.19,-d*.21,4.81,.23,4.9,slate);
             box(x,1.69,z-1.06,3.76,3.37,1.32,slate);
             box(x,3.39,z-2.13,5.24,.31,3.78,cream);
             box(x,3.18,z-3.91,4.98,.105,.12,0xffd89f,M.accentLamp);
             for(const a of [-1,1])box(x+a*2,1.63,z-3.54,.25,3.26,.24,slate)
          }
          for(let i=1;i<floors;i++){
             const y=i*level;
             box(x,y,z+side*(depth+.09),pitch-.14,.17,.34,riser&&y<cap&&y>cap-2*band?y>=cap-band?rose:mauve:cream,M.paint,trim);
             trim.card(point(x,y+.89,z+side*(depth+.2)),pitch-.48,.083,dir,up,slate,M.metal)
          }
       }
       // Raised lobby and the covered footpath along the front elevation.
       if(side===1){
          box(0,.14,z+2.13,w+2,.3,4.1,0xbfb9b0);
          box(0,1.78,z+1.25,5.7,3.44,1.26,0x2a4951,M.metal);
          box(0,3.52,z+2.25,6.9,.4,3.82,slate);
          for(const x of [-2.8,2.8])box(x,1.79,z+3.77,.31,3.47,.31,rose);
          for(const x of [-.92,0,.92])box(x,1.73,z+1.91,.12,2.81,.11,cream)
       }
       const edge=side*(w/2+.09);
       box(edge,h*.5,0,.22,h,d,ivory);
       const stripe=side*(d*.397);
       box(edge,cap-band/2,stripe,.32,band,d*.205,rose);
       box(edge,cap-1.5*band,stripe,.32,band,d*.205,mauve);
       box(edge,(cap-2*band)/2,stripe,.32,cap-2*band,d*.205,0xdadade);
       for(let i=1;i<floors;i++)
          box(edge,i*level,0,.335,.045,d,0xb5b3b2,M.concrete,trim);
       for(let i=-9;i<=9;i++)box(edge,h*.27,i*d/20,.29,h*.54,.037,0xcececd,M.concrete,trim);
       for(const a of [-1,1]){
          const ridge=point(edge,h+1.82,0),eave=point(edge,h+.56,a*d/2);
          b.beam(ridge,eave,.34,slate,M.metal,.2);
          b.tri(ridge,eave,point(edge,h+.43,0),ivory,M.concrete)
       }
       b.beam(point(-w/2,h+1.82,0),point(w/2,h+1.82,0),.19,slate,M.metal);
       const corner=(x,z)=>point(x,h+(z? .56:1.82),z);
       b.quad(corner(-side*w/2,0),corner(-side*w/2,z),corner(side*w/2,z),corner(side*w/2,0),0xb9b8b4,M.metal);
       box(0,h-.28,z+side*.54,w+.34,.63,1.04,cream)
    }
    yield
 }
}

// The atlas is rebuilt for each direction. Keep its UVs out of the shared city mesh.
export function homeSigns(geo,tiles){
 const b=new Builder();
 forecourt(b,true,tiles);
 for(const {name,height:h,point,right,front,width:w,depth:d} of towers(geo)){
    for(const sign of [-1,1]){
       b.card(point(sign*(w/2+.32),h*.807,-sign*d*.065),d*.65,Math.min(14,h*.22),
          front.map(v=>-v*sign),up,0xffffff,M.sign,tiles['block'+name])
    }
    if(name==='202'||name==='210'){
       const z=d/2-1.42;
       b.box(point(0,h+2.53,z),25.8,4.23,.43,0x24544f,M.metal,right,up,front);
       for(const sign of [-1,1])b.card(point(0,h+2.53,z+sign*.235),25.67,4.14,
          right.map(v=>v*sign),up,0xffffff,M.display,tiles.hometown)
    }
 }
 return b
}
