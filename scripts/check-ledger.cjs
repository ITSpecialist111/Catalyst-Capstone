'use strict';
// Optional interoperability check. Inject local profiles and outcomes; never load tenant configuration.
const path=require('node:path');
const assert=require('node:assert/strict');
const root=process.argv[2]||process.env.MORGAN_SOURCE_ROOT||path.resolve(__dirname,'..','..','Morgan-D-CFO');
const {selectEphemeralModel,ephemeralModelProfileSchema}=require(path.resolve(root,'dist','orchestrator','ephemeralModelRouter.js'));
const capability='site-brief-draft';
const profiles=['compact','review'].map((name,i)=>ephemeralModelProfileSchema.parse({
 id:name,displayName:`Illustrative ${name}`,deploymentName:`not-deployed-${name}`,enabled:true,
 capabilityIds:[capability],qualityFloor:.8,expectedQuality:.9,inputUsdPerMillionTokens:i+1,
 outputUsdPerMillionTokens:2*(i+1),latencyTargetMs:1000
}));
const baseline=selectEphemeralModel([capability],[],profiles);
assert.equal(baseline.profileId,'compact');
const syntheticFailures=Array.from({length:3},()=>({status:'failed',usage:{promptTokens:100,completionTokens:20,durationMs:100},
 modelRouting:baseline}));
const after=selectEphemeralModel([capability],syntheticFailures,profiles);
assert.equal(after.profileId,'review');
assert.throws(()=>selectEphemeralModel(['ctis-submit'],[],profiles),/No enabled model/);
console.log(`Morgan ${after.policyVersion} compatibility: ${baseline.profileId} -> ${after.profileId} after three synthetic failures. Uncovered capability denied. Zero model calls; not a benchmark.`);
