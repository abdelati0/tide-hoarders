'use strict'
const http=require('node:http'), fs=require('node:fs'), crypto=require('node:crypto')
const E=require('./public/js/engine')
const rooms=new Map(), clients=new Map()
function send(c,obj){if(!c.res.destroyed&&c.res.writableLength<128000)c.res.write('data: '+JSON.stringify(obj)+'\n\n')}
function close(r,why){
 if(!rooms.delete(r.code))return
 for(const c of r.clients){clients.delete(c.key);send(c,{why});c.res.end()}
}
function join(url,res){
 const kind=url.searchParams.get('kind'), code=url.searchParams.get('code')||''
 let r=kind==='quick'?[...rooms.values()].find(a=>a.quick&&!a.game):kind==='join'?rooms.get(code):null
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'})
 if(kind==='join'&&(!r||r.game||r.quick))return res.end('data: {"why":"Room unavailable. Check the code."}\n\n')
 if(!r){
 if(rooms.size>=100)return res.end('data: {"why":"Server full"}\n\n')
 let id;do{id=crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(id))
 r={code:id,clients:[],quick:kind==='quick',stage:Math.min(20,Math.max(1,parseInt(url.searchParams.get('stage'))||1)),created:Date.now()}
 rooms.set(id,r)
 }
 const c={key:crypto.randomUUID(),res,seq:-1,input:E.zero(),last:Date.now(),pause:false}
 r.clients.push(c);clients.set(c.key,c)
 send(c,{id:r.clients.length,key:c.key,code:r.code})
 res.on('close',()=>close(r,'Opponent disconnected'))
 if(r.clients.length===2){r.game=E.create({mode:'online',stage:r.stage});r.start=Date.now()+2000;r.tick=0}
}
setInterval(()=>{
 const now=Date.now()
 for(const r of rooms.values()){
 if(now-r.created>360000||r.clients.some(c=>now-c.last>20000)){close(r,'Room expired');continue}
 if(!r.game)continue
 let paused=r.clients.some(c=>c.pause)
 if(paused){r.start+=now-(r.lastTick||now);r.pausedAt||=now;if(now-r.pausedAt>30000){close(r,'Pause timed out');continue}}
 else r.pausedAt=0
 r.lastTick=now
 while(!paused&&r.tick<Math.floor((now-r.start)*.06)&&r.game.phase!=='results'){
 E.step(r.game,r.clients.map(c=>now-c.last>1400?E.zero():c.input));r.tick++
 }
 if(now-(r.sent||0)>=38||r.game.phase==='results'){
 r.sent=now
 const frame={game:{...r.game,events:r.game.events.slice(-8)},paused,count:Math.max(0,Math.ceil((r.start-now)/1000))}
 for(const c of r.clients)send(c,frame)
 if(r.game.phase==='results')close(r,'complete')
 }
 }
},10)
http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost')
 res.setHeader('Access-Control-Allow-Origin','*')
 if(u.pathname==='/stream'&&req.method==='GET')return join(u,res)
 if(u.pathname==='/input'&&req.method==='POST'){
 let body=''
 req.on('data',b=>{body+=b;if(body.length>512)req.destroy()})
 req.on('end',()=>{try{
 const a=JSON.parse(body),c=clients.get(a.key)
 if(c&&Number.isSafeInteger(a.seq)&&a.seq>c.seq){
 c.last=Date.now();c.seq=a.seq;c.pause=!!a.pause
 for(const k of Object.keys(c.input))c.input[k]=!!a[k]
 }
 }catch{}res.writeHead(204);res.end()});return
 }
 let file=u.pathname==='/'?'/index.html':u.pathname
 if(!/^\/(js\/)?[a-z0-9-]+\.(html|js|css)$/.test(file)){res.writeHead(404);return res.end()}
 fs.readFile(__dirname+'/public'+file,(err,data)=>{
 if(err){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html'})[file.split('.').pop()]+'; charset=utf-8');res.end(data)
 })
}).listen(process.env.PORT||8080,'0.0.0.0')
