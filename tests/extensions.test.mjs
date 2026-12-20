import assert from 'node:assert/strict';
import test from 'node:test';
import catalog from '../assets/drive/speech/line-one.json' with {type:'json'};
import {lineOne} from '../drive/src/line-one.js';
import {extensions} from '../drive/src/extensions.js';
import {connectingTrip,codeOf} from '../drive/src/services.js';
import {Run} from '../drive/src/sim.js';
import {alignment} from '../drive/src/path.js';
import {SECTION,scenery} from '../drive/src/rail.js';

const routes=extensions(lineOne());
const common=['141','140','139','138','137','136','135'];
const main=['148','147','146','145','144','143','142',...common];
const branch=['P144','P143','P142',...common];
const stops={east:main,bucheon:main.toReversed(),north:branch,south:branch.toReversed()};
for(const route of routes){
 test(route.key+' serves every stop with the correct PA and return service',()=>{
   const {stations,key}=route;
   assert.deepEqual(stations.map(s=>String(codeOf(s))),stops[key]);
   assert.equal(stations.at(-1).s,route.branch?14300:18150);
   for(const [i,st] of stations.entries()){
      const clip=catalog.clips[st.pa];
      assert.ok(clip.ko.includes(i?st.name:route.label),clip.ko);
      assert.ok(clip.en.length>0);
      assert.equal(clip.ko.includes('마지막 역'),i===stations.length-1)
   }
   const run=new Run(route);
   run.realDwell=true;
   run.setAuto(true);
   for(let i=0;i<8500&&!run.complete;i++)run.tick(.25);
   assert.ok(run.complete);
   assert.deepEqual(run.stopsMade.map(s=>s.id),stations.slice(1).map(s=>s.id));
   assert.ok(run.stopsMade.every(s=>Math.abs(s.late)<=1));
   const next=connectingTrip(routes,run);
   assert.equal(next.from.id,stations.at(-1).id);
   assert.equal(next.to.id,stations[0].id);
   assert.equal(routes[next.service].key,route.reverseKey)
 });
 test(route.key+' has continuous track and valid station and bridge meshes',()=>{
   const a=alignment(route);
   for(let i=1;i<route.path.length;i++){
      const [x,y]=route.path[i-1],[u,v]=route.path[i];
      assert.ok(Math.hypot(x-u,y-v)<6,'track jump at '+i)
   }
   assert.equal(route.bridges.length,route.branch?1:2);
   for(const s of [...route.stations.map(o=>o.s-96),...route.bridges.map(b=>(b.lo+b.hi)/2)]){
      const mesh=scenery(a,{},Math.floor(s/SECTION)*SECTION,true);
      assert.ok(mesh.n>0&&mesh.t>0);
      for(let i=0;i<mesh.n;i++)for(let j=0;j<6;j++){
         if(!Number.isFinite(mesh.f[i*8+j]))assert.fail('Invalid geometry at '+s)
      }
   }
 })
}
test('Guil retains the upper return platform only on the Bucheon line',()=>{
 const guil=r=>r.stations.find(s=>s.id===142);
 const [east,west,north,south]=routes;
 assert.ok(guil(west).height-guil(east).height>10);
 assert.ok(!guil(north)&&!guil(south))
});
