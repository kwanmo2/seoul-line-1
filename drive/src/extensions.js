import extra from '../data/extensions.json' with {type:'json'};
import {clock} from './sim.js';
import {westbound} from './line-one.js';

// Distances are game metres from the cab stop, not platform centroids.
// The P codes are distinct from Guil, Gaebong and Oryu-dong in the map.
function stop(id,name,en,s,side,transfer='',length=230){
 const code=id>1000?'P'+(id-1000):String(id);
 return {id,name,en,s,side,transfer,code,length,level:'지상',pa:code.toLowerCase()}
}
const west=[
 stop(148,'부천','Bucheon',0,1,'',260),stop(147,'소사','Sosa',1150,1,'서해'),
 stop(146,'역곡','Yeokgok',2650,1),stop(145,'온수','Onsu',4000,1,'7')
];
const south=[
 stop(1144,'금천구청','Geumcheon-gu Office',0,1),
 stop(1143,'독산','Doksan',1250,1),stop(1142,'가산디지털단지','Gasan Digital Complex',3050,1,'7',250)
];
const east=[
 stop(138,'신길','Singil',7300,1,'5'),stop(137,'대방','Daebang',8100,-1,'신림'),
 stop(136,'노량진','Noryangjin',9450,-1,'9',260),stop(135,'용산','Yongsan',12300,-1,'경의중앙',290)
];
function times(stations,start){
 let t=start;
 return stations.map((o,i)=>{
    if(i)t+=Math.ceil(((o.s-stations[i-1].s)/18.8+27)/5)*5;
    const arrival=t;
    if(i&&i<stations.length-1)t+=30;
    return [arrival,t]
 })
}
function schedule(route,key,train){
 const {stations}=route;
 const start=19*3600,plan=times(stations,start);
 route.key=key;route.train=train;
 route.label=stations.at(-1).name+'행';route.en=stations.at(-1).en;
 route.stations=stations.map((o,i)=>({...o,arrival:clock(plan[i][0]),departure:clock(plan[i][1]),pa:!i?key:i===stations.length-1?o.code.toLowerCase():o.pa}));
 const last=stations.at(-1).s;
 const reverse=times(stations.toReversed().map(o=>({s:last-o.s})),0);
 route.opposing=Array.from({length:Math.ceil((plan.at(-1)[0]-start)*2/210)+3},(_,i)=>{
    const shift=start+210*(i-1)-reverse.at(-1)[0];
    return [train+101+i*2,stations.length-1,...reverse.flat().map(t=>t+shift)]
 });
 route.signals=[];
 for(let i=1;i<stations.length;i++){
    const from=stations[i-1].s,d=stations[i].s-from,n=Math.max(2,Math.round(d/450));
    for(let j=1;j<n;j++)route.signals.push(from+Math.round(d*j/n))
 }
}
export function extensions(one){
 const result=[];
 for(const branch of [false,true]){
    const offset=branch?2000:5850;
    const core=one.stations.slice(branch?3:0).map(o=>({...o,pa:({139:'yeong',144:'oryu',141:branch?'southguro':141})[o.id]||o.id}));
    const stations=[...(branch?south:west),...[...core,...east].map(o=>({...o,s:o.s+offset}))];
    const index=s=>(s-one.start)/one.ds;
    const path=[...(branch?extra.south:extra.west),...one.path.slice(index(branch?3700:0),index(6300)+1),...extra.east];
    for(const st of stations)st.height=path[(st.s-one.start)/one.ds][2];
    const end=stations.at(-1).s;
    const bridges=branch?[]:one.bridges.map(b=>({...b,lo:b.lo+offset,hi:b.hi+offset}));
    bridges.push({name:'한강철교',lo:offset+10020,hi:offset+11050,reverse:false});
    const line={...one,extended:true,offset,branch,path,stations,bridges,outside:[[-1000,end+2400]],
       relation:branch?8692830:16851104};
    const [key,reverse]=branch?['north','south']:['east','bucheon'];
    const number=branch?1602:1502;
    schedule(line,key,number);
    const back=westbound(line);
    schedule(back,reverse,number+1);
    line.reverseKey=reverse;back.reverseKey=key;
    result.push(line,back)
 }
 return result
}
