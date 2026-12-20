// Game block signalling. The rear of the preceding consist protects one
// occupied block and one approach block. No wall-clock timers while paused.
export const signals=[430,880,1520,1940,2520,2920,3340,3900,4330,5050,5520,5940];
export function leadRear(run){
 const t=Math.max(0,run.elapsed-(run.delayUntil||0));
 if(!run.delayUntil)return run.leadStart+t*20;
 return run.leadStart+Math.min(t,20)**2*.5+Math.max(0,t-20)*20;
}
export function aspectAt(mark,rear){
 return rear<mark+410?'red':rear<mark+820?'yellow':'green'
}
export function authority(run){
 const rear=leadRear(run);
 const blocks=run.route.signals||signals;
 const mark=blocks.find(d=>d>=run.s);
 const stop=blocks.find(d=>d>=run.s&&aspectAt(d,rear)==='red');
 return {rear,mark,stop,aspect:mark?aspectAt(mark,rear):'green'}
}
export function protect(run,a){
 const {stop,aspect,rear}=authority(run);
 const gap=Math.min((stop??Infinity)-run.s-9,rear-run.s-28);
 const v=run.v;
 const warning=run.kph>run.limit+2;
 if(warning&&!run.warning)run.events('warning');
 run.warning=warning;
 if(!run.tripped&&(run.kph>run.limit+6||gap+6<v*v/2.14+v*.58&&v>.2)){
    run.tripped=true;run.ebUsed=true;run.penalty+=5;run.events('ats')
 }
 if(run.tripped){
    if(!v){run.tripped=false;run.request=0}
    return -1.31
 }
 if(run.auto||run.assist){
    const target=Math.min(aspect==='yellow'?14:Infinity,Math.sqrt(Math.max(0,1.26*(gap-1))));
    if(v>target-.5){
       run.assisting=true;
       a=Math.min(a,Math.max(-1.06,(target-v)*1.25-(gap<200?.56:0)))
    }
 }
 return a
}
