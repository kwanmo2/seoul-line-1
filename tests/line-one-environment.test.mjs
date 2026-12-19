import test from 'node:test';
import assert from 'node:assert/strict';
import {Run,clock} from '../drive/src/sim.js';
import {lineOne,westbound} from '../drive/src/line-one.js';
import {alignment,sub} from '../drive/src/path.js';
import {carPitch} from '../drive/src/consist.js';
import {expressCars,expressX} from '../drive/src/junction.js';
import {scenery} from '../drive/src/rail.js';
import {rider} from '../drive/src/boarding.js';
import {streetLife} from '../drive/src/forecourt.js';
import {RunningGear} from '../drive/src/running-gear.js';

test('Period change preserves lateness, dwell and traffic through a reversal',()=>{
 const sim=new Run(lineOne());
 sim.startAt(1100);
 sim.arrive(true,0);
 const late=sim.time-sim.due,traffic=sim.passing,wait=sim.departureDue-sim.time;
 sim.setPeriod(8);
 assert.equal(sim.time-sim.due,late);
 assert.equal(sim.departureDue-sim.time,wait);
 assert.equal(sim.stops[1].arrival,'08:01:30');
 assert.equal(clock(sim.stopsMade[0].due),'08:01:30');
 assert.deepEqual(sim.passing,traffic);
 sim.useRoute(westbound());
 sim.continueAt(8*3600+615);
 sim.setPeriod(22);
 assert.equal(clock(sim.time),'22:10:15');
 assert.equal(sim.stops[1].arrival,'22:11:55');
 assert.equal(clock(sim.due),sim.stops[1].arrival)
});

test('The active queue thins at midday and again at night without losing the lead doorway',()=>{
 for(const station of lineOne().stations){
    const totals=[8,19,13,22].map(hour=>{
       assert.ok(rider(station,0,hour).present);
       return Array.from({length:40},(_,i)=>rider(station,i,hour)).filter(a=>a.present).length
    });
    assert.ok(totals[0]>=totals[1]&&totals[1]>totals[2]&&totals[2]>totals[3])
 }
});

test('Express cars follow the lower deck and stay coupled on the Guro curve',()=>{
 const path=alignment(lineOne());
 for(const s of [1800,2200,2820])assert.deepEqual([expressX(s,0),expressX(s,1)],[5.5,17.5]);
 for(const [seconds,near] of [[180,2230],[292,3380],[780,3910]]){
    const cars=[...expressCars(path,19*3600+seconds,near)];
    assert.ok(cars.some(c=>!c.j&&Math.abs(c.d-near)<1));
    assert.equal(cars.length%10,0);
    for(const [i,c] of cars.entries()){
       if(!c.j)continue;
       const distance=Math.hypot(...sub(c.p,cars[i-1].p));
       assert.ok(Math.abs(distance-carPitch*(c.tail?2:1))<.15)
    }
 }
});

test('Westbound Guro approach does not duplicate the stacked Guil station',()=>{
 const path=alignment(westbound());
 const height=s=>{
    const b=scenery(path,{},s,true);
    let max=-Infinity;
    for(let i=0;i<b.n;i++)max=Math.max(max,b.f[8*i+1]);
    return max
 };
 assert.ok(height(2208)<21);
 assert.ok(height(3888)>30)
});

test('Moving cars use the access lanes and leave the parking bays alone',()=>{
 for(const home of [true,false]){
    function positions(t){
       const cars=[];
       streetLife(home,t,()=>{},()=>{},(_,p)=>cars.push(p));
       return cars
    }
    assert.equal(positions(0).length,2);
    assert.notDeepEqual(positions(0),positions(1))
 }
});

test('Turnout impulses follow axle crossings in each direction',()=>{
 for(const route of [lineOne(),westbound()]){
    const gear=new RunningGear(),events=[];
    const s=route.outbound?route.mirror-4068:3259;
    for(const d of [-.2,.1,.2])gear.update({route,s:s+d,v:15,rate:1,brake:0},1,0,false,(...args)=>events.push(args));
    assert.equal(events.filter(([kind,,,pitch])=>kind==='joint'&&pitch===.69).length,1)
 }
});
