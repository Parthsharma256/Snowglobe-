import { cw, ch, gcx, gcy, grad, groundy, skypals, st, groundprofile, inglobesafe, resetsnowpile, spawnflake, syncflakecount, savestate, encodehash } from './state.js';
import { playbeep, playshakerattle } from './audio.js';

let flashid = null;
export function setstatus(txt, flash){
  document.getElementById('statmsg').textContent = txt;
  if(flash){
    const sb = document.getElementById('statusbar');
    sb.classList.add('flash');
    clearTimeout(flashid);
    flashid = setTimeout(()=>sb.classList.remove('flash'), 280);
  }
}

export function triggerShake(power){
  st.shakepower = Math.min(18, st.shakepower + (power || 10));
  st.shakedamage += (power || 10);
  playshakerattle();
  for(let i=0;i<st.snowflakes.length;i++){
    const f = st.snowflakes[i];
    const ang = Math.atan2(f.y - gcy, f.x - gcx) + Math.PI*0.65;
    const spd = 1.4 + Math.random()*3.2;
    f.vx += Math.cos(ang)*spd + (Math.random()-0.5)*2.2;
    f.vy += Math.sin(ang)*spd - 1.6;
  }
  for(let x=0;x<cw;x++) st.snowpile[x] *= 0.25;
  if(st.shakedamage > 44 && !st.glasscracked){
    st.glasscracked = true;
    st.glasstaped = false;
    document.getElementById('btntape').classList.add('show');
    playbeep(1420, 0.05, 'sawtooth', 0.06);
    playbeep(980, 0.09, 'square', 0.05);
    setstatus('welp u cracked the glass!!', true);
    savestate();
    return;
  }
  const quips = [
    'woah chill!!',
    'snowman hat flew off lol',
    'dont shake it too hard!',
    'shook it!'
  ];
  setstatus(quips[Math.floor(Math.random()*quips.length)]);
}

export function tapeglass(){
  if(!st.glasscracked){
    setstatus('its not even cracked!');
    return;
  }
  st.glasstaped = true;
  st.shakedamage = 0;
  document.getElementById('btntape').classList.remove('show');
  playbeep(340, 0.06, 'square', 0.04);
  playbeep(440, 0.06, 'square', 0.04);
  setstatus('put tape on it, gud as new!!', true);
  savestate();
}

export function triggerFlip(){
  st.fliptimer = 95;
  playbeep(280, 0.12, 'triangle', 0.06);
  playbeep(190, 0.16, 'triangle', 0.05);
  for(let x=0;x<cw;x++) st.snowpile[x] = 0;
  for(let i=0;i<st.snowflakes.length;i++){
    st.snowflakes[i].vy = -2.2 - Math.random()*1.8;
    st.snowflakes[i].vx += (Math.random()-0.5)*2.4;
  }
  setstatus('flipped it upside down!!', true);
}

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
  st.glasscracked = false;
  st.glasstaped = false;
  st.shakedamage = 0;
  document.getElementById('btntape').classList.remove('show');
  resetsnowpile();
  setstatus('loaded starter one');
  savestate();
}

export function syncuichips(){
  document.getElementById('slsnow').value = st.targetflakes;
  document.getElementById('lblsnow').textContent = st.targetflakes;
  document.getElementById('slwind').value = st.windval;
  document.getElementById('lblwind').textContent = st.windval;
  document.getElementById('plaqueinput').value = st.plaquetext;
  document.getElementById('btntape').classList.toggle('show', st.glasscracked && !st.glasstaped);
  document.querySelectorAll('#skychips .pxchip').forEach(b=>{
    b.classList.toggle('active', b.dataset.sky === st.skymode);
  });
  document.querySelectorAll('#flakemode .pxchip').forEach(b=>{
    b.classList.toggle('active', b.dataset.flake === st.flaketype);
  });
  document.querySelectorAll('#carolchips .pxchip').forEach(b=>{
    b.classList.toggle('active', b.dataset.carol === st.carolmode);
  });
}

export function removenearest(x, y){
  let best = -1;
  let bd = 26*26;
  for(let i=0;i<st.placeditems.length;i++){
    const dx = st.placeditems[i].x - x;
    const dy = st.placeditems[i].y - y;
    const d2 = dx*dx + dy*dy;
    if(d2 < bd){
      bd = d2;
      best = i;
    }
  }
  if(best >= 0){
    const gone = st.placeditems.splice(best, 1)[0];
    playbeep(210, 0.08, 'sawtooth', 0.04);
    setstatus('removed ' + gone.type);
    savestate();
  }
}

