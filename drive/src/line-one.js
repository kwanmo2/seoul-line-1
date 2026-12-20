// OSM relation 16851104, sampled at five-metre timetable intervals.
// Each row in the alignment is [x, northing, rail height, track spacing].
import {divergingX} from './junction.js';
import {clock,stamp} from './sim.js';
import {alignment} from './path.js';
import {returnPosition} from './guil.js';
import path from '../data/gyeongin.json' with {type:'json'};
const stops=[
 ['오류동','Oryu-dong',0,1,240,'19:00:00','19:00:00'],
 ['개봉','Gaebong',1300,1,220,'19:01:30','19:02:00'],
 ['구일','Guil',2300,-1,220,'19:03:20','19:03:50'],
 ['구로','Guro',3700,1,240,'19:05:25','19:05:55'],
 ['신도림','Sindorim',4800,-1,235,'19:07:20','19:07:50'],
 ['영등포','Yeongdeungpo',6300,-1,275,'19:09:30','19:09:30']
];
// Simulated through services. Times run from Yeongdeungpo to Oryu-dong.
function inbound(){
 return Array.from({length:6},(_,i)=>{
   const start=19*3600-420+210*i;
   return [1101+2*i,5,...[0,130,245,370,480,600].flatMap(t=>[start+t,start+t+30])]
 })
}
export function lineOne(){
 const lead=96,start=-600,ds=5;
 const stations=stops.map(([name,en,s,side,length,arrival,departure],i)=>({
   id:144-i,name,en,s,arrival,departure,level:i===2?'고가':'지상',
   height:path[(s-start)/ds][2],length,side,transfer:i===4?'2':''
 }));
 return {key:'one',line:1,relation:16851104,label:'영등포행',en:'Yeongdeungpo',train:1102,cars:10,
   lead,start,ds,path,stations,outside:[[-1000,9000]],opposing:inbound(),
   bridges:[{name:'안양천철교',lo:2084,hi:2429,reverse:false}]}
}

const westTimes=[
 ['19:10:00','19:10:00'],['19:11:40','19:12:10'],['19:13:35','19:14:05'],
 ['19:15:40','19:16:10'],['19:17:30','19:18:00'],['19:19:30','19:19:30']
];
// Stop marks are measured at the cab eye. Mirror the platform centres,
// allowing for the lead at both ends, then follow the return track in 3D.
export function westbound(east=lineOne()){
 const outbound=alignment(east),end=outbound.end,mirror=end-2*east.lead;
 const stations=east.stations.toReversed().map((st,i)=>({
    ...st,s:end-st.s,...(east.extended?{}:{arrival:westTimes[i][0],departure:westTimes[i][1]}),
    pa:east.extended?st.pa:i===0||i===5?'west'+st.id:st.id
 }));
 const path=[];
 for(let s=east.start;s<=end+1800;s+=east.ds){
    const u=mirror-s,at=Math.max(east.start+30,u);
    const p=returnPosition(outbound,at);
    // Continue the tangent past the last supplied sample for distant scenery.
    if(u<at){
       const f=outbound.pose(at).f;
       p[0]+=f[0]*(u-at);p[2]+=f[2]*(u-at)
    }
    path.push([p[0],-p[2],p[1],outbound.width(at)])
 }
 for(const st of stations)st.height=path[(st.s-east.start)/east.ds][2];
 const opposing=Array.from({length:6},(_,i)=>{
    const start=19*3600+120+210*i;
    return [1102+2*i,5,...[0,120,230,355,470,600].flatMap(t=>[start+t,start+t+30])]
 });
 return {...east,key:'west',label:'오류동행',en:'Oryu-dong',train:1103,stations,path,opposing,
    outbound,mirror,bridges:east.bridges.map(b=>({...b,lo:mirror-b.hi,hi:mirror-b.lo,reverse:true}))}
}


// The operating timetable skips Guil. The scenery and opposing timetable
// still use the complete six-station local alignment.
export function expressService(local){
 const back=!!local.outbound,base=local.outbound||alignment(local);
 const pass=local.stations.find(st=>st.id===142).s;
 const stations=local.stations.filter(o=>o.id!==142).map(o=>{
    const shift=o.s>pass?-55:0;
    const time=value=>clock(stamp(value)+shift);
    return {...o,arrival:time(o.arrival),departure:time(o.departure)}
 });
 const path=local.path.map((row,i)=>{
    const d=local.start+local.ds*i,s=back?local.mirror-d:d;
    if(s<=1320||s>=3432)return row;
    const p=base.point(s,divergingX(s,back),0);
    return [p[0],-p[2],p[1],row[3]]
 });
 return {...local,local,path,stations,express:true,key:back?'fastwest':'fast',
    label:'급행 '+local.label,train:back?1303:1302}
}
