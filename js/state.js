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
  skymode: 'night',
  plaquetext: "NORTH POLE",
  moonblink: 0,
  tick: 0,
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
