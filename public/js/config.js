/* All gameplay tuning values live here. */
const CONFIG = Object.freeze({
  SERVER:"", APP_ID:"YOUR_APP_ID", GAME_ID:"YOUR_GAME_ID", ADS_ENABLED:true, REWARDED_ADS:true, WIDTH:960, HEIGHT:540, FPS:60, DT:1/60,
  GRAVITY:1400, RUN_SPEED:240, JUMP_SPEED:520, ACCEL_TIME:.10, ICE_SLIDE:.15,
  PLAYER_W:36, PLAYER_H:48, JUMP_BUFFER:.10, COYOTE:.08,
  ITEM_CAP:6, ITEM_INTERVAL:1.2, STACK_ITEM_H:14, STACK_LIMIT:12,
  SWAY_SPRING:60, SWAY_DAMP:6, SPILL_MIN:.30, SPILL_BASE:.65,
  SLIDE_SPEED:420, SLIDE_TIME:.30, SLIDE_COOLDOWN:1.2, HIT_PUSH:60, HIT_IMMUNITY:1.5,
  ROUND_TIME:90, WAVE_MIN:18, WAVE_MAX:24, WAVE_WARNING:4, WAVE_SPEED:700,
  WATER_LINE:400, WATER_DURATION:1.2, WATER_DRAIN:.5,
  BEACH_Y:450,
  COLORS:{sky:"#BDE8FF",sea:"#1E6FB8",ice:"#F4FBFF",outline:"#17324D",p1:"#FF7A1A",p2:"#C04BD9"},
  ITEMS:[
    {name:"Sardine",points:1,weight:1,chance:.65,color:"#b9d8e7"},
    {name:"Mackerel",points:3,weight:2,chance:.25,color:"#70a8ce"},
    {name:"Old boot",points:0,weight:3,chance:.10,color:"#8b735d"},
    {name:"Golden fish",points:10,weight:4,chance:0,color:"#ffd34e"}
  ]
});
