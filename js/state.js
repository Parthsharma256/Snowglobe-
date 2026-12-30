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

export function savestate(){
  try{
    const data = {
      items:st.placeditems,
      sky:st.skymode,
      flake:st.flaketype,
      snow:st.targetflakes,
      wind:st.windval,
      plaque:st.plaquetext,
      crack:st.glasscracked,
      tape:st.glasstaped
    };
    localStorage.setItem('snowglobe89_v2', JSON.stringify(data));
  }catch(e){}
}

export function encodehash(){
  const compact = {
    s:st.skymode,
    f:st.flaketype,
    n:st.targetflakes,
    w:st.windval,
    p:st.plaquetext,
    c:st.glasscracked ? (st.glasstaped ? 2 : 1) : 0,
    i:st.placeditems.map(it=>[it.type[0], Math.round(it.x), Math.round(it.y), it.v||0, it.q||0])
  };
  return btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
}

export function loadfromhashorstore(){
  const maptype = {c:'cabin',p:'pine',l:'lamp',s:'snowman',t:'train',f:'fire',u:'ufo'};
  try{
    if(location.hash && location.hash.startsWith('#sg=')){
      const raw = decodeURIComponent(escape(atob(location.hash.slice(4))));
      const d = JSON.parse(raw);
      if(d && Array.isArray(d.i)){
        st.placeditems = d.i.map(a=>({type:maptype[a[0]]||'pine',x:a[1],y:a[2],v:a[3]||0,q:a[4]||0}));
        if(skypals[d.s]) st.skymode = d.s;
        if(['snow','glitter','coal'].includes(d.f)) st.flaketype = d.f;
        if(d.n) st.targetflakes = Math.max(30, Math.min(360, d.n));
        if(typeof d.w === 'number') st.windval = Math.max(-10, Math.min(10, d.w));
        if(typeof d.p === 'string') st.plaquetext = d.p.slice(0,22);
        st.glasscracked = d.c === 1 || d.c === 2;
        st.glasstaped = d.c === 2;
        return true;
      }
    }
  }catch(e){}
  try{
    const saved = localStorage.getItem('snowglobe89_v2');
    if(saved){
      const d = JSON.parse(saved);
      if(d && Array.isArray(d.items)){
        st.placeditems = d.items;
        if(skypals[d.sky]) st.skymode = d.sky;
        if(['snow','glitter','coal'].includes(d.flake)) st.flaketype = d.flake;
        if(d.snow) st.targetflakes = Math.max(30, Math.min(360, d.snow));
        if(typeof d.wind === 'number') st.windval = Math.max(-10, Math.min(10, d.wind));
        if(typeof d.plaque === 'string') st.plaquetext = (d.plaque === "NORTH POLE '89" ? "NORTH POLE" : d.plaque).slice(0,22);
        st.glasscracked = !!d.crack;
        st.glasstaped = !!d.tape;
        return true;
      }
    }
  }catch(e){}
  return false;
}
