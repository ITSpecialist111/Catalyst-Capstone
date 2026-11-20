'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {clock,branch,describe}=require('../public/formation.js');
const k='ctis.prepare', labels={[k]:['CTIS Preparation','Specialist']};
test('proposal reaches the dock before birth; resource satellites bloom and retract in sequence',()=>{
  const c=clock(),events=[],push=(kind,data={})=>{events.push({kind,capabilityId:k,...data});c.append(events);};
  const b=()=>branch(c.visible,c.time,k);
  push('work-assigned',{reason:'Packet ready; sponsor retains signature.'});c.tick(320);
  assert.ok(b().route>0&&b().route<1);assert.equal(b().bud,0);
  assert.equal(describe(c.visible,labels)[2],events[0].reason);
  push('role-opened');c.tick(320);assert.equal(b().route,1);assert.equal(b().bud,0);
  c.tick(330);assert.ok(b().bud>0&&b().bud<1);assert.deepEqual(b().parts,[0,0,0]);
  push('resources-attached',{tool:'Read readiness',knowledge:'Sponsor checklist',connector:'synthetic-site'});
  c.tick(675);assert.equal(b().bud,1);assert.ok(b().parts[0]>0);assert.equal(b().parts[1],0);
  c.tick(1100);assert.deepEqual(b().parts,[1,1,1]);
  push('resources-released');push('role-released');c.next();c.tick(160);
  assert.ok(b().parts[0]>b().parts[2]);assert.equal(b().dissolve,0);
  c.next();c.tick(250);assert.deepEqual(b().parts,[0,0,0]);assert.ok(b().dissolve>0&&b().dissolve<1);
});
test('a late viewer can settle existing cues without inventing a specialist; restarting clears the previous shift',()=>{
  const c=clock(),events=[{kind:'work-assigned',capabilityId:k}];c.append(events);c.tick(5000);
  assert.equal(branch(c.visible,c.time,k).born,undefined);
  c.append([...events,{kind:'role-opened',capabilityId:k}]);
  assert.equal(branch(c.visible,c.time,k).bud,0);assert.equal(branch(c.visible,c.time,k,true).bud,1);
  c.finish();assert.equal(branch(c.visible,c.time,k).bud,1);c.reset();assert.equal(c.count,0);
});
