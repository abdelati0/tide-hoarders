'use strict';
const assert=require('node:assert/strict'), E=require('../public/js/engine'), W=require('../public/js/worlds'), D=require('../public/js/daily');
// Complete the tutorial through real inputs (no teleporting).
let s=E.create({mode:'tutorial',seed:14}), p=s.players[0];
function step(input,until,max=200){for(let i=0;i<max;i++){E.step(s,[input(i)]);if(until())return true;}return false;}
assert(step(i=>({right:p.x<245}),()=>s.tutorial.step===2),'collect practice fish');
assert(step(i=>({jump:i===0,right:p.x<248}),()=>p.ground==='left'),'climb ledge');
assert(step(i=>({jump:i===0,left:true}),()=>s.tutorial.step===3),'bank fish');
assert(step(i=>({left:true,slide:true}),()=>s.tutorial.step===4),'slide');
assert(step(i=>({}),()=>s.phase==='results',900),'survive tide');assert.equal(s.reason,'tutorial complete');
// All bosses exist and use distinct patterns, with vulnerable recovery windows.
const kinds=[];
for(const stage of [4,8,12,16,20]){s=E.create({mode:'campaign',stage,seed:3});s.waves=Math.max(1,W.stages[stage-1].waves-1);p=s.players[0];p.shield=90;for(let i=0;i<420;i++)E.step(s);assert(s.boss);kinds.push(s.boss.kind);assert(s.boss.cycle>=1);if(stage!==4)assert(s.events.some(e=>e.type==='bossAttack'));}assert.equal(new Set(kinds).size,5);
// Fragile shelves break and regenerate; safe side route remains intact.
s=E.create({stage:5,seed:12});let pl=s.platforms.find(q=>q.fragile);p=s.players[0];p.x=pl.x+pl.w/2;p.y=pl.y-48;p.ground=pl.id;p.shield=100;for(let i=0;i<100;i++)E.step(s);assert(pl.broken>0);assert(!s.platforms.find(q=>q.id==='left').fragile);for(let i=0;i<230;i++)E.step(s);assert.equal(pl.broken,0);
// Coop does not attack allies and uses a combined target.
s=E.create({mode:'coop',stage:1});assert.equal(s.players.length,2);assert(E.isTeam(s));assert(!E.isVersus(s));s.players[0].score=s.teamGoal-1;s.players[1].score=1;s.waves=1;E.step(s);assert.equal(s.reason,'stage cleared');
// Daily seed doesn't depend on selected stage/local upgrades; replay deterministic.
let day='2026-12-27',a=D.replay(day,[[0,2],[70,0]],true),b=D.replay(day,[[0,2],[70,0]],true);assert.deepEqual(a,b);assert(a.ghost.length>0);assert.throws(()=>D.replay(day,[[1,0]]));assert.throws(()=>D.replay(day,[[0,16]]));assert.notEqual(D.options(day).seed,D.options('2026-12-28').seed);
console.log('V5 tutorial, five unique bosses, fragile platforms, co-op and deterministic daily replay passed');
