import {Builder,M} from './mesh.js';
import {signals,aspectAt,leadRear} from './operations.js';
import {carPitch} from './consist.js';
import {smooth} from './sim.js';

export function equipment(g){
 const models={};
 for(const aspect of ['red','yellow','green']){
    const b=new Builder();
    b.box([0,1.66,0],.123,3.32,.14,0x898d91,M.metal);
    b.box([0,3.27,0],.58,1.51,.35,0x191d22,M.metal);
    for(const [i,key] of ['green','yellow','red'].entries()){
       const y=3.74-i*.47,on=aspect===key;
       b.pipe([0,y,-.17],[0,y,-.22],.18,on?[0x33ff87,0xffb123,0xff3531][i]:0x383e43,on?M.light:M.metal,14,true);
       b.box([0,y+.201,-.3],.44,.04,.32,0x1f2226,M.metal)
    }
    models[aspect]=b.upload(g)
 }
 const blade=new Builder();
 for(const x of [-.75,.75])blade.beam([x,-.049,0],[x+.19,-.049,9],.089,0xc3c8cc,M.metal,.11);
 blade.box([0,-.1,7],2.21,.085,.09,0x494748,M.metal);
 models.switchRail=blade.upload(g);
 return models
}

export function wayside(sim,track,stock,add){
 const rear=leadRear(sim),s=sim.s;
 for(const at of sim.route.signals||signals){
    if(at<s-65||at>s+650)continue;
    const k=track.frame(at);
    add(stock[aspectAt(at,rear)],k,k.point(2.24,0),at)
 }
 if(rear>s-220&&rear<s+560){
    for(let j=0;j<10;j++){
       const d=rear+(j+1)*carPitch,k=track.pose(d,7);
       if(!j)add(stock.tail,{...k,r:k.r.map(x=>-x),f:k.f.map(x=>-x)},track.at(rear),rear);
       else add(j===9?stock.lead:stock.coach,k,k.p,d)
    }
 }
 const origin=sim.route.offset||0;
 const entry=sim.route.outbound?sim.route.mirror-origin-3432:origin+3216;
 if(Math.abs(entry-s)>440)return;
 const k=track.frame(entry);
 const travel=smooth(entry-186,entry-153,s);
 const x=(sim.route.express?travel:1-travel)*.136;
 add(stock.switchRail,k,k.point(x,0),entry)
}
