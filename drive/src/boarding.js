import {clamp,smooth,exchangeDuration} from './sim.js';

// Metres relative to each door. Keep the threshold straight and leave
// space on opposite sides of the opening for the queue and the exit.
export {exchangeDuration};
export function exchangeTime(run){
 if(run.state==='complete'||run.state==='closing')return exchangeDuration;
 return run.state==='dwell'?Math.min(run.timer,exchangeDuration):0
}
export function walkAt(seconds,bay,boarding){
 const delay=(bay*7%23)*.01;
 const u=clamp((seconds-delay-(boarding?2.42:0))/(boarding?2.32:2.55));
 // Short acceleration/deceleration at each end, constant speed at the sill.
 const t=u<.12?u*u/.2112:u>.88?1-(1-u)**2/.2112:(u-.06)/.88;
 const across=boarding?3.48*(1-t):4.14*t;
 const inside=1-smooth(0,1.18,across);
 const outside=smooth(2.18,boarding?3.48:4.14,across);
 const along=-1.17*inside+(boarding?-1.18:1.07)*outside;
 const weight=smooth(0,.12,u)*(1-smooth(.87,1,u));
 const stride=t*(boarding?3:3.5)*Math.PI*2;
 const step=Math.sin(stride)*weight;
 const lift=Math.cos(stride)*weight;
 return {across,along,step,lift,progress:u,
    // Face along the aisle at rest, independent of the next platform side.
    turn:(boarding?-.74:1.57)*inside+(boarding?.72:.53)*outside+
       (boarding?2.31*smooth(.79,1,u):0),
    height:1.197-.034*smooth(1.29,1.86,across)+.027*step*step}
}

// A rider keeps their model and clothes from boarding until they step off.
export function rider(station,bay){
 const key=station.id+bay*7;
 const body=[[.73,.51,.44,.98],[.415,.623,.765,.94],[.648,.53,.78,.97],
    [.58,.74,.63,.98],[.85,.715,.51,.97],[.51,.57,.69,.93]][key%6];
 return {body,kind:key%3}
}
