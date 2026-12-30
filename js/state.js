export const cw = 240;
export const ch = 216;
export const gcx = 120;
export const gcy = 96;
export const grad = 82;
export const groundy = 136;

export const bayer4 = [
  [0,8,2,10],
  [12,4,14,6],
  [3,11,1,9],
  [15,7,13,5]
];

export const skypals = {
  day: { top:[116,166,212], bot:[204,228,242], glow:false, star:false },
  dusk: { top:[44,34,84], bot:[208,110,92], glow:true, star:true },
  night: { top:[14,20,48], bot:[36,54,98], glow:true, star:true },
  aurora: { top:[10,22,40], bot:[22,58,70], glow:true, star:true }
};

export const st = {
  curtool: 'cabin',
  skymode: 'night',
  plaquetext: "NORTH POLE",
  moonblink: 0,
  flaketype: 'snow',
  carolmode: 'off',
  sfxon: true,
  targetflakes: 190,
  windval: 2,
  shakepower: 0,
  shakeox: 0,
  shakeoy: 0,
  shakedamage: 0,
  glasscracked: false,
  glasstaped: false,
  flipamt: 0,
  fliptimer: 0,
  tick: 0,
  topz: 30,
  placeditems: [],
  snowflakes: [],
  steampuffs: [],
  smokepts: [],
  snowpile: new Float32Array(cw),
  stars: []
};

export function initstars(){
  st.stars = [];
  for(let i=0;i<40;i++){
    const a = Math.random()*Math.PI*2;
    const r = Math.sqrt(Math.random())*(grad-10);
    const sx = Math.round(gcx + Math.cos(a)*r);
    const sy = Math.round(gcy + Math.sin(a)*r);
    if(sy < groundy - 16){
      st.stars.push({x:sx,y:sy,p:Math.random()*6.28,big:Math.random()>0.84});
    }
  }
}

export function inglobesafe(x, y, pad){
  const dx = x - gcx;
  const dy = y - gcy;
  const r = grad - (pad || 0);
  return dx*dx + dy*dy <= r*r;
}

export function groundprofile(x){
  const dx = (x - gcx) / grad;
  const hill = Math.sin(dx * 3.1) * 4 + Math.cos(dx * 5.2) * 2;
  return groundy + hill;
}

export function resetsnowpile(){
  for(let x=0;x<cw;x++) st.snowpile[x] = 0;
}

export function spawnflake(anywhere){
  const a = Math.random()*Math.PI*2;
  const r = Math.sqrt(Math.random())*(grad-5);
  const fx = anywhere ? gcx + Math.cos(a)*r : gcx + (Math.random()*2 - 1)*(grad - 12);
  const fy = anywhere ? gcy + Math.sin(a)*r : gcy - Math.sqrt(Math.max(0, (grad-6)*(grad-6) - (fx-gcx)*(fx-gcx))) + 3;
  const colors = ['#fff49c','#ff7eb3','#8ae8ff','#ffd166','#ffffff'];
  return {
    x:fx,
    y:fy,
    vx:(Math.random()-0.5)*0.4,
    vy:0.25 + Math.random()*0.45,
    sz:Math.random()>0.74 ? 2 : 1,
    ph:Math.random()*6.28,
    col:colors[Math.floor(Math.random()*colors.length)]
  };
}

export function syncflakecount(){
  while(st.snowflakes.length < st.targetflakes) st.snowflakes.push(spawnflake(true));
  if(st.snowflakes.length > st.targetflakes) st.snowflakes.length = st.targetflakes;
}
