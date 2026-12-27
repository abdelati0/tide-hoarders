'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(require.resolve('../public/js/y8.js'),'utf8')
async function run(kind){
 let opts,initCount=0,paused=0,resumed=0,requests=0,ready;
 const sdk={init:(app,ads)=>{initCount++;assert.equal(app.appId,'app');ready=ads?.onReady},showAd:o=>{requests++;opts=o;return Promise.resolve().then(()=>{
  if(kind==='empty'){o.adBreakDone({breakStatus:'noFill'});return {breakStatus:'noFill'}}
  if(kind==='error')throw Error('network')
  if(o.type==='reward')o.beforeReward(()=>{});
  o.beforeAd();if(kind==='viewed')o.adViewed?.();else o.adDismissed?.();o.afterAd();o.adBreakDone({breakStatus:kind});return {breakStatus:kind}
 })}};
 let listener;
 const c=vm.createContext({CONFIG:{APP_ID:kind==='unconfigured'?'YOUR_APP_ID':'app',GAME_ID:'game',ADS_ENABLED:kind!=='disabled',REWARDED_ADS:true},window:{y8:{sdk:()=>sdk,emitReadyEvent:()=>listener()},addEventListener:(n,f)=>listener=f},setTimeout,clearTimeout})
 vm.runInContext(src,c);const api=vm.runInContext('Y8',c);api.hooks.pause=()=>paused++;api.hooks.resume=()=>resumed++;listener();
 if(kind==='unconfigured'||kind==='disabled'){assert.equal((await api.break('next','level')).status,'unavailable');assert.equal(requests,0);return}
 assert.equal(initCount,1);assert.equal((await api.break('next','level')).status,'unavailable');ready()
 let result=await api.reward('coins');assert.equal(result.rewarded,kind==='viewed')
 assert.equal(paused,kind==='empty'||kind==='error'?0:1);assert.equal(resumed,paused);assert.equal(api.busy(),false)
 assert.equal(opts.type,'reward');assert.equal(requests,1)
}
(async()=>{for(let kind of ['viewed','dismissed','empty','error','unconfigured','disabled'])await run(kind);console.log('V6: Y8 SDK ready race, ad skip/error, pause/resume, verified reward and disabled configuration passed')})().catch(e=>{console.error(e);process.exit(1)})
