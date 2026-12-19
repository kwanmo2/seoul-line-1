import test from 'node:test';
import assert from 'node:assert/strict';
import {Builder,M} from '../drive/src/mesh.js';
import {towers,hometown,homeSigns} from '../drive/src/hometown.js';
import {sights,markerPosition,nearbySight} from '../drive/src/sights.js';
import {streetLife} from '../drive/src/forecourt.js';
import {Run,clock} from '../drive/src/sim.js';
import {rider,exchangeDuration,exchangeTime,walkAt} from '../drive/src/boarding.js';
import {doorOffsets} from '../drive/src/consist.js';
import {westbound,lineOne} from '../drive/src/line-one.js';
import {connectingTrip,guideDeparture} from '../drive/src/services.js';
import {alignment} from '../drive/src/path.js';
import {styleFor} from '../drive/src/architecture.js';

import {noticeLength,Sound} from '../drive/src/audio.js';
import {returnPosition} from '../drive/src/guil.js';
import {commuter,leaves,hospital,hospitalSite} from '../drive/src/commuter.js';
import voices from '../assets/drive/speech/line-one.json' with {type:'json'};
import west from '../drive/data/west.json' with {type:'json'};

const route=lineOne(),reverse=westbound(route);
const names=['오류동','개봉','구일','구로','신도림','영등포'];
test('A second round trip keeps the running clock, stop schedule and opposing traffic',()=>{
 const run=new Run(route);
 for(let i=0;i<4;i++){
    const previous=run.time;
    if(i){
       const earliest=Math.max(run.time,run.due+30);
       run.useRoute(i%2?reverse:route,0);
       run.continueAt(earliest)
    }
    assert.ok(run.time>=previous);
    assert.equal(clock(run.time),run.here.departure);
    assert.equal(clock(run.due),run.target.arrival);
    assert.equal(run.startTime,run.time);
    assert.equal(run.passing.length,new Run(run.route).passing.length);
    run.realDwell=i%2===0;run.setAuto(true);
    for(let n=0;n<3000&&!run.complete;n++)run.tick(.25);
    assert.ok(run.complete);
    assert.ok(run.stopsMade.every(stop=>Math.abs(stop.late)<=2&&!stop.recovered))
 }
 run.useRoute(route,0);
 assert.equal(clock(run.time),'19:00:00');
 assert.equal(run.scheduleShift,0)
});
test('Transfer stations load more doors, with reproducible passenger appearance',()=>{
 const crowd=id=>doorOffsets.map((_,i)=>rider({id},i)).filter(r=>r.present);
 assert.ok(crowd(140).length>crowd(142).length);
 assert.deepEqual(crowd(141),crowd(141));
 for(const st of route.stations)assert.notEqual(rider(st,0).kind,rider(st,1).kind);
 assert.equal(new Set(crowd(141).map(r=>r.scale)).size,6)
});
test('Both scenic cameras have independent pedestrian and parking positions',()=>{
 for(const home of [false,true]){
    function positions(time){
       const cars=[],people=[];
       streetLife(home,time,(_,p)=>cars.push(p.slice(0,3)),(_,p)=>people.push(p.slice(0,3)));
       return {cars,people}
    }
    const a=positions(0),b=positions(2);
    assert.ok(a.cars.length>=5&&a.people.length===5);
    assert.deepEqual(a.cars,b.cars);
    assert.notDeepEqual(a.people,b.people);
    assert.ok([...a.cars,...a.people].flat().every(Number.isFinite))
 }
});
test('Hyundai Hometown has all eleven mapped buildings, amenities and readable end walls',()=>{
 const blocks=towers(west);
 assert.deepEqual(blocks.map(b=>b.name),Array.from({length:11},(_,i)=>String(i+201)));
 assert.equal(new Set(blocks.map(b=>b.index)).size,11);
 assert.deepEqual(blocks.map(b=>b.floors),[28,28,18,28,25,21,25,25,28,28,25]);
 assert.equal(west.homeYards.length,4);
 assert.equal(west.homeDrives.length,9);
 const base=new Builder(),trim=new Builder(),signs=homeSigns(west,{});
 for(const _ of hometown(base,trim,west,()=>{})){}
 assert.ok(signs.t>=26*6);
 let lamps=0;
 for(let i=0;i<base.n;i++)if(base.b[32*i+27]===M.accentLamp)lamps++;
 assert.ok(lamps>=11*4*4);
 for(const mesh of [base,trim,signs]){
    assert.ok(mesh.t>0&&mesh.t%3===0);
    assert.ok(mesh.idx.subarray(0,mesh.t).every(i=>i<mesh.n));
    for(let i=0;i<mesh.n;i++)for(let j=0;j<6;j++)assert.ok(Number.isFinite(mesh.f[i*8+j]))
 }
});
test('Landmark cues follow both tracks with cab-relative distances and clear the screen after passing',()=>{
 assert.equal(nearbySight({line:2},1465,[0,0,0]),null);
 for(const r of [route,reverse]){
    const path=alignment(r);
    for(const site of sights){
       const s=r.outbound?r.mirror-site.s:site.s;
       const near=m=>nearbySight(r,m,path.at(m));
       assert.equal(near(s-850),null);
       assert.equal(near(s-600).key,site.key);
       assert.ok(near(s-600).distance>near(s).distance);
       const k=path.pose(s),dx=site.center[0]-k.p[0],dz=site.center[2]-k.p[2];
       assert.equal(near(s).side,Math.sign(dx*k.r[0]+dz*k.r[2]));
       assert.ok(Math.abs(near(s).distance-Math.hypot(dx,dz))<.001);
       assert.equal(near(s+180),null);
       for(const [w,h] of [[390,830],[844,390],[1190,709]]){
          const pos=markerPosition(near(s),new Float32Array(16),false,w,h);
          assert.ok(pos.pinned&&pos.left*w>90&&(1-pos.left)*w>90);
          assert.ok(pos.top*h>100&&pos.top<.6)
       }
    }
 }
});
test('Line 1 stops at every platform and terminates at Yeongdeungpo',()=>{
 assert.deepEqual(route.stations.map(s=>s.name),names);
 assert.equal(route.stations.at(-1).s,6300);
 for(const [i,stop] of route.stations.slice(0,-1).entries()){
   const run=new Run(route);
   run.realDwell=true;
   run.startAt(guideDeparture([route],'#one/'+stop.id).first.s);
   run.setAuto(true);
   for(let n=0;n<3000&&!run.complete;n++)run.tick(.25);
   assert.ok(run.complete);
   assert.deepEqual(run.stopsMade.map(s=>s.name),names.slice(i+1));
   assert.ok(run.stopsMade.every(s=>!s.recovered&&Math.abs(s.error)<.25));
   assert.equal(connectingTrip([route],run),null)
 }
});