export function dropitem(x, y){
  if(skypals[st.skymode].star && Math.hypot(x - (gcx + 35), y - (gcy - 42)) < 12){
    st.moonblink = 24;
    playbeep(920, 0.05, 'sine', 0.04);
    setstatus('the moon just blinked!!');
    return;
  }
  if(!inglobesafe(x, y, 8)){
    setstatus('click inside the globe!');
    return;
  }
  if(st.curtool === 'erase'){
    removenearest(x, y);
    return;
  }
  let py = y;
  if(st.curtool === 'ufo'){
    py = Math.max(gcy - grad + 18, Math.min(groundy - 34, y));
  }else if(st.curtool === 'train'){
    const existing = st.placeditems.findIndex(i=>i.type==='train');
    if(existing >= 0) st.placeditems.splice(existing, 1);
    py = 157;
  }else{
    py = Math.max(groundy - 8, Math.min(gcy + grad - 16, y));
  }
  const q = Math.floor(Math.random()*3) - 1;
  st.placeditems.push({type:st.curtool, x:Math.round(x), y:Math.round(py), v:Math.random()>0.5?1:0, q:q});
  if(st.placeditems.length > 48) st.placeditems.shift();
  playbeep(st.curtool === 'ufo' ? 760 : 480 + Math.random()*140, 0.07, 'square', 0.045);
  const lines = {
    cabin:'put a cabin',
    pine:'added a tree',
    lamp:'put a lamp',
    snowman:'made a snowman!',
    train:'train is on!',
    fire:'lit a fire!!',
    ufo:'ufo!!'
  };
  setstatus(lines[st.curtool] || 'ok.');
  savestate();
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

export function loadchaos(){
  st.placeditems = [
    {type:'pine',x:64,y:135,v:1,q:1},
    {type:'cabin',x:84,y:138,v:1,q:0},
    {type:'fire',x:108,y:144,v:0,q:0},
    {type:'snowman',x:122,y:145,v:0,q:-1},
    {type:'cabin',x:152,y:136,v:0,q:1},
    {type:'pine',x:172,y:135,v:0,q:-1},
    {type:'lamp',x:135,y:140,v:0,q:0},
    {type:'train',x:110,y:157,v:0,q:0},
    {type:'ufo',x:134,y:58,v:0,q:0}
  ];
  st.skymode = 'aurora';
  st.flaketype = 'glitter';
  syncuichips();
  triggerShake(9);
  setstatus('loaded messy.dat!!', true);
  savestate();
}

function fallbackcopy(str){
  const ta = document.createElement('textarea');
  ta.value = str;
  document.body.appendChild(ta);
  ta.select();
  try{ document.execCommand('copy'); }catch(e){}
  document.body.removeChild(ta);
  playbeep(720, 0.05, 'square', 0.04);
  setstatus('copied link!!', true);
}

export function copyshareurl(){
  const hash = '#sg=' + encodehash();
  try{ history.replaceState(null, '', hash); }catch(e){}
  const full = location.href.split('#')[0] + hash;
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(full).then(()=>{
      playbeep(720, 0.05, 'square', 0.04);
      setstatus('copied link!!', true);
    }).catch(()=>fallbackcopy(full));
  }else{
    fallbackcopy(full);
  }
}

export function exportpostcard(globecvs){
  const pc = document.createElement('canvas');
  pc.width = 720;
  pc.height = 760;
  const px = pc.getContext('2d');
  px.imageSmoothingEnabled = false;
  px.fillStyle = '#edeae0';
  px.fillRect(0, 0, pc.width, pc.height);
  px.strokeStyle = '#111111';
  px.lineWidth = 6;
  px.strokeRect(14, 14, pc.width - 28, pc.height - 28);
  px.lineWidth = 2;
  px.strokeRect(24, 24, pc.width - 48, pc.height - 48);
  px.drawImage(globecvs, 0, 0, cw, ch, 40, 48, 640, 576);
  px.fillStyle = '#111111';
  px.font = 'bold 26px Courier New, monospace';
  px.textAlign = 'center';
  px.fillText((st.plaquetext || "NORTH POLE").toUpperCase(), 360, 672);
  px.font = '16px Courier New, monospace';
  px.fillStyle = '#555249';
  px.fillText('SNOWGLOBE', 360, 706);
  const a = document.createElement('a');
  a.download = 'snowglobe.png';
  a.href = pc.toDataURL('image/png');
  a.click();
  playbeep(660, 0.07, 'square', 0.05);
  playbeep(880, 0.1, 'square', 0.05);
  setstatus('saved snowglobe.png!', true);
}
