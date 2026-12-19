import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../drive/src/sim.js';
import {lineOne,westbound,expressService} from '../drive/src/line-one.js';
import {authority} from '../drive/src/operations.js';
import {alignment} from '../drive/src/path.js';
import {connectingTrip} from '../drive/src/services.js';

const one=lineOne(),west=westbound(one),fast=expressService(one),back=expressService(west);
function finish(run){
 for(let i=0;i<3400&&!run.complete;i++)run.tick(.25);
 assert.ok(run.complete)
}
test('Both expresses pass Guil on the lower deck and retain their class on reversal',()=>{
 for(const service of [fast,back]){
    const eastern=alignment(one),path=alignment(service);
    const at=service.outbound?service.mirror-2200:2200;
    const p=path.at(at),q=eastern.point(2200,5.5,0);
    assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<.05);
    const run=new Run(service);
    run.realDwell=true;run.setAuto(true);finish(run);
    assert.equal(run.stopsMade.length,4);
    assert.ok(run.stopsMade.every(o=>o.id!==142&&!o.recovered&&Math.abs(o.late)<3));
    assert.equal(connectingTrip([one,west,fast,back],run).service,service===fast?3:2)
 }
});
test('A delayed leader protects the block until it clears',()=>{
 const run=new Run(one);
 run.incident('delay');run.setAuto(true);
 assert.equal(authority(run).aspect,'red');
 for(let i=0;i<280;i++)run.tick(.25);
 assert.ok(run.s>405&&run.s<430&&run.v<.05&&!run.ebUsed);
 finish(run)
});
test('Without assistance, ATS applies an emergency brake before the red signal',()=>{
 const run=new Run(one);
 run.assist=false;run.incident('delay');run.command(4);
 for(let i=0;i<220;i++)run.tick(.25);
 assert.ok(run.ebUsed&&run.s<430&&run.v===0)
});
test('Door obstruction reopens once and the service can finish',()=>{
 let events=0;
 const run=new Run(back,e=>{if(e==='reopen')events++});
 run.incident('door');run.setAuto(true);finish(run);
 assert.equal(events,1)
});
test('Passenger load changes manual acceleration and stopping distance',()=>{
 const speed=hour=>{
    const r=new Run(one);r.setPeriod(hour);r.command(4);
    for(let i=0;i<35;i++)r.tick(.25);
    const v=r.v;r.s=50;r.v=15;r.accel=0;
    return [v,r.stoppingDistance]
 };
 const rush=speed(8),late=speed(22);
 assert.ok(rush[0]<late[0]&&rush[1]>late[1])
});
