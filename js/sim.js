import { cw, gcx, gcy, grad, st, groundprofile, resetsnowpile, spawnflake, syncflakecount } from './state.js';

export function loadstarter(){
  st.placeditems = [
    {type:'pine',x:67,y:134,v:0,q:-1},
    {type:'pine',x:81,y:129,v:1,q:1},
    {type:'cabin',x:95,y:139,v:0,q:0},
    {type:'lamp',x:116,y:141,v:0,q:0},
    {type:'cabin',x:148,y:136,v:1,q:1},
    {type:'pine',x:170,y:134,v:0,q:0},
    {type:'snowman',x:126,y:148,v:0,q:-1},
    {type:'train',x:120,y:157,v:0,q:0}
  ];
  resetsnowpile();
}

export function updatesim(){
  st.tick++;
  syncflakecount();
  if(st.moonblink > 0) st.moonblink--;
  if(st.shakedamage > 0) st.shakedamage = Math.max(0, st.shakedamage - 0.14);
  if(st.shakepower > 0.05){
    st.shakeox = Math.round((Math.random()-0.5)*st.shakepower);
    st.shakeoy = Math.round((Math.random()-0.5)*st.shakepower*0.6);
    st.shakepower *= 0.89;
  }else{
    st.shakepower = 0;
    st.shakeox = 0;
    st.shakeoy = 0;
  }
  if(st.fliptimer > 0){
    st.fliptimer--;
    st.flipamt = Math.min(1, st.flipamt + 0.14);
  }else if(st.flipamt > 0){
    st.flipamt = Math.max(0, st.flipamt - 0.1);
  }
  const gravdir = st.fliptimer > 25 ? -1 : 1;
  const fires = st.placeditems.filter(i=>i.type==='fire');
  const ufos = st.placeditems.filter(i=>i.type==='ufo');
  for(let i=0;i<st.snowflakes.length;i++){
    const f = st.snowflakes[i];
    f.vx += (st.windval*0.015 + Math.sin(st.tick*0.03 + f.ph)*0.03 - f.vx*0.06);
    f.vy += (0.045 * gravdir - f.vy*0.03);
    if(st.flaketype === 'coal') f.vy += 0.03 * gravdir;
    for(let u=0;u<ufos.length;u++){
      const ux = ufos[u].x + Math.sin(st.tick*0.04 + ufos[u].y)*14;
      const uy = ufos[u].y;
      if(Math.abs(f.x - ux) < 12 && f.y > uy && f.y < uy + 42){
        f.vy -= 0.18;
        f.vx += (ux - f.x)*0.02;
      }
    }
    f.x += f.vx;
    f.y += f.vy;
    const dx = f.x - gcx;
    const dy = f.y - gcy;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(dist > grad - 3){
      const nx = dx / dist;
      const ny = dy / dist;
      f.x = gcx + nx*(grad - 3.5);
      f.y = gcy + ny*(grad - 3.5);
      f.vx *= -0.4;
      f.vy *= -0.2;
    }
    for(let b=0;b<fires.length;b++){
      const fx = fires[b].x;
      const fy = fires[b].y - 5;
      const d2 = (f.x - fx)*(f.x - fx) + (f.y - fy)*(f.y - fy);
      if(d2 < 120){
        st.steampuffs.push({x:f.x, y:f.y, vy:-0.45, life:16});
        st.snowflakes[i] = spawnflake(false);
        break;
      }
    }
    const ix = Math.max(0, Math.min(cw - 1, Math.round(f.x)));
    const gy = groundprofile(ix) - st.snowpile[ix];
    if(gravdir > 0 && f.y >= gy){
      if(st.flaketype === 'snow' && st.snowpile[ix] < 10){
        st.snowpile[ix] += 0.12;
        if(ix > 0) st.snowpile[ix-1] = Math.min(10, st.snowpile[ix-1] + 0.05);
        if(ix < cw-1) st.snowpile[ix+1] = Math.min(10, st.snowpile[ix+1] + 0.05);
      }
      st.snowflakes[i] = spawnflake(false);
    }
  }
  for(let i=st.smokepts.length-1;i>=0;i--){
    const p = st.smokepts[i];
    p.y += p.vy;
    p.x += st.windval*0.03 + Math.sin(st.tick*0.1 + i)*0.08;
    p.life--;
    if(p.life <= 0) st.smokepts.splice(i, 1);
  }
  for(let i=st.steampuffs.length-1;i>=0;i--){
    const p = st.steampuffs[i];
    p.y += p.vy;
    p.life--;
    if(p.life <= 0) st.steampuffs.splice(i, 1);
  }
}