test('Both Line 1 terminals offer the return service and all westbound origins work',()=>{
 const routes=[route,reverse];
 assert.deepEqual(reverse.stations.map(s=>s.name),names.toReversed());
 for(const [index,service] of routes.entries()){
    for(const [i,station] of service.stations.slice(0,-1).entries()){
       const link=guideDeparture(routes,'#'+service.key+'/'+station.id);
       assert.equal(link.service,service);
       const run=new Run(service);
       run.realDwell=!!(i%2);
       run.startAt(link.first.s);run.setAuto(true);
       for(let n=0;n<3000&&!run.complete;n++)run.tick(.25);
       assert.ok(run.complete);
       assert.deepEqual(run.stopsMade.map(s=>s.name),service.stations.slice(i+1).map(s=>s.name));
       assert.ok(run.stopsMade.every(s=>!s.recovered&&Math.abs(s.error)<.25));
       const next=connectingTrip(routes,run);
       assert.equal(next.service,1-index);
       assert.equal(next.from.id,run.target.id);
       assert.equal(next.to.id,service.stations[0].id)
    }
 }
});
test('Westbound train follows the upper deck and faces the lower eastbound track',()=>{
 const path=alignment(reverse);
 const centre=reverse.stations[3].s-reverse.lead;
 assert.ok(path.bridge(centre));
 for(let s=centre-95;s<=centre+95;s+=5){
    const east=reverse.mirror-s,upper=path.at(s),lower=reverse.outbound.at(east);
    assert.ok(upper[1]-lower[1]>10);
    assert.deepEqual(returnPosition(path,s).slice(0,3),lower.slice(0,3));
    const expected=returnPosition(reverse.outbound,east);
    assert.ok(Math.hypot(...upper.slice(0,3).map((v,i)=>v-expected[i]))<.05)
 }
});
test('Westbound announcements include the new start, correct doors and final stop',()=>{
 const sound=new Sound({}),run=new Run(reverse),heard=[];
 sound.ctx={};sound.strike=sound.transient=()=>{};
 sound.speak=id=>heard.push(id);
 run.events=event=>sound.event(event,run);
 run.setAuto(true);
 for(let i=0;i<3000&&!run.complete;i++)run.tick(.25);
 assert.deepEqual(heard,['west139',140,'oneclose',141,'oneclose',142,'oneclose',143,'oneclose','west144']);
 assert.match(voices.clips.west139.ko,/오류동/);
 assert.match(voices.clips.west144.ko,/마지막/);
 for(const stop of reverse.stations.slice(1)){
    const msg=voices.clips[stop.pa];
    assert.ok(msg.en.includes(stop.en)&&msg.ko.includes(stop.side>0?'오른쪽':'왼쪽'))
 }
});
test('Every door has a clear path for alighting before boarding',()=>{
 assert.equal(doorOffsets.length,40);
 for(const bay of doorOffsets.keys()){
   let exit=0,entry=4,steps=0;
   for(let n=0;n<=exchangeDuration*50;n++){
      const off=walkAt(n/50,bay,false),on=walkAt(n/50,bay,true);
      assert.ok(off.across>=exit&&on.across<=entry);
      assert.ok(Math.hypot(off.across-on.across,off.along-on.along)>.75);
      if(on.progress>0)assert.ok(off.across>3.8);
      for(const move of [off,on]){
         if(move.across>1.3&&move.across<2.15)assert.equal(Math.abs(move.along),0);
         if(Math.abs(move.step)>.8)steps++
      }
      exit=off.across;entry=on.across
   }
   assert.ok(steps>20&&exit>4&&entry===0)
 }
});
test('Walkers wait for fully open doors and manual closing waits for them',()=>{
 const run=new Run(reverse);
 run.startAt(3998.8);
 for(let i=0;i<100&&run.state!=='dwell';i++){
    assert.equal(exchangeTime(run),0);run.tick(.1)
 }
 assert.equal(run.state,'dwell');
 assert.equal(run.open,1);
 run.setAuto(false);run.assist=false;
 for(let i=0;i<48;i++)run.tick(.1);
 run.door();assert.equal(run.state,'dwell');
 run.tick(.25);run.door();assert.equal(run.state,'closing');
 assert.equal(exchangeTime(run),exchangeDuration)
});
test('Line 1 platform clearances and the Guil bridge match the alignment',()=>{
 const path=alignment(route);
 assert.equal(route.ds,5);
 assert.ok(path.bridge(route.stations[2].s-route.lead));
 for(const [i,stop] of route.stations.entries()){
   assert.equal(styleFor(stop).id,stop.id);
   for(let d=0;d<190;d+=5){
     assert.equal(path.station(stop.s-d),i);
     if(stop.side===-1)assert.ok(path.width(stop.s-d)>14)
   }
 }
});

