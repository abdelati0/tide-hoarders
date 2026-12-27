/* UTC daily challenge: same world and random seed for every guest. */
(function(root){
'use strict';
const E=typeof module!=='undefined'?require('./engine'):root.Engine;
const today=()=>new Date().toISOString().slice(0,10);
const valid=day=>typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day+'T00:00:00Z'));
function options(day){if(!valid(day))throw Error('Invalid daily date');let seed=2166136261;for(const c of day)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;return {mode:'daily',stage:1+seed%20,seed};}
const mask=i=>(i.left?1:0)|(i.right?2:0)|(i.jump?4:0)|(i.slide?8:0);
const input=m=>({left:!!(m&1),right:!!(m&2),jump:!!(m&4),slide:!!(m&8)});
function replay(day,changes,trace=false){if(!Array.isArray(changes)||changes.length>5402||!changes.length||changes[0][0]!==0)throw Error('Invalid replay');let prev=-1;for(const a of changes){if(!Array.isArray(a)||a.length!==2||!Number.isInteger(a[0])||a[0]<=prev||a[0]>5401||!Number.isInteger(a[1])||a[1]<0||a[1]>15)throw Error('Invalid input transition');prev=a[0];}
 const s=E.create(options(day));let index=0,m=0,ghost=[];for(let tick=0;tick<5402&&s.phase!=='results';tick++){if(changes[index]?.[0]===tick)m=changes[index++][1];E.step(s,[input(m)]);if(trace&&tick%6===0){let p=s.players[0];ghost.push([Math.round(p.x),Math.round(p.y),p.face,p.slide>0?1:0,p.respawn>0?1:0]);}}if(s.phase!=='results'||index!==changes.length)throw Error('Incomplete replay');return {score:s.players[0].score,waves:s.waves,ghost};}
const Daily={today,options,mask,input,replay};if(typeof module!=='undefined')module.exports=Daily;else root.Daily=Daily;
})(typeof globalThis!=='undefined'?globalThis:this);
