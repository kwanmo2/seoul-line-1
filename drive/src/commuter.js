import {forecourt} from './forecourt.js';
import {Builder,M} from './mesh.js';
import {side,up} from './path.js';
import {carPitch,doorOffsets,eyeSetback} from './consist.js';

// 311-class inspired stainless EMU. Local +Z faces the platform stop mark.
// The same four door positions drive the saloon and platform leaves.
const centres=doorOffsets.slice(0,4).map(d=>d+eyeSetback);
export const tailShift=carPitch-centres[0]-centres[3];
function addLeaf(box,sign,j,d){
 const at=d+j*.377;
 box(sign*1.59,2.28,at,.03,2.15,.73,0x9ba9b8);
 box(sign*1.61,2.66,at,.02,1,.56,0x172832);
 box(sign*1.562,2.67,at,.042,.99,.56,0x172832);
 box(sign*1.533,2.67,at,.018,.86,.48,0x567686,M.wind);
 box(sign*1.556,1.43,at,.019,.22,.68,0x73828c);
 box(sign*1.558,2.26,at-j*.36,.068,2.12,.025,0x283843);
 box(sign*1.62,1.55,at,.012,.32,.73,0x174c9b)
}
export function leaves(sign,j){
 const b=new Builder();
 for(const d of centres)addLeaf((x,y,z,w,h,l,c)=>b.box([x,y,-z],w,h,l,c,M.metal),sign,j,d);
 return b
}
export function commuter(tiles,cab=false,inbound=false,opening=false,tail=false,express=false,early=false){
 const b=new Builder(),silver=0xc7ced4,ink=0x172832,blue=express?0xb8243a:early?0x164274:0x174c9b,red=express?0xf1a746:0xd23847;
 const L=carPitch-.27;
 const box=(x,y,d,w,h,l,c,m=M.metal)=>b.box([x,y,-d],w,h,l,c,m);
 const start=cab?1.35:.12,mid=(start+L)/2;
 const doors=centres.map(d=>d+(tail?tailShift:0));
 if(opening)box(0,3.54,mid,3.08,.32,L-start,silver);
 else box(0,2.385,mid,3.08,2.63,L-start,silver);
 box(0,3.74,mid,2.84,.18,L-start,0xacb5be);
 box(0,1.044,mid,2.98,.23,L-start,0x383f49);
 box(0,2.35,L,2.15,2.53,.44,0x303438);
 for(const y of [2.74,L-2.74]){
    box(0,.63,y,2.65,.55,3.2,0x31393d);
    for(const d of [y-1.06,y+1.06])for(const sign of [-1,1])
       b.pipe([sign*.61,.422,-d],[sign*.87,.422,-d],.422,0x232933,M.alloy,12,true)
 }
 for(let n=0;n<4;n++)box(0,.718,5.55+n*2.45,2.64,.51,2.13,0x535a63);
 for(const d of [5,14.7]){
    box(0,4,d,2.29,.35,3.77,0x929da4);
    box(0,4.19,d,1.81,.04,2.93,0x414c55,M.grate)
 }
 if(!cab){
    // Articulated current collector and insulated roof mount.
    for(const x of [-.46,.46]){
       box(x,3.96,10,.14,.3,1.9,0x423c36);
       b.beam([x,4.08,-10.8],[x,4.57,-9.08],.063,0x40484e,M.metal);
       b.beam([x,4.57,-9.08],[x,5.07,-10.28],.049,0x43494c,M.metal)
    }
    for(const d of [10.19,10.37])box(0,5.09,d,1.67,.055,.06,0x333638)
 }
 for(const sign of [-1,1]){
    const x=sign*1.55;
    if(express)b.card([sign*1.582,3.12,-mid],1.54,.36,[0,0,-sign],up,0xffffff,M.display,tiles.express);
    box(x,3.54,mid,.035,.163,L-start,blue);
    // Leave a full-height gap in the wall and paint at every doorway.
    let from=start;
    for(const to of [...(opening?doors.map(d=>d-.75):[]),L]){
       const span=to-from,center=from+span/2;
       if(opening)box(sign*1.48,2.23,center,.12,2.3,span,silver);
       box(x,1.55,center,.035,.32,span,blue);
       box(x,1.796,center,.035,.084,span,red);
       from=to+1.5
    }
    for(const [i,d] of doors.entries()){
       if(opening){
          for(const j of [-1,1])box(x,2.28,d+j*.77,.05,2.2,.04,ink)
       }else{
          box(x,2.28,d,.05,2.2,1.58,ink);
          for(const j of [-1,1])addLeaf(box,sign,j,d)
       }
       // The platform camera sees the far door, bench and grab poles.
       if(opening)for(const j of [-1,1])
          box(sign*.91,2.21,d+j*.944,.046,2.1,.046,0xdfe3e9);
       if(i===3)continue;
       if(opening){
          box(sign*1.18,1.54,d+2.3,.51,.23,2.6,blue);
          box(sign*1.384,1.9,d+2.3,.11,.54,2.6,blue);
          box(sign*.91,3.13,d+2.3,.046,.046,2.73,0xd9dee1);
          box(sign*.64,3.36,d+2.3,.13,.04,4.58,0xf9faff,M.light)
       }
       for(const u of [1.59,3.01]){
          box(x,2.646,d+u,.042,1.17,1.36,ink);
          box(sign*1.579,2.646,d+u,.023,1.06,1.26,0x506977,M.wind)
       }
    }
    b.card([sign*1.594,2.012,-9.91],1.27,.266,[0,0,-sign],up,0xffffff,M.sign,tiles.korail)
 }
 if(cab){
    // Rounded corners, recessed two-part glazing, wraparound red mask.
    function ring(y,w,d){
       return [[-1.54,y,-1.36],[-w,y,-.54],[-w+.19,y,-d-.064],[-.88,y,-d],
          [.88,y,-d],[w-.19,y,-d-.064],[w,y,-.54],[1.54,y,-1.36]]
    }
    const bands=[[.53,1.35,.24,ink],[1.12,1.48,.1,0x555e68],[1.69,1.55,0,blue],
       [1.94,1.56,.021,red],[3.36,1.52,.225,ink],[3.7,1.46,.38,red],[3.85,1.22,.68,silver]];
    let prev;
    for(const [y,w,d,c] of bands){
       const row=ring(y,w,d);
       if(prev)for(let i=0;i<7;i++)b.quad(prev[i],prev[i+1],row[i+1],row[i],c,M.metal);
       prev=row
    }
    box(0,3.785,1.04,2.42,.13,.72,silver);
    if(early){
       box(0,1.85,-.021,2.81,.18,.097,0xbe353f);
       box(0,2.54,-.035,.124,1.08,.093,0xacb4b7);
       box(0,3.41,.03,2.63,.12,.35,0x1a3657);
       for(const x of [-.41,.41])box(x,1.03,-.025,.46,.19,.12,0x364858,M.grate)
    }
    for(const sign of [-1,1]){
       const a=sign*.016,z=sign*1.151;
       b.quad([a,2.04,-.022],[z,2.04,-.022],[z,3.05,-.166],[a,3.05,-.166],0x344e60,M.wind);
       b.beam([sign*.24,2.01,-.01],[sign*.85,2.76,-.11],.031,0x161d22,M.metal);
       box(sign*.964,1.514,.018,.55,.26,.13,ink);
       for(const x of [.855,1.074])b.pipe([sign*x,1.525,-.03],[sign*x,1.525,.063],.081,0xfff1be,M.light,16,true)
    }
    box(0,.788,.086,.61,.31,.46,0x26292e);
    b.card([0,3.206,-.171],1.08,.242,side,up,0xffffff,M.led,express?tiles.express:inbound?(tiles.incoming||tiles.led인천행||tiles.led영등포행):(tiles.bound||tiles.led오류동행||tiles.led영등포행));
    b.card([0,1.514,.027],.918,.194,side,up,0xffffff,M.sign,tiles.korail)
 }
 return b
}

