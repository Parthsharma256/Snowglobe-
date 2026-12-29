import { cw, ch, gcx, gcy, grad, groundy, bayer4, skypals, st, groundprofile } from './state.js';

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

export function drawframe(ctx){
  ctx.fillStyle = '#d8d3c5';
  ctx.fillRect(0, 0, cw, ch);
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
  }
  for(let i=0;i<st.smokepts.length;i++){
    const p = st.smokepts[i];
    if(p.life > 14 || ((p.life & 1) === 0)){
      ctx.fillStyle = '#dfe6f0';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
  }
  for(let i=0;i<st.snowflakes.length;i++){
    const f = st.snowflakes[i];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(f.x), Math.round(f.y), f.sz, f.sz);
  }
  ctx.restore();
  drawpxring(ctx, gcx, gcy, grad + 1, '#111111');
  drawbase(ctx);
  if(st.tick % 12 === 0){
    document.getElementById('statcount').textContent = st.snowflakes.length + ' ' + st.flaketype.toUpperCase();
  }
}