test('Guil inbound train uses a continuous upper deck above the river',()=>{
 const path=alignment(route);
 const run=new Run(route);
 run.startAt(2050);
 const inbound=run.passing.find(t=>t.label==='인천행'&&Math.abs(t.front-2107)<5);
 assert.ok(inbound);
 for(let s=1495;s<3200;s++){
    const a=returnPosition(path,s),b=returnPosition(path,s-1);
    assert.ok(Math.abs(a[1]-b[1])<.07);
    assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<1.5);
    if(s>=2094&&s<=2316)assert.ok(a[1]-path.at(s)[1]>10)
 }
});
test('Line 1 bilingual notices follow the stop order, doors and transfers',()=>{
 const sound=new Sound({}),run=new Run(route);
 const heard=[];
 sound.ctx={};
 sound.strike=sound.transient=()=>{};
 sound.speak=(id)=>heard.push(id);
 run.events=event=>sound.event(event,run);
 run.realDwell=true;run.setAuto(true);
 for(let i=0;i<3000&&!run.complete;i++)run.tick(.25);
 assert.deepEqual(heard,[144,143,'oneclose',142,'oneclose',141,'oneclose',140,'oneclose',139]);
 for(const stop of route.stations.slice(1)){
    const msg=voices.clips[stop.id];
    assert.ok(msg.ko.includes(stop.name)&&msg.ko.includes(stop.side>0?'오른쪽':'왼쪽'));
    assert.ok(msg.en.includes(stop.en));
    assert.equal(noticeLength({duration:msg.seconds},stop.id,4),msg.cut);
    assert.equal(noticeLength({duration:msg.seconds},stop.id,1),msg.seconds)
 }
 assert.match(voices.clips[140].en,/line two/);
 assert.match(voices.clips[139].ko,/마지막/)
});
test('Hospital replaces the mapped Solheim footprint and external models have valid vertices',()=>{
 const [x,,z]=hospitalSite.center;
 const [,,h,vertices]=west.buildings[west.hospitalIndex];
 assert.equal(h,54);
 assert.ok(Math.abs(vertices[0]-x)<1&&Math.abs(vertices[1]+z)<18);
 for(const mesh of [commuter({},true),commuter({}),commuter({},true,false,true,true),leaves(-1,1),hospital({})]){
    assert.ok(mesh.t>0);
    for(let i=0;i<mesh.n;i++)for(let j=0;j<6;j++)assert.ok(Number.isFinite(mesh.f[8*i+j]))
 }
});
