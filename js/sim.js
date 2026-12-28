import { cw, gcx, gcy, grad, st, groundprofile, spawnflake, syncflakecount } from './state.js';

export function updatesim(){
  st.tick++;
  syncflakecount();
  if(st.moonblink > 0) st.moonblink--;
  for(let i=0;i<st.snowflakes.length;i++){
    const f = st.snowflakes[i];
    f.vx += (st.windval*0.015 + Math.sin(st.tick*0.03 + f.ph)*0.03 - f.vx*0.06);
    f.vy += (0.045 - f.vy*0.03);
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
    const ix = Math.max(0, Math.min(cw - 1, Math.round(f.x)));
    const gy = groundprofile(ix) - st.snowpile[ix];
    if(f.y >= gy){
      if(st.snowpile[ix] < 10){
        st.snowpile[ix] += 0.12;
        if(ix > 0) st.snowpile[ix-1] = Math.min(10, st.snowpile[ix-1] + 0.05);
        if(ix < cw-1) st.snowpile[ix+1] = Math.min(10, st.snowpile[ix+1] + 0.05);
      }
      st.snowflakes[i] = spawnflake(false);
    }
  }
}
