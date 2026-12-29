import { cw, ch, gcx, gcy, grad, groundy, bayer4, skypals, st, groundprofile, inglobesafe } from './state.js';

export function drawpxring(ctx, cx, cy, rad, col){
  ctx.fillStyle = col;
  const ro = (rad + 1.5)*(rad + 1.5);
  const ri = (rad - 1.5)*(rad - 1.5);
  for(let dy=-rad-2; dy<=rad+2; dy++){
    for(let dx=-rad-2; dx<=rad+2; dx++){
      const d2 = dx*dx + dy*dy;
      if(d2 <= ro && d2 >= ri) ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
  }
}

export function drawbase(ctx){
  const bx = gcx;
  const by = 172;
  ctx.fillStyle = '#111111';
  ctx.fillRect(bx - 56, by - 4, 112, 34);
  ctx.fillRect(bx - 62, by + 22, 124, 10);
  ctx.fillStyle = '#6b4129';
  ctx.fillRect(bx - 54, by - 2, 108, 30);
  ctx.fillStyle = '#825236';
  ctx.fillRect(bx - 52, by, 104, 4);
  ctx.fillStyle = '#4e2d1b';
  ctx.fillRect(bx - 60, by + 24, 120, 6);
  ctx.fillStyle = '#111111';
  ctx.fillRect(bx - 42, by + 6, 84, 16);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(bx - 40, by + 8, 80, 12);
  ctx.fillStyle = '#f3cc73';
  ctx.fillRect(bx - 39, by + 9, 78, 2);
  ctx.fillStyle = '#33200a';
  ctx.fillRect(bx - 38, by + 13, 2, 2);
  ctx.fillRect(bx + 36, by + 13, 2, 2);
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1c1206';
  ctx.fillText((st.plaquetext || "NORTH POLE").toUpperCase().slice(0,15), bx, by + 15);
}

function drawpxcirclefill(ctx, cx, cy, rad, col){
  ctx.fillStyle = col;
  const r2 = rad*rad;
  for(let dy=-rad; dy<=rad; dy++){
    for(let dx=-rad; dx<=rad; dx++){
      if(dx*dx + dy*dy <= r2) ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
  }
}

function drawditherglow(ctx, cx, cy, rad, col){
  ctx.fillStyle = col;
  const r2 = rad*rad;
  for(let dy=-rad; dy<=rad; dy++){
    for(let dx=-rad; dx<=rad; dx++){
      const d2 = dx*dx + dy*dy;
      if(d2 <= r2){
        const px = cx + dx;
        const py = cy + dy;
        if(d2 < r2*0.35){
          if(((px + py) & 1) === 0) ctx.fillRect(px, py, 1, 1);
        }else{
          if(((px & 1) === 0) && ((py & 1) === 0)) ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  }
}

function drawdithersky(ctx){
  const pal = skypals[st.skymode];
  const step = 2;
  for(let y = gcy - grad; y < groundy + 12; y += step){
    const t = Math.max(0, Math.min(1, (y - (gcy - grad)) / (grad*1.6)));
    for(let x = gcx - grad; x < gcx + grad; x += step){
      const dx = x - gcx;
      const dy = y - gcy;
      if(dx*dx + dy*dy > grad*grad) continue;
      const bv = bayer4[(y>>1)&3][(x>>1)&3] / 16;
      const mix = t + (bv - 0.5)*0.15;
      const m = Math.max(0, Math.min(1, mix));
      let r = pal.top[0] + (pal.bot[0] - pal.top[0])*m;
      let g = pal.top[1] + (pal.bot[1] - pal.top[1])*m;
      let b = pal.top[2] + (pal.bot[2] - pal.top[2])*m;
      if(st.skymode === 'aurora' && y < gcy + 14){
        const wave = Math.sin(x*0.055 + st.tick*0.025)*14 + Math.cos(x*0.03 - st.tick*0.015)*10;
        const dist = Math.abs(y - (gcy - 28 + wave));
        if(dist < 18){
          const a = (1 - dist/18) * (bv > 0.25 ? 0.68 : 0.32);
          r = r*(1-a) + 52*a;
          g = g*(1-a) + 230*a;
          b = b*(1-a) + 168*a;
        }
      }
      ctx.fillStyle = 'rgb(' + (r|0) + ',' + (g|0) + ',' + (b|0) + ')';
      ctx.fillRect(x, y, step, step);
    }
  }
  if(pal.star){
    for(let i=0;i<st.stars.length;i++){
      const s = st.stars[i];
      const tw = Math.sin(st.tick*0.07 + s.p);
      if(tw > -0.35){
        ctx.fillStyle = tw > 0.5 ? '#fff8cc' : '#b7c7e8';
        ctx.fillRect(s.x, s.y, s.big ? 2 : 1, 1);
        if(s.big && tw > 0.3) ctx.fillRect(s.x, s.y-1, 1, 3);
      }
    }
    const mx = gcx + 35;
    const my = gcy - 42;
    drawpxcirclefill(ctx, mx, my, 9, '#fff2b2');
    drawpxcirclefill(ctx, mx - 4, my - 2, 8, 'rgb(' + pal.top[0] + ',' + pal.top[1] + ',' + pal.top[2] + ')');
    if(st.moonblink > 0){
      ctx.fillStyle = '#111111';
      ctx.fillRect(mx + 2, my - 1, 3, 1);
    }else if(st.tick % 240 < 8){
      ctx.fillStyle = '#111111';
      ctx.fillRect(mx + 3, my - 2, 1, 2);
    }
  }else{
    drawpxcirclefill(ctx, gcx + 35, gcy - 42, 7, '#ffe27a');
    drawpxcirclefill(ctx, gcx + 35, gcy - 42, 4, '#fff6cc');
  }
}

function drawpxtri(ctx, x0, y0, x1, y1, x2, y2, col){
  ctx.fillStyle = col;
  const miny = Math.min(y0, y1, y2);
  const maxy = Math.max(y0, y1, y2);
  for(let y=miny; y<=maxy; y++){
    const t = (y - y1) / Math.max(1, (y0 - y1));
    const lx = Math.round(x1 + (x0 - x1)*t);
    const rx = Math.round(x1 + (x2 - x1)*t);
    ctx.fillRect(Math.min(lx, rx), y, Math.abs(rx - lx) + 1, 1);
  }
}

function drawmountains(ctx){
  const col1 = st.skymode === 'day' ? '#7a9ec2' : '#263a66';
  const col2 = st.skymode === 'day' ? '#9ab8d6' : '#354f82';
  const cap = st.skymode === 'day' ? '#ffffff' : '#c9d7ee';
  drawpxtri(ctx, 52, 138, 82, 99, 114, 138, col1);
  drawpxtri(ctx, 73, 112, 82, 99, 91, 112, cap);
  drawpxtri(ctx, 106, 138, 145, 92, 186, 138, col1);
  drawpxtri(ctx, 134, 107, 145, 92, 156, 107, cap);
  drawpxtri(ctx, 76, 140, 114, 107, 150, 140, col2);
  drawpxtri(ctx, 105, 117, 114, 107, 123, 117, cap);
}

function drawground(ctx){
  for(let x = gcx - grad; x < gcx + grad; x++){
    const gy = Math.floor(groundprofile(x) - st.snowpile[x]);
    for(let y = gy; y < gcy + grad; y++){
      const dx = x - gcx;
      const dy = y - gcy;
      if(dx*dx + dy*dy > grad*grad) continue;
      if(y === gy){
        ctx.fillStyle = '#ffffff';
      }else if(y < gy + 8){
        ctx.fillStyle = '#eef4fa';
      }else if(y < gy + 20){
        ctx.fillStyle = ((x+y)&1) ? '#dce7f3' : '#e6eff8';
      }else{
        ctx.fillStyle = '#c4d5e8';
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = '#b82e24';
  ctx.fillRect(gcx - 42, groundy + 16, 2, 5);
  ctx.fillRect(gcx - 40, groundy + 15, 2, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(gcx - 42, groundy + 17, 2, 1);
  ctx.fillRect(gcx - 42, groundy + 19, 2, 1);
}

function drawcabin(ctx, x, y, v, q, lit){
  const rx = Math.round(x);
  const ry = Math.round(y);
  const badbulb = lit && q === 1 && ((st.tick + rx) % 190 < 6);
  ctx.fillStyle = '#111111';
  ctx.fillRect(rx - 13, ry - 14, 26, 15);
  ctx.fillStyle = v ? '#8a4332' : '#7a5236';
  ctx.fillRect(rx - 12, ry - 13, 24, 13);
  ctx.fillStyle = v ? '#6e3224' : '#5e3c25';
  for(let ly=ry-11; ly<ry; ly+=3) ctx.fillRect(rx-12, ly, 24, 1);
  ctx.fillStyle = '#3c2518';
  ctx.fillRect(rx - 3, ry - 8, 6, 8);
  const wincol1 = lit ? '#ffdf6b' : '#4a6282';
  const wincol2 = (lit && !badbulb) ? '#ffdf6b' : '#3a4c66';
  ctx.fillStyle = '#111111';
  ctx.fillRect(rx - 10, ry - 10, 6, 6);
  ctx.fillRect(rx + 4, ry - 10, 6, 6);
  ctx.fillStyle = wincol1;
  ctx.fillRect(rx - 9, ry - 9, 4, 4);
  ctx.fillStyle = wincol2;
  ctx.fillRect(rx + 5, ry - 9, 4, 4);
  if(lit){
    drawditherglow(ctx, rx - 7, ry - 7, 5, '#ffe066');
    if(!badbulb) drawditherglow(ctx, rx + 7, ry - 7, 5, '#ffe066');
  }
  const chimx = rx + (q < 0 ? -9 : 6);
  ctx.fillStyle = '#554742';
  ctx.fillRect(chimx, ry - 26, 4, 9);
  ctx.fillStyle = '#111111';
  for(let r=0;r<11;r++) ctx.fillRect(rx - 15 + r, ry - 14 - r, 30 - r*2, 1);
  ctx.fillStyle = v ? '#b8322a' : '#495a74';
  for(let r=0;r<9;r++) ctx.fillRect(rx - 13 + r, ry - 14 - r, 26 - r*2, 1);
  ctx.fillStyle = '#ffffff';
  for(let r=0;r<5;r++) ctx.fillRect(rx - 14 + r*2, ry - 15 - r*2, 28 - r*4, 2);
  if(st.tick % 22 === (rx % 22)){
    st.smokepts.push({x:chimx+1, y:ry-27, vy:-0.25, life:40});
  }
}

function drawpine(ctx, x, y, v, q){
  const rx = Math.round(x);
  const ry = Math.round(y);
  const lean = q || 0;
  const tall = v ? 24 : 19;
  ctx.fillStyle = '#4c3222';
  ctx.fillRect(rx - 2, ry - 4, 4, 5);
  for(let layer=0; layer<3; layer++){
    const by = ry - 4 - layer*5;
    const hw = 9 - layer*2 + (v ? 1 : 0);
    const lh = 7 + (v ? 1 : 0);
    const ox = layer === 2 ? lean : 0;
    for(let row=0; row<lh; row++){
      const w = Math.max(1, Math.round(hw * (1 - row/lh)));
      ctx.fillStyle = '#111111';
      ctx.fillRect(rx + ox - w - 1, by - row, (w+1)*2, 1);
      ctx.fillStyle = row > lh - 3 ? '#eaf4ff' : (layer === 0 ? '#1b5038' : '#266847');
      ctx.fillRect(rx + ox - w, by - row, w*2, 1);
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rx + lean - 1, ry - tall, 2, 2);
}

function drawlamp(ctx, x, y, lit){
  const rx = Math.round(x);
  const ry = Math.round(y);
  if(lit){
    const fl = (Math.sin(st.tick*0.23 + rx) > -0.75) ? 10 : 7;
    drawditherglow(ctx, rx, ry - 15, fl, '#ffe680');
  }
  ctx.fillStyle = '#1a1c22';
  ctx.fillRect(rx - 2, ry - 1, 5, 2);
  ctx.fillRect(rx, ry - 14, 1, 13);
  ctx.fillRect(rx - 2, ry - 18, 5, 1);
  ctx.fillStyle = lit ? '#ffe680' : '#b7c2d0';
  ctx.fillRect(rx - 1, ry - 17, 3, 4);
}

function drawsnowman(ctx, x, y, q){
  const rx = Math.round(x);
  const ry = Math.round(y);
  const lean = q || -1;
  const wobble = st.shakepower > 1 ? Math.round(Math.sin(st.tick*0.8)*2) : 0;
  const hatpop = st.shakepower > 2 ? Math.min(8, Math.round(st.shakepower*0.6)) : 0;
  ctx.fillStyle = '#111111';
  ctx.fillRect(rx - 5, ry - 7, 10, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rx - 4, ry - 6, 8, 5);
  ctx.fillStyle = '#111111';
  ctx.fillRect(rx - 4 + lean + wobble, ry - 12, 8, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rx - 3 + lean + wobble, ry - 11, 6, 4);
  ctx.fillStyle = '#b82e24';
  ctx.fillRect(rx - 4 + lean + wobble, ry - 7, 8, 2);
  ctx.fillStyle = '#111111';
  ctx.fillRect(rx - 2 + lean + wobble, ry - 10, 1, 1);
  ctx.fillRect(rx + 1 + lean + wobble, ry - 10, 1, 1);
  ctx.fillStyle = '#ee7b24';
  ctx.fillRect(rx + lean + wobble, ry - 9, 3, 1);
  ctx.fillStyle = '#111111';
  ctx.fillRect(rx - 4 + lean + wobble, ry - 13 - hatpop, 8, 1);
  ctx.fillRect(rx - 2 + lean + wobble, ry - 16 - hatpop, 5, 3);
}

function drawfire(ctx, x, y){
  const rx = Math.round(x);
  const ry = Math.round(y);
  const f = (st.tick >> 2) % 3;
  drawditherglow(ctx, rx, ry - 5, 9 + f, '#ff9436');
  ctx.fillStyle = '#4e2f1e';
  ctx.fillRect(rx - 5, ry - 2, 10, 2);
  ctx.fillStyle = '#d93d26';
  ctx.fillRect(rx - 4, ry - 6 - (f===1?1:0), 8, 5);
  ctx.fillRect(rx - 2, ry - 9 - (f===2?2:0), 4, 4);
  ctx.fillStyle = '#ffbf36';
  ctx.fillRect(rx - 2, ry - 6, 4, 4);
  ctx.fillStyle = '#fff6b8';
  ctx.fillRect(rx - 1, ry - 4, 2, 2);
}

function drawtrain(ctx, item){
  const span = 56;
  const tx = Math.round(gcx + Math.sin(st.tick*0.018 + item.x)*span);
  const ty = Math.round(groundprofile(tx) + 12);
  ctx.fillStyle = '#4f4842';
  for(let r = gcx - 64; r <= gcx + 64; r += 4){
    const ry = Math.round(groundprofile(r) + 13);
    if(inglobesafe(r, ry, 4)) ctx.fillRect(r, ry, 2, 2);
  }
  ctx.fillStyle = '#111111';
  ctx.fillRect(tx - 10, ty - 7, 20, 7);
  ctx.fillStyle = '#b82e24';
  ctx.fillRect(tx - 9, ty - 6, 11, 5);
  ctx.fillStyle = '#24523a';
  ctx.fillRect(tx + 3, ty - 5, 6, 4);
  ctx.fillStyle = '#ffdf6b';
  ctx.fillRect(tx - 8, ty - 5, 3, 2);
  ctx.fillStyle = '#111111';
  ctx.fillRect(tx - 2, ty - 9, 2, 3);
  ctx.fillStyle = '#d99a26';
  ctx.fillRect(tx - 8, ty - 1, 2, 2);
  ctx.fillRect(tx - 3, ty - 1, 2, 2);
  ctx.fillRect(tx + 5, ty - 1, 2, 2);
  if(st.tick % 14 === 0){
    st.smokepts.push({x:tx - 1, y:ty - 10, vy:-0.35, life:26});
  }
}

function drawufo(ctx, item){
  const ux = Math.round(item.x + Math.sin(st.tick*0.04 + item.y)*14);
  const uy = Math.round(item.y + Math.cos(st.tick*0.06)*3);
  if((st.tick >> 4) % 3 !== 0){
    ctx.fillStyle = '#7bf5c8';
    for(let by=3; by<36; by+=2){
      const hw = 2 + Math.floor(by*0.26);
      for(let bx=-hw; bx<=hw; bx+=2){
        if(((bx + by + (st.tick>>2)) & 2) === 0) ctx.fillRect(ux + bx, uy + by, 1, 1);
      }
    }
  }
  ctx.fillStyle = '#111111';
  ctx.fillRect(ux - 8, uy - 1, 16, 4);
  ctx.fillRect(ux - 4, uy - 4, 8, 3);
  ctx.fillStyle = '#9aa8b8';
  ctx.fillRect(ux - 7, uy, 14, 2);
  ctx.fillStyle = '#7bf5c8';
  ctx.fillRect(ux - 3, uy - 3, 6, 2);
  ctx.fillStyle = (st.tick & 8) ? '#ff595e' : '#ffe66d';
  ctx.fillRect(ux - 5, uy, 2, 1);
  ctx.fillRect(ux + 3, uy, 2, 1);
}

function drawglassrim(ctx){
  drawpxring(ctx, gcx, gcy, grad + 1, '#111111');
  ctx.fillStyle = '#ffffff';
  const hi = [
    [-55,-44,3,9],[-52,-52,4,5],[-47,-57,5,3],[-41,-61,4,2]
  ];
  for(const h of hi) ctx.fillRect(gcx + h[0], gcy + h[1], h[2], h[3]);
  if(st.glasscracked){
    const pts = [
      [48,-52],[44,-46],[40,-42],[35,-36],[38,-31],[32,-25],
      [40,-42],[46,-38],[51,-36]
    ];
    for(let i=0;i<pts.length-1;i++){
      if(i === 5) continue;
      const x0 = gcx + pts[i][0];
      const y0 = gcy + pts[i][1];
      const x1 = gcx + pts[i+1][0];
      const y1 = gcy + pts[i+1][1];
      const steps = Math.max(Math.abs(x1-x0), Math.abs(y1-y0));
      for(let s=0;s<=steps;s++){
        const px = Math.round(x0 + (x1-x0)*(s/Math.max(1,steps)));
        const py = Math.round(y0 + (y1-y0)*(s/Math.max(1,steps)));
        ctx.fillStyle = '#111111';
        ctx.fillRect(px+1, py+1, 1, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, py, 1, 1);
      }
    }
    if(st.glasstaped){
      ctx.fillStyle = '#111111';
      ctx.fillRect(gcx + 31, gcy - 45, 22, 10);
      ctx.fillStyle = '#e6d6a8';
      ctx.fillRect(gcx + 32, gcy - 44, 20, 8);
      ctx.fillStyle = '#d4c18c';
      for(let tx=33; tx<51; tx+=3) ctx.fillRect(gcx + tx, gcy - 43, 1, 6);
    }
  }
}

export function drawframe(ctx){
  ctx.fillStyle = '#d8d3c5';
  ctx.fillRect(0, 0, cw, ch);
  ctx.save();
  ctx.translate(st.shakeox, st.shakeoy);
  if(st.flipamt > 0.01){
    ctx.translate(gcx, gcy + 14);
    ctx.rotate(st.flipamt * Math.PI);
    ctx.translate(-gcx, -(gcy + 14));
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(gcx, gcy, grad, 0, Math.PI*2);
  ctx.clip();
  drawdithersky(ctx);
  drawmountains(ctx);
  drawground(ctx);
  const lit = skypals[st.skymode].glow;
  const sorted = st.placeditems.slice().sort((a,b)=>a.y - b.y);
  for(let i=0;i<sorted.length;i++){
    const it = sorted[i];
    if(it.type === 'cabin') drawcabin(ctx, it.x, it.y, it.v, it.q, lit);
    else if(it.type === 'pine') drawpine(ctx, it.x, it.y, it.v, it.q);
    else if(it.type === 'lamp') drawlamp(ctx, it.x, it.y, lit);
    else if(it.type === 'snowman') drawsnowman(ctx, it.x, it.y, it.q);
    else if(it.type === 'fire') drawfire(ctx, it.x, it.y);
    else if(it.type === 'train') drawtrain(ctx, it);
    else if(it.type === 'ufo') drawufo(ctx, it);
  }
  for(let i=0;i<st.smokepts.length;i++){
    const p = st.smokepts[i];
    if(p.life > 14 || ((p.life & 1) === 0)){
      ctx.fillStyle = '#dfe6f0';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
  }
  for(let i=0;i<st.steampuffs.length;i++){
    const p = st.steampuffs[i];
    if((p.life & 1) === 0){
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 1);
    }
  }
  for(let i=0;i<st.snowflakes.length;i++){
    const f = st.snowflakes[i];
    if(st.flaketype === 'snow') ctx.fillStyle = '#ffffff';
    else if(st.flaketype === 'coal') ctx.fillStyle = '#232020';
    else ctx.fillStyle = (st.tick + i) % 5 === 0 ? '#ffffff' : f.col;
    ctx.fillRect(Math.round(f.x), Math.round(f.y), f.sz, f.sz);
  }
  ctx.restore();
  drawglassrim(ctx);
  drawbase(ctx);
  ctx.restore();
  if(st.tick % 12 === 0){
    document.getElementById('statcount').textContent = st.snowflakes.length + ' ' + st.flaketype.toUpperCase();
  }
}
