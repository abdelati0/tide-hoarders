const assert=require('node:assert/strict'),base='http://127.0.0.1:8099'
async function client(query){
 const ctl=new AbortController(),r=await fetch(base+'/stream?kind='+query,{signal:ctl.signal})
 const reader=r.body.pipeThrough(new TextDecoderStream()).getReader()
 let buf=''
 async function read(){
 while(!buf.includes('\n\n')){let d=await reader.read();if(d.done)throw Error('closed');buf+=d.value}
 let i=buf.indexOf('\n\n'),frame=JSON.parse(buf.slice(6,i));buf=buf.slice(i+2);return frame
 }
 const session=await read()
 let seq=0
 return {...session,read,stop:()=>ctl.abort(),send:data=>fetch(base+'/input',{method:'POST',body:JSON.stringify({key:session.key,seq:++seq,...data})})}
}
async function test(){
 const a=await client('host&stage=5'),b=await client('join&code='+a.code)
 assert.equal(a.id,1);assert.equal(b.id,2)
 let f,g
 do{[f,g]=await Promise.all([a.read(),b.read()])}while(f.count)
 await Promise.all([a.send({right:true}),b.send({left:true})])
 do{[f,g]=await Promise.all([a.read(),b.read()])}while(f.game.time<.5)
 assert.deepEqual(f.game,g.game);assert.equal(f.game.stage,5)
 assert(f.game.players[0].x>100&&f.game.players[1].x<860)
 await b.send({pause:true});while(!(await a.read()).paused){}
 await b.send({pause:false});while((await a.read()).paused){}
 b.stop();while(!(await a.read()).why){}
 a.stop()
 const c=await client('quick'),d=await client('quick')
 assert.equal(c.code,d.code);c.stop();d.stop()
 console.log('Room, synchronized movement, pause, resume, disconnect and quick match passed')
}
test().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)})
