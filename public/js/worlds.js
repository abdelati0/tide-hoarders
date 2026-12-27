/* Each stage combines a terrain layout, wave scheduler, environmental forces, item economy and hazards. */
(function(root){
const themes=[
 ['Sunrise coast','#78c7ef','#fff1c4','#c4e9f1','#7aa9c0','#178cb4','#ffd163','coast'],
 ['Frozen woods','#8cd4c9','#e1f9dd','#b5eed9','#477d76','#167c8a','#9aeaac','forest'],
 ['Aurora night','#191c4e','#5d8cbb','#c0d5fe','#394c8e','#4750b0','#65ffd5','aurora'],
 ['Glacier caves','#232854','#a9a8f0','#d7d6ff','#585b9b','#5076bb','#b2a2ff','cave'],
 ['Ember fjord','#7d3657','#ffcb99','#f8d3bd','#8c5366','#be5966','#ffad4d','volcano'],
 ['Moonlit ruins','#182842','#8196aa','#c5d5e1','#4d607d','#3565a3','#d6efff','ruins'],
 ['Neon reef','#20264b','#3198a0','#a3f8ef','#346f8e','#176a9c','#74f6eb','reef'],
 ['Golden dunes','#c27649','#ffdc9a','#f7ebbc','#966748','#297f9e','#ffe56e','dunes'],
 ['Crystal realm','#4c297b','#e8afee','#eed9ff','#8154ad','#6460ac','#f3b3ff','crystal'],
 ['Polar crown','#122f4c','#a9e1ed','#e9fbff','#4a7e9d','#2575b5','#f7d681','crown']
];
const raw=[
 ['First Catch',0,'classic',0,.94,24,4,0,12,1,0,'Learn to collect, climb and bank.'],
 ['Twin Shoals',0,'islands',0,.92,22,4,0,19,1,0,'Two side ledges and more valuable fish.'],
 ['Forest Gust',1,'steps',48,.93,21,3.8,0,24,1,0,'Wind reverses every few seconds.'],
 ['Seal Sentinel',1,'classic',26,.93,22,3.8,0,28,1,4,'Slide into the seal to win.'],
 ['Northern Lights',2,'bridges',0,.96,20,3.6,0,32,2,0,'Moving bridges cross the arena.'],
 ['Black Ice',2,'islands',-30,.82,20,3.5,0,36,2,0,'Extra slippery floor: brake early.'],
 ['Crystal Drip',3,'caves',0,.93,19,3.5,1,39,2,0,'Watch for marked falling ice.'],
 ['Glacier Guardian',3,'bridges',30,.93,20,3.4,1,43,2,5,'Moving bridges, ice and a tougher seal.'],
 ['Ashfall',4,'steps',55,.94,19,3.3,1,48,2,0,'Ember-colored falling ice and gusts.'],
 ['Tidal Factory',4,'islands',0,.94,16,3.2,0,52,3,0,'Faster waves and a gold-rich beach.'],
 ['Lost Fortress',5,'caves',-50,.88,18,3.2,1,56,2,0,'Slippery floors, narrow paths and falling ice.'],
 ['Ruins Warden',5,'steps',60,.9,17,3.1,1,62,3,6,'Break the warden’s defenses with slides.'],
 ['Reef Runner',6,'bridges',0,.94,16,3,2,66,3,0,'Rolling ice orbs patrol the beach.'],
 ['Electric Lagoon',6,'islands',65,.87,15,3,2,70,3,0,'Moving hazards and reversing strong wind.'],
 ['Sunken Treasure',7,'steps',-45,.9,15,2.9,2,75,3,0,'Collect rich fish while avoiding beach hazards.'],
 ['Dune Behemoth',7,'bridges',50,.89,15,2.9,2,80,3,7,'Fight a faster charging seal.'],
 ['Prism Passage',8,'caves',0,.85,14,2.8,3,84,4,0,'Falling ice and rolling orbs together.'],
 ['Shattered Crown',8,'bridges',75,.87,14,2.8,3,90,4,0,'Survive the dual hazard pattern on moving platforms.'],
 ['Royal Storm',9,'steps',85,.86,13,2.7,3,95,4,0,'The fastest tide and strongest gusts.'],
 ['Emperor’s Trial',9,'caves',90,.86,13,2.6,3,105,4,9,'Final boss: master every mechanic.']
];
const mechanics=["Calm coast","Reversing gusts","Cracked ice","Icefall","Thermal vents","Shifting banks","Riptide","Sinking shelves","Crystal collapse","Crown storm"];
const stages=raw.map((r,i)=>({id:i+1,name:r[0],theme:themes[r[1]],layout:r[2],wind:r[3],grip:r[4],interval:r[5],warning:r[6],hazard:r[7],goal:r[8],waves:r[9],boss:r[10],description:r[11],mechanic:mechanics[r[1]],biome:r[1],richness:.22+i*.012}));
function platforms(stage){
 const P=(id,x,y,w,move=0)=>({id,x,y,w,h:14,baseX:x,move,prevX:x});
 const a=[P('ground',0,450,960),P('home1',0,320,170),P('home2',790,320,170)];
 const layouts={
 classic:[['left',205,385,165],['right',590,385,165],['center',400,320,160]],
 islands:[['left',177,385,125],['right',658,385,125],['centerlow',365,385,230],['center',418,320,124]],
 steps:[['left',165,385,180],['right',615,385,180],['midleft',335,340,120],['midright',505,340,120],['top',420,275,120]],
 bridges:[['left',175,385,175],['right',610,385,175],['moving1',355,385,125,47],['moving2',480,315,125,47],['top',420,245,120]],
 caves:[['left',175,385,155],['right',630,385,155],['midleft',350,385,100],['midright',510,385,100],['center',395,320,170],['top',425,250,110]]
 };
 return a.concat(layouts[stage.layout].map(x=>{let p=P(...x);p.fragile=[2,7,8,9].includes(stage.biome)&&!/^left|^right/.test(p.id);p.stress=0;p.broken=0;return p;}));
}
const World={stages,themes,platforms};if(typeof module!=='undefined')module.exports=World;else root.World=World;
})(typeof globalThis!=='undefined'?globalThis:this);
