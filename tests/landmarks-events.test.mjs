import test from 'node:test';
import assert from 'node:assert/strict';
import {lineOne,westbound} from '../drive/src/line-one.js';
import {extensions} from '../drive/src/extensions.js';
import {Run} from '../drive/src/sim.js';
import {nearbySight,views} from '../drive/src/sights.js';
import {dinosaur,slipPose} from '../drive/src/surprises.js';
import {ferry,skyline,precincts} from '../drive/src/landmarks.js';
import {Builder} from '../drive/src/mesh.js';
import west from '../drive/data/west.json' with {type:'json'};
import areas from '../drive/data/districts.json' with {type:'json'};

function moving(){
 const r=new Run(lineOne());
 r.setFun(true);r.setAuto(true);
 for(let i=0;i<40;i++)r.tick(.25);
 return r
}
test('Moving door reverses smoothly, respects pause and never operates platform gates',()=>{
 const r=moving();
 r.door();r.tick(.25);
 const {open}=r.surprise;
 assert.ok(open>0&&open<1);
 assert.equal(r.open,0);
 assert.equal(r.state,'run');
 r.paused=true;r.tick(.2);r.door();
 assert.equal(r.surprise.open,open);
 r.paused=false;r.door();r.tick(.12);
 assert.ok(r.surprise.open<open);
 r.tick(.25);
 assert.equal(r.surprise,null);
 r.door();
 for(let i=0;i<35;i++)r.tick(.25);
 assert.equal(r.surprise,null);
 r.setFun(false);r.door();assert.equal(r.surprise,null)
});
test('Random events cover all three in one cycle and preserve timetabled stops',()=>{
 const r=new Run(lineOne()),log=[];
 r.events=e=>{if(e.startsWith('fun-'))log.push(e)};
 r.setFun(true);r.realDwell=true;r.setAuto(true);
 for(let i=0;i<2800&&!r.complete;i++){
    r.tick(.25);
    if(r.waiting)assert.equal(r.surprise,null)
 }
 assert.deepEqual(log.slice(0,3).sort(),['fun-dino','fun-door','fun-slip']);
 assert.ok(r.complete);
 assert.equal(r.stopsMade.length,5);
 assert.ok(r.stopsMade.every(s=>Math.abs(s.late)<=1))
});
test('Switching routes and disabling the setting clear a moving event',()=>{
 const r=moving();
 assert.ok(r.surpriseNow('slip'));
 r.setFun(false);assert.equal(r.surprise,null);
 assert.ok(!r.surpriseNow('dino'));
 r.setFun(true);r.surpriseNow('dino');
 r.useRoute(westbound(lineOne()));assert.equal(r.surprise,null);
 assert.equal(slipPose(0).angle,0);
 assert.ok(slipPose(1.8).angle>1.4);
 assert.equal(slipPose(4.8).angle,0)
});
test('All landmark cameras are reachable in both directions on the correct line',()=>{
 for(const route of extensions(lineOne())){
    for(const view of views){
       const u=view.s+route.offset;
       const m=route.outbound?route.mirror-u:u;
       const site=nearbySight(route,m);
       if(view.key==='mario'&&!route.branch)assert.notEqual(site?.key,view.key);
       else assert.equal(site?.key,view.key)
    }
 }
});
test('Line 1 landmark, boat and dinosaur meshes contain finite geometry',()=>{
 const b=new Builder();
 for(const _ of skyline(b,{...west,sites:areas.areas[1].sites})){}
 assert.ok(Object.keys(west.landmarks).length>=precincts.length);
 for(const mesh of [b,ferry(),dinosaur(),dinosaur(true)]){
    assert.ok(mesh.n>0&&mesh.t>0&&mesh.t%3===0);
    for(let i=0;i<mesh.n;i++)for(let j=0;j<6;j++)
       if(!Number.isFinite(mesh.f[8*i+j]))assert.fail('Invalid vertex '+i)
 }
});