// OSM way 468404266, the 16-storey Samjeon Solheim building.
export {hospitalSite} from './sights.js';
export function hospital(tiles){
 const b=new Builder(),stone=0xb9c1c9,glass=0x33485a,frame=0x495260;
 const box=(x,y,z,w,h,d,c,m=M.metal)=>b.box([x,y,z],w,h,d,c,m);
 forecourt(b,false,tiles);
 box(0,5.95,0,33,11.9,10,0x253640);
 box(0,32.6,0,32.5,41.4,9.94,stone,M.concrete);
 for(const sign of [-1,1]){
    for(let j=0;j<16;j++){
       const y=j<3?2+j*3.92:13.57+(j-3)*3.15;
       const lower=j<3;
       for(let i=-6;i<=6;i++){
          const x=i*2.39;
          if(!lower&&i===-4)continue;
          box(x,y,sign*5.02,lower?2.34:1.84,lower?3.32:1.97,.16,frame);
          box(x,y,sign*5.115,lower?2.23:1.68,lower?3.17:1.815,.04,
            (i*7+j*11)%13===0?0xd4c3a0:glass,(i*13+j*7+91)%5<3?M.litPane:M.metal);
          box(x+.316,y,sign*5.15,.058,lower?3.22:1.875,.071,0x86939b)
       }
       for(const z of [-2.6,.24,2.97])box(16.34*sign,y,z,.24,1.82,1.53,glass)
    }
    for(const i of [-6.5,-4.5,-3.5,-.5,2.5,5.5,6.5])
       box(i*2.39,32.56,sign*5.23,.26,41.56,.63,0xd9d9d5);
    for(const y of [3.94,7.88,11.84])box(0,y,sign*5.15,33,.52,.48,frame);
    for(const y of [7.8,37.55]){
       box(1,y,sign*5.55,16.6,2.39,.49,0x203445);
       b.card([1,y,sign*5.82],16.36,2.31,[sign,0,0],up,0xffffff,M.display,tiles.hospital)
    }
    box(sign*11,54.36,0,6.2,2,5.1,frame);
    for(const x of [-15.9,15.9])b.pipe([x,.1,sign*4.86],[x,12,sign*4.86],.54,frame,M.metal,12,true)
 }
 box(0,53.32,0,33.5,.52,10.91,stone);
 for(const side of [-1,1]){
    box(0,53.1,side*5.53,33.58,.18,.19,0x69dcff,M.accentLamp);
    for(const sign of [-1,1]){
       box(side*16.23,32.6,sign*5.51,.19,41.4,.15,0x75d8ff,M.accentLamp);
       box(side*16.21,6.8,sign*5.43,.23,9.7,.12,0xffcc85,M.accentLamp)
    }
 }
 // A double-sided rooftop sign stays visible above the neighbouring shops.
 box(0,57.57,0,32.8,4.98,.69,0x254257);
 for(const sign of [-1,1]){
    box(6*sign,54.38,0,.45,2,.49,frame);
    b.card([0,57.57,.37*sign],32.5,4.76,[sign,0,0],up,0xffffff,M.display,tiles.hospital);
    box(0,55.13,0,32.84,.18,.77,0x62c6ea,M.light)
 }
 // Entrance glazing, sliding leaves, mullions and pavement.
 box(1,.09,7.25,35,.18,5.3,0x929491,M.concrete);
 box(2,1.64,5.32,6.72,3.16,.26,0x202f3d);
 for(const x of [-.46,1.18,2.82,4.46]){
    box(x,1.65,5.49,1.56,2.96,.13,0x658190);
    box(x,1.12,5.57,1.58,.104,.05,0xadbec8)
 }
 for(const x of [-11,-6,9,14]){
    box(x,.4,7,3.4,.62,1.38,0x697479,M.concrete);
    box(x,.91,7,3.2,.62,1.2,0x304d37,M.grass)
 }
 box(2,3.37,6.47,10.1,.37,3.76,0x56758d);
 box(2,3.27,8.38,10.14,.17,.12,0xffedb8,M.accentLamp);
 for(const x of [-2.5,6.5])box(x,1.65,7.94,.21,3.3,.21,frame);
 for(const side of [-1,1]){
    box(side*16.84,15.3,0,1.24,9.5,5.1,0x214a5c);
    for(const [h,d] of [[3.96,1.25],[1.25,3.96]])
       box(side*17.51,15.3,0,.14,h,d,0x8affc7,M.accentLamp)
 }
 for(const x of [-2.55,6.55])box(x,1.63,7.85,.22,3.26,.22,stone);
 return b
}

