const assert=require('node:assert/strict'),E=require('../public/js/engine'),W=require('../public/js/worlds')
for(const stage of W.stages){
 const s=E.create({stage:stage.id,seed:17}),p=s.players[0]
 for(let i=0;i<5200;i++){p.shield=2;E.step(s,[{left:i%300<150,right:i%300>=150,jump:i%45===0,slide:i%190===0}]);assert(Number.isFinite(p.x+p.y));assert(p.stack.length<=12)}
 assert(s.waves>=stage.waves)
 if(stage.boss)assert(s.boss||s.bossDown)
}
for(const mode of ['solo','online','versus']){
 const s=E.create({mode,seed:22})
 for(let i=0;i<7300;i++)E.step(s)
 assert.equal(s.phase,'results');console.log(mode,s.players.map(p=>p.score))
}
console.log('20 stage simulations passed')
